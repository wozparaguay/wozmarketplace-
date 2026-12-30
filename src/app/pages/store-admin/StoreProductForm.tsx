import { useState, useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useProducts } from '@/app/context/ProductContext';
import { ProductVideo } from '@/app/context/CartContext';
import { VideoThumbnailPicker } from '@/app/components/VideoThumbnailPicker';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Video, Upload } from 'lucide-react';
import { toast } from 'sonner';

const empty = {
  name: '', price: 0, image: '', category: '', description: '', stock: 0, weight: 250,
};

const StoreProductForm = () => {
  const { user, isStoreAdmin } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addProduct, updateProduct, getProductById } = useProducts();
  const [form, setForm] = useState(empty);
  const [videos, setVideos] = useState<ProductVideo[]>([]);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [lastAddedVideoId, setLastAddedVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const p = getProductById(Number(id));
      if (p && p.storeId === user?.storeId) {
        setForm({
          name: p.name, price: p.price, image: p.image, category: p.category,
          description: p.description, stock: p.stock, weight: p.weight ?? 250,
        });
        setVideos(p.videos || []);
      }
    }
  }, [id]);

  if (!user || !isStoreAdmin || !user.storeId) return <Navigate to="/login" replace />;

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('video/')) return;
    const objectUrl = URL.createObjectURL(file);
    const title = videoTitle.trim() || file.name.replace(/\.[^/.]+$/, '');
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = objectUrl;
    const finishAdd = (durationText: string, vw?: number, vh?: number) => {
      const newId = `vid-store-${Date.now()}`;
      setVideos(prev => [
        ...prev,
        {
          id: newId,
          title,
          creatorName: user.username,
          creatorRole: 'Vendedor verificado',
          thumbnail: form.image || '',
          thumbnailSource: 'default',
          videoUrl: objectUrl,
          duration: durationText,
        },
      ]);
      setLastAddedVideoId(newId);
      setVideoTitle('');
      if (vw && vw < 720) {
        toast.warning(`Video adjuntado (${vw}×${vh}). Se recomienda mínimo 720px de ancho (ideal 1080×1920).`);
      } else {
        const formatLabel = vw && vh && vw / vh > 1.15 ? '1.91:1' : '9:16';
        toast.success(`Video ${vw && vh ? `${vw}×${vh} (${formatLabel}) ` : ''}adjuntado. Elige su miniatura abajo.`);
      }
    };
    tempVideo.onloadedmetadata = () => {
      const secs = Math.max(1, Math.floor(tempVideo.duration || 30));
      finishAdd(
        `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`,
        tempVideo.videoWidth,
        tempVideo.videoHeight
      );
    };
    tempVideo.onerror = () => finishAdd('0:45');
  };

  const handleAddVideoUrl = () => {
    if (!videoUrl.trim()) return;
    const newId = `vid-store-${Date.now()}`;
    setVideos(prev => [
      ...prev,
      {
        id: newId,
        title: videoTitle.trim() || `Video de ${form.name || 'producto'}`,
        creatorName: user.username,
        creatorRole: 'Vendedor verificado',
        thumbnail: form.image || '',
        thumbnailSource: 'default',
        videoUrl: videoUrl.trim(),
        duration: '0:45',
      },
    ]);
    setLastAddedVideoId(newId);
    setVideoTitle('');
    setVideoUrl('');
    toast.success('Video agregado. Elige su miniatura abajo.');
  };

  const handleUpdateVideo = (vidId: string, updates: Partial<ProductVideo>) => {
    setVideos((prev) =>
      prev.map((item) => (item.id === vidId ? { ...item, ...updates } : item))
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      videos: videos.map(v => ({ ...v, thumbnail: v.thumbnail || form.image })),
    };
    try {
      if (id) {
        const p = getProductById(Number(id));
        if (!p || p.storeId !== user.storeId) return toast.error('Sin permiso');
        updateProduct(Number(id), payload);
        toast.success('Producto actualizado');
      } else {
        addProduct({ ...payload, storeId: user.storeId } as any);
        toast.success('Producto creado');
      }
      navigate('/store-admin');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-xl mx-auto px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold">{id ? 'Editar' : 'Nuevo'} producto</h1>
      <div><Label>Nombre</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
      <div><Label>Precio (Gs)</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></div>
      <div><Label>Imagen URL</Label><Input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} /></div>
      <div><Label>Categoría</Label><Input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></div>
      <div><Label>Descripción</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: Number(e.target.value) })} /></div>
        <div><Label>Peso (gr)</Label><Input type="number" value={form.weight} onChange={e => setForm({ ...form, weight: Number(e.target.value) })} /></div>
      </div>

      {/* Product Videos */}
      <div className="pt-4 border-t border-gray-200 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm text-gray-900">
          <Video className="w-4 h-4 text-[#009400]" />
          <span>Videos del producto (opcional)</span>
        </div>
        <Input
          placeholder="Título del video demostrativo"
          value={videoTitle}
          onChange={e => setVideoTitle(e.target.value)}
        />
        <div className="flex gap-2">
          <Input
            placeholder="Enlace YouTube o MP4 directo"
            value={videoUrl}
            onChange={e => setVideoUrl(e.target.value)}
          />
          <Button type="button" variant="outline" onClick={handleAddVideoUrl}>Agregar</Button>
        </div>
        <div className="space-y-1.5">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-gray-300 hover:border-[#009400] cursor-pointer text-xs font-semibold text-gray-700">
            <Upload className="w-4 h-4 text-[#009400]" />
            <span>Subir archivo de video</span>
            <input type="file" accept="video/*" onChange={handleVideoFile} className="hidden" />
          </label>
          <p className="text-[11px] text-gray-500">
            Ideal: 1080×1920 (9:16). Admite 9:16 y 1.91:1 · Mínimo recomendado: 720px de ancho.
          </p>
        </div>

        <VideoThumbnailPicker
          videos={videos}
          fallbackImage={form.image}
          autoExpandId={lastAddedVideoId}
          onUpdateVideo={handleUpdateVideo}
          onRemoveVideo={(vidId) =>
            setVideos((prev) => prev.filter((item) => item.id !== vidId))
          }
        />
      </div>

      <Button type="submit" className="bg-[#009400] text-white hover:bg-[#007d00] w-full font-semibold">Guardar producto</Button>
    </form>
  );
};

export default StoreProductForm;
