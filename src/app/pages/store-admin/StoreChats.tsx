import { useState, useEffect, useRef } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useChat } from '@/app/context/ChatContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';

const StoreChats = () => {
  const { user, isStoreAdmin } = useAuth();
  const { getChatsForStore, getMessages, sendMessage } = useChat();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [body, setBody] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!user || !isStoreAdmin || !user.storeId) return <Navigate to="/login" replace />;
  const chats = getChatsForStore(user.storeId);
  const msgs = activeId ? getMessages(activeId) : [];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgs.length]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeId) return;
    sendMessage(activeId, user.id, 'store_admin', body);
    setBody('');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 h-[80vh]">
      <aside className="bg-white rounded-xl shadow-sm p-3 overflow-y-auto">
        <h2 className="mb-3">Conversaciones</h2>
        {chats.length === 0 && <p className="text-sm text-gray-500">Sin chats.</p>}
        <ul className="space-y-1">
          {chats.map(c => (
            <li key={c.id}>
              <button
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm ${activeId === c.id ? 'bg-[#EFB810]/20' : 'hover:bg-gray-50'}`}
              >
                {c.customerName}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="md:col-span-2 bg-white rounded-xl shadow-sm flex flex-col">
        {!activeId ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Selecciona una conversación</div>
        ) : (
          <>
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50">
              {msgs.map(m => (
                <div key={m.id} className={`flex ${m.senderRole === 'store_admin' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`px-3 py-2 rounded-2xl max-w-[75%] text-sm ${m.senderRole === 'store_admin' ? 'bg-[#EFB810] text-black' : 'bg-white shadow-sm'}`}>
                    {m.body}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={submit} className="flex gap-2 p-3 border-t">
              <Input value={body} onChange={e => setBody(e.target.value)} placeholder="Responder..." />
              <Button type="submit" className="bg-[#EFB810] text-black hover:bg-[#d9a60e]">Enviar</Button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};

export default StoreChats;
