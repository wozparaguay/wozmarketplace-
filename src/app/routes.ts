import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import Root from "@/app/pages/Root";
import Feed from "@/app/pages/Feed";
import Home from "@/app/pages/Home";
import NotFound from "@/app/pages/NotFound";
import { RouteErrorFallback } from "@/app/components/AppErrorBoundary";

const lazyPage = (loader: () => Promise<{ default: ComponentType }>) => async () => {
  const mod = await loader();
  return { Component: mod.default };
};

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: Feed },
      { path: "store", Component: Home },
      { path: "notificaciones", lazy: lazyPage(() => import("@/app/pages/Notifications")) },
      { path: "chat", lazy: lazyPage(() => import("@/app/pages/ChatMain")) },
      { path: "producto/:id", lazy: lazyPage(() => import("@/app/pages/ProductDetail")) },
      { path: "carrito", lazy: lazyPage(() => import("@/app/pages/Cart")) },
      { path: "checkout", lazy: lazyPage(() => import("@/app/pages/Checkout")) },
      { path: "pedido/:id", lazy: lazyPage(() => import("@/app/pages/OrderTracking")) },
      { path: "perfil", lazy: lazyPage(() => import("@/app/pages/Profile")) },
      { path: "proyectos-semillas", lazy: lazyPage(() => import("@/app/pages/SeedProjects")) },
      { path: "comprar-tienda", lazy: lazyPage(() => import("@/app/pages/BuyStore")) },
      { path: "buscar", lazy: lazyPage(() => import("@/app/pages/Search")) },
      { path: "login", lazy: lazyPage(() => import("@/app/pages/Login")) },
      { path: "registro", lazy: lazyPage(() => import("@/app/pages/Register")) },
      { path: "admin/dashboard", lazy: lazyPage(() => import("@/app/pages/admin/Dashboard")) },
      { path: "admin/cuenta", lazy: lazyPage(() => import("@/app/pages/admin/AdminProfileSettings")) },
      { path: "admin/verificacion", lazy: lazyPage(() => import("@/app/pages/admin/AdminProfileSettings")) },
      { path: "admin/seguridad", lazy: lazyPage(() => import("@/app/pages/admin/AdminProfileSettings")) },
      { path: "admin/soporte", lazy: lazyPage(() => import("@/app/pages/admin/AdminProfileSettings")) },
      { path: "admin/products", lazy: lazyPage(() => import("@/app/pages/admin/ProductsManager")) },
      { path: "admin/products/new", lazy: lazyPage(() => import("@/app/pages/admin/ProductForm")) },
      { path: "admin/products/edit/:id", lazy: lazyPage(() => import("@/app/pages/admin/ProductForm")) },
      { path: "admin/store-config", lazy: lazyPage(() => import("@/app/pages/admin/StoreConfig")) },
      { path: "admin/content", lazy: lazyPage(() => import("@/app/pages/admin/ContentManager")) },
      { path: "admin/sales", lazy: lazyPage(() => import("@/app/pages/admin/SalesManager")) },
      { path: "marketplace", lazy: lazyPage(() => import("@/app/pages/Marketplace")) },
      { path: "registrar-tienda", lazy: lazyPage(() => import("@/app/pages/RegisterStore")) },
      { path: "tienda/:slug", lazy: lazyPage(() => import("@/app/pages/StoreProfile")) },
      { path: "store-admin", lazy: lazyPage(() => import("@/app/pages/store-admin/StoreDashboard")) },
      { path: "store-admin/settings", lazy: lazyPage(() => import("@/app/pages/store-admin/StoreSettings")) },
      { path: "store-admin/products/new", lazy: lazyPage(() => import("@/app/pages/store-admin/StoreProductForm")) },
      { path: "store-admin/products/edit/:id", lazy: lazyPage(() => import("@/app/pages/store-admin/StoreProductForm")) },
      { path: "store-admin/chats", lazy: lazyPage(() => import("@/app/pages/store-admin/StoreChats")) },
      { path: "store-admin/payouts", lazy: lazyPage(() => import("@/app/pages/store-admin/StorePayouts")) },
      { path: "chat/tienda/:storeId", lazy: lazyPage(() => import("@/app/pages/ChatRoom")) },
      { path: "subastas", lazy: lazyPage(() => import("@/app/pages/auctions/AuctionsHome")) },
      { path: "subastas/creditos", lazy: lazyPage(() => import("@/app/pages/auctions/AuctionCredits")) },
      { path: "subastas/:id", lazy: lazyPage(() => import("@/app/pages/auctions/AuctionDetail")) },
      { path: "admin/subastas", lazy: lazyPage(() => import("@/app/pages/admin/AdminAuctionsManager")) },
      { path: "admin/subastas/finanzas", lazy: lazyPage(() => import("@/app/pages/admin/AdminAuctionsFinance")) },
      { path: "admin/payouts", lazy: lazyPage(() => import("@/app/pages/admin/Payouts")) },
      { path: "admin/stores", lazy: lazyPage(() => import("@/app/pages/admin/StoresManager")) },
      { path: "*", Component: NotFound },
    ],
  },
], {
  basename: "/wozmarketplace-",
});