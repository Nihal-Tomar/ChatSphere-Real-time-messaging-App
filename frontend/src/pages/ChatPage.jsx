import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Plus, Command, Sparkles, Shield, Zap } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import Sidebar from '../components/layout/Sidebar';
import ChatWindow from '../components/layout/ChatWindow';
import NewChatModal from '../components/layout/NewChatModal';

export default function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { activeChat, setActiveChat, chats } = useChatStore();
  const { user } = useAuthStore();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(true);
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  // Connect socket
  useSocket();

  // Sync activeChat with URL param
  useEffect(() => {
    if (chatId && chats.length > 0) {
      const found = chats.find((c) => c._id === chatId);
      if (found) setActiveChat(found);
    }
  }, [chatId, chats]);

  const handleSelectChat = (chat) => {
    setActiveChat(chat);
    navigate(`/chat/${chat._id}`);
    setMobileSidebarOpen(false);
  };

  const handleBack = () => {
    setMobileSidebarOpen(true);
    setActiveChat(null);
    navigate('/');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-surface-950 text-slate-100">
      {/* Left Sidebar */}
      <div
        className={`
          ${mobileSidebarOpen ? 'flex' : 'hidden'} lg:flex
          w-full lg:w-80 xl:w-88 flex-shrink-0 h-full
          border-r border-white/[0.08] bg-surface-900
        `}
      >
        <Sidebar onSelectChat={handleSelectChat} />
      </div>

      {/* Main Workspace (Center + Optional Right Drawer) */}
      <div
        className={`
          ${!mobileSidebarOpen ? 'flex' : 'hidden'} lg:flex
          flex-1 h-full overflow-hidden bg-surface-950
        `}
      >
        {activeChat ? (
          <ChatWindow chat={activeChat} onBack={handleBack} />
        ) : (
          <EmptyState onStartNew={() => setShowNewChatModal(true)} />
        )}
      </div>

      <NewChatModal
        isOpen={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
        onSelectChat={handleSelectChat}
      />
    </div>
  );
}

function EmptyState({ onStartNew }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-surface-950 relative overflow-hidden select-none">
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-600/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md space-y-6 z-10"
      >
        {/* Icon card */}
        <div className="w-20 h-20 rounded-3xl bg-surface-900 border border-white/10 flex items-center justify-center mx-auto shadow-2xl shadow-primary-500/10 text-primary-400">
          <MessageSquare size={36} />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Your Communications Hub
          </h2>
          <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            Select an existing conversation from the sidebar or initiate a new channel to begin messaging.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onStartNew}
            className="btn-primary text-xs px-4 py-2.5 w-full sm:w-auto"
          >
            <Plus size={15} /> Start New Conversation
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-900 border border-white/10 text-xs text-slate-400 font-mono">
            <span>Press</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
              ⌘K
            </kbd>
            <span>to search</span>
          </div>
        </div>

        {/* Feature badges */}
        <div className="pt-8 border-t border-white/[0.06] grid grid-cols-3 gap-3 text-[11px] text-slate-500">
          <div className="flex flex-col items-center gap-1">
            <Zap size={14} className="text-primary-400" />
            <span>Real-time Socket.io</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Shield size={14} className="text-emerald-400" />
            <span>Encrypted Session</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Sparkles size={14} className="text-indigo-400" />
            <span>Linear Aesthetic</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
