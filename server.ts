import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { AuctionsStore } from './server/auctionsStore.js';
import type {
  AuctionStatus,
  FinancialGranularity,
  WozPaymentMethodId,
} from './src/shared/auctionsTypes.js';

interface SessionClaims {
  userId: number;
  username: string;
  role: 'customer' | 'store_admin' | 'super_admin';
  exp: number;
}

interface AuthedRequest extends Request {
  session?: SessionClaims;
}

const SESSION_SECRET =
  process.env.AUCTIONS_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function signSessionToken(claims: SessionClaims): string {
  const payload = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): SessionClaims | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionClaims;
    if (!parsed || typeof parsed.userId !== 'number' || !parsed.username || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción.' });
    return;
  }
  const claims = verifySessionToken(header.slice(7).trim());
  if (!claims) {
    res.status(401).json({ error: 'Sesión expirada o inválida. Vuelve a iniciar sesión.' });
    return;
  }
  req.session = claims;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.session?.role !== 'super_admin') {
      res.status(403).json({ error: 'Se requieren permisos de administrador.' });
      return;
    }
    next();
  });
}

function getOptionalSession(req: Request): SessionClaims | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return verifySessionToken(header.slice(7).trim());
}

function handleRouteError(res: Response, err: unknown): void {
  const error = err as Error & { statusCode?: number };
  const status = error.statusCode ?? 400;
  res.status(status).json({ error: error.message || 'Error al procesar la solicitud.' });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  const store = new AuctionsStore();

  // ==================== AUTH SESSION BRIDGE ====================
  app.post('/api/auctions/auth/session', (req: Request, res: Response) => {
    const { userId, username, role } = req.body ?? {};
    const numId = Number(userId);
    const cleanUsername = typeof username === 'string' ? username.trim().slice(0, 64) : '';
    if (!Number.isInteger(numId) || numId <= 0 || !cleanUsername) {
      res.status(400).json({ error: 'Datos de usuario inválidos.' });
      return;
    }

    // Only built-in admin account (id=1, username='admin') may hold super_admin session
    let resolvedRole: SessionClaims['role'] = 'customer';
    if (role === 'super_admin' && numId === 1 && cleanUsername.toLowerCase() === 'admin') {
      resolvedRole = 'super_admin';
    } else if (role === 'store_admin') {
      resolvedRole = 'store_admin';
    }

    const claims: SessionClaims = {
      userId: numId,
      username: cleanUsername,
      role: resolvedRole,
      exp: Date.now() + 24 * 3600_000,
    };

    const token = signSessionToken(claims);
    res.json({
      token,
      user: { userId: claims.userId, username: claims.username, role: claims.role },
      serverTime: Date.now(),
    });
  });

  // ==================== PUBLIC AUCTION ROUTES ====================
  app.get('/api/auctions/config', (_req: Request, res: Response) => {
    res.json({ config: store.getConfig(), serverTime: Date.now() });
  });

  app.get('/api/auctions', (req: Request, res: Response) => {
    const session = getOptionalSession(req);
    const isAdmin = session?.role === 'super_admin';
    res.json({
      auctions: store.getAuctions(isAdmin),
      config: store.getConfig(),
      serverTime: Date.now(),
    });
  });

  app.get('/api/auctions/:id', (req: Request, res: Response) => {
    const session = getOptionalSession(req);
    const isAdmin = session?.role === 'super_admin';
    const auction = store.getAuctionById(String(req.params.id), isAdmin);
    if (!auction) {
      res.status(404).json({ error: 'Subasta no encontrada.' });
      return;
    }
    res.json({ auction, config: store.getConfig(), serverTime: Date.now() });
  });

  // ==================== AUTHENTICATED USER ROUTES ====================
  app.get('/api/auctions/me/summary', requireAuth, (req: AuthedRequest, res: Response) => {
    try {
      const summary = store.getUserSummary(req.session!.userId, req.session!.username);
      res.json({ summary, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/credits/claim-welcome', requireAuth, (req: AuthedRequest, res: Response) => {
    try {
      const result = store.claimWelcomeBonus({
        userId: req.session!.userId,
        username: req.session!.username,
      });
      res.json({ ...result, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/credits/purchase', requireAuth, (req: AuthedRequest, res: Response) => {
    try {
      const { packageId, paymentMethod, transactionId } = req.body ?? {};
      const result = store.purchaseCredits({
        userId: req.session!.userId,
        username: req.session!.username,
        packageId: String(packageId || ''),
        paymentMethod: paymentMethod as WozPaymentMethodId,
        transactionId: String(transactionId || ''),
      });
      res.json({ ...result, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/:id/bid', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { clientBidId } = req.body ?? {};
      const result = await store.placeBid({
        auctionId: String(req.params.id),
        userId: req.session!.userId,
        username: req.session!.username,
        clientBidId: typeof clientBidId === 'string' ? clientBidId.slice(0, 64) : undefined,
      });
      res.json({ ...result, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/:id/auto-bid', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { maxBids } = req.body ?? {};
      const result = await store.setAutoBid({
        auctionId: String(req.params.id),
        userId: req.session!.userId,
        username: req.session!.username,
        maxBids: Number(maxBids),
      });
      res.json({ ...result, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.delete('/api/auctions/:id/auto-bid', requireAuth, (req: AuthedRequest, res: Response) => {
    try {
      const result = store.cancelAutoBid({
        auctionId: String(req.params.id),
        userId: req.session!.userId,
      });
      res.json({ ...result, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/:id/pay-award', requireAuth, (req: AuthedRequest, res: Response) => {
    try {
      const { paymentMethod, transactionId, deliveryAddress, deliveryCity, deliveryPhone } =
        req.body ?? {};
      const result = store.payAuctionAward({
        auctionId: String(req.params.id),
        userId: req.session!.userId,
        username: req.session!.username,
        paymentMethod: paymentMethod as WozPaymentMethodId,
        transactionId: String(transactionId || ''),
        deliveryAddress: String(deliveryAddress || 'Asunción'),
        deliveryCity: String(deliveryCity || 'Asunción'),
        deliveryPhone: String(deliveryPhone || ''),
      });
      res.json({ ...result, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  // ==================== ADMIN ROUTES ====================
  app.get('/api/auctions/admin/overview', requireAdmin, (_req: AuthedRequest, res: Response) => {
    try {
      res.json({
        auctions: store.getAuctions(true),
        config: store.getConfig(),
        ...store.getAdminOverview(),
        serverTime: Date.now(),
      });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/admin/auctions', requireAdmin, (req: AuthedRequest, res: Response) => {
    try {
      const body = req.body ?? {};
      if (!body.title || typeof body.title !== 'string') {
        res.status(400).json({ error: 'El título de la subasta es obligatorio.' });
        return;
      }
      const auction = store.createAuction(
        {
          title: body.title,
          category: String(body.category || 'Tecnología'),
          description: String(body.description || ''),
          specs: Array.isArray(body.specs) ? body.specs : [],
          conditions: String(body.conditions || ''),
          images: Array.isArray(body.images) ? body.images : [],
          retailReferenceUsd: Number(body.retailReferenceUsd) || 100,
          productCostUsd: Number(body.productCostUsd) || 0,
          targetMarginPercent:
            body.targetMarginPercent !== undefined ? Number(body.targetMarginPercent) : undefined,
          startingPriceUsd: Number(body.startingPriceUsd) || 0.01,
          bidIncrementUsd:
            body.bidIncrementUsd !== undefined ? Number(body.bidIncrementUsd) : undefined,
          countdownSeconds:
            body.countdownSeconds !== undefined ? Number(body.countdownSeconds) : undefined,
          status: body.status === 'scheduled' ? 'scheduled' : 'active',
          startsAt: String(body.startsAt || new Date().toISOString()),
        },
        req.session!.username,
      );
      res.status(201).json({ auction, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.patch('/api/auctions/admin/auctions/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    try {
      const auction = store.updateAuction(String(req.params.id), req.body ?? {}, req.session!.username);
      res.json({ auction, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post(
    '/api/auctions/admin/auctions/:id/status',
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      try {
        const status = req.body?.status as AuctionStatus;
        if (!['scheduled', 'active', 'paused', 'finished', 'cancelled'].includes(status)) {
          res.status(400).json({ error: 'Estado de subasta no válido.' });
          return;
        }
        const auction = store.setAuctionStatus(String(req.params.id), status, req.session!.username);
        res.json({ auction, serverTime: Date.now() });
      } catch (err) {
        handleRouteError(res, err);
      }
    },
  );

  app.post(
    '/api/auctions/admin/auctions/:id/qa-bid',
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      try {
        const result = store.adminTriggerQaBid(String(req.params.id), req.session!.username);
        res.json({ ...result, serverTime: Date.now() });
      } catch (err) {
        handleRouteError(res, err);
      }
    },
  );

  app.post(
    '/api/auctions/admin/auctions/:id/qa-simulator',
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      try {
        const enabled = Boolean(req.body?.enabled);
        const maxReplies = Number(req.body?.maxReplies) || 8;
        const auction = store.adminSetQaSimulator(
          String(req.params.id),
          enabled,
          req.session!.username,
          maxReplies,
        );
        res.json({ auction, serverTime: Date.now() });
      } catch (err) {
        handleRouteError(res, err);
      }
    },
  );

  app.delete('/api/auctions/admin/auctions/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    try {
      store.deleteAuction(String(req.params.id), req.session!.username);
      res.json({ ok: true, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.put('/api/auctions/admin/config', requireAdmin, (req: AuthedRequest, res: Response) => {
    try {
      const config = store.updateConfig(req.body ?? {}, req.session!.username);
      res.json({ config, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.get('/api/auctions/admin/finance', requireAdmin, (req: AuthedRequest, res: Response) => {
    try {
      const raw = String(req.query.granularity || 'day');
      const granularity: FinancialGranularity =
        raw === 'week' || raw === 'month' || raw === 'year' ? raw : 'day';
      const metrics = store.computeFinancialMetrics(granularity);
      res.json({ metrics, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.post('/api/auctions/admin/expenses', requireAdmin, (req: AuthedRequest, res: Response) => {
    try {
      const { label, category, amountUsd, notes } = req.body ?? {};
      if (!label || !(Number(amountUsd) > 0)) {
        res.status(400).json({ error: 'Indica una descripción y monto válido para el gasto.' });
        return;
      }
      const validCategories = ['Operación', 'Marketing', 'Infraestructura', 'Logística', 'Otros'];
      const expense = store.addOperatingExpense(
        {
          label: String(label),
          category: validCategories.includes(category) ? category : 'Operación',
          amountUsd: Number(amountUsd),
          notes: typeof notes === 'string' ? notes : undefined,
        },
        req.session!.username,
      );
      res.status(201).json({ expense, serverTime: Date.now() });
    } catch (err) {
      handleRouteError(res, err);
    }
  });

  app.delete(
    '/api/auctions/admin/expenses/:id',
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      try {
        store.deleteOperatingExpense(String(req.params.id), req.session!.username);
        res.json({ ok: true, serverTime: Date.now() });
      } catch (err) {
        handleRouteError(res, err);
      }
    },
  );

  // ==================== HTTP + WEBSOCKET SERVER ====================
  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  // ==================== VITE DEV / STATIC SPA ====================
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.on('upgrade', (request, socket, head) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    if (reqUrl.pathname === '/ws/auctions') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else if (isProd) {
      socket.destroy();
    }
  });

  wss.on('connection', (ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'connected', serverTime: Date.now() }));
    }
  });

  store.subscribe((event) => {
    const payload = JSON.stringify(event);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  });

  const PORT = Number(process.env.PORT) || 3000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[WozMarketplace] Server + Woz Subastas running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
