import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';

export interface ChatMessage {
  id: number;
  chatId: number;
  senderId: number;
  senderRole: 'customer' | 'store_admin';
  body: string;
  createdAt: string;
}

export interface Chat {
  id: number;
  storeId: number;
  customerId: number;
  customerName: string;
  createdAt: string;
}

interface ChatContextType {
  chats: Chat[];
  messages: ChatMessage[];
  getOrCreateChat: (storeId: number, customerId: number, customerName: string) => Chat;
  getChatsForStore: (storeId: number) => Chat[];
  getChatsForCustomer: (customerId: number) => Chat[];
  getMessages: (chatId: number) => ChatMessage[];
  sendMessage: (chatId: number, senderId: number, role: 'customer' | 'store_admin', body: string) => void;
}

const CHATS_KEY = 'wm_chats';
const MSGS_KEY = 'wm_messages';

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const c = safeGetJSON<Chat[] | null>(CHATS_KEY, null);
    const m = safeGetJSON<ChatMessage[] | null>(MSGS_KEY, null);
    if (Array.isArray(c)) setChats(c);
    if (Array.isArray(m)) setMessages(m);
  }, []);

  const persistChats = (next: Chat[]) => {
    setChats(next);
    safeSetJSON(CHATS_KEY, next);
  };
  const persistMsgs = (next: ChatMessage[]) => {
    setMessages(next);
    safeSetJSON(MSGS_KEY, next);
  };

  const getOrCreateChat: ChatContextType['getOrCreateChat'] = (storeId, customerId, customerName) => {
    const existing = chats.find(c => c.storeId === storeId && c.customerId === customerId);
    if (existing) return existing;
    const chat: Chat = {
      id: Math.max(0, ...chats.map(c => c.id)) + 1,
      storeId, customerId, customerName,
      createdAt: new Date().toISOString(),
    };
    persistChats([...chats, chat]);
    return chat;
  };

  const sendMessage: ChatContextType['sendMessage'] = (chatId, senderId, role, body) => {
    if (!body.trim()) return;
    const msg: ChatMessage = {
      id: Math.max(0, ...messages.map(m => m.id)) + 1,
      chatId, senderId, senderRole: role, body,
      createdAt: new Date().toISOString(),
    };
    persistMsgs([...messages, msg]);
  };

  return (
    <ChatContext.Provider value={{
      chats, messages,
      getOrCreateChat,
      getChatsForStore: (storeId) => chats.filter(c => c.storeId === storeId),
      getChatsForCustomer: (customerId) => chats.filter(c => c.customerId === customerId),
      getMessages: (chatId) => messages.filter(m => m.chatId === chatId).sort((a, b) => a.id - b.id),
      sendMessage,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};
