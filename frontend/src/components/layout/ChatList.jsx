import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pin, MessageSquare } from 'lucide-react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useSocketStore } from '../../store/socketStore';
import Avatar from '../ui/Avatar';
import { formatChatTime } from '../../utils/formatDate';

export default function ChatList({ searchQuery = '', activeChatId, onSelectChat }) {
  const { chats, isLoadingChats } = useChatStore();
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return chats;
    const q = searchQuery.toLowerCase();
    return chats.filter((c) => {
      if (c.isGroup) return c.name?.toLowerCase().includes(q);
      const other = c.participants?.find((p) => p._id !== user?._id);
      return (
        other?.displayName?.toLowerCase().includes(q) ||
        other?.username?.toLowerCase().includes(q)
      );
    });
  }, [chats, searchQuery, user?._id]);

  // Separate pinned vs standard chats
  const { pinnedChats, normalChats } = useMemo(() => {
    const pinned = [];
    const normal = [];
    filtered.forEach((c) => {
      if (c.isPinned) pinned.push(c);
      else normal.push(c);
    });
    return { pinnedChats: pinned, normalChats: normal };
  }, [filtered]);

  const getChatDisplay = (chat) => {
    if (chat.isGroup) {
      return { name: chat.name, isGroup: true, user: null };
    }
    const other = chat.participants?.find((p) => p._id !== user?._id) || chat.participants?.[0];
    return { name: other?.displayName || other?.username || 'Unknown User', isGroup: false, user: other };
  };

  const getLastMessagePreview = (chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    if (chat.lastMessage.isDeleted) return 'This message was deleted';
    const isMe = chat.lastMessage.sender?._id === user?._id;
    const prefix = isMe ? 'You: ' : '';

    if (chat.lastMessage.type === 'image') return `${prefix}📷 Photo`;
    if (chat.lastMessage.type === 'raw' || chat.lastMessage.type === 'file') return `${prefix}📎 Document`;
    if (chat.lastMessage.type === 'audio') return `${prefix}🎵 Voice note`;

    const content = chat.lastMessage.content || '';
    return `${prefix}${content.substring(0, 36)}${content.length > 36 ? '…' : ''}`;
  };

  if (isLoadingChats && chats.length === 0) {
    return (
      <div className="py-2 space-y-1.5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl animate-pulse">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex-shrink-0" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="h-3 bg-white/10 rounded-full w-2/3" />
              <div className="h-2.5 bg-white/5 rounded-full w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center px-4">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-500 mb-2">
          <MessageSquare size={18} />
        </div>
        <p className="text-slate-400 text-xs font-medium">
          {searchQuery ? `No chats matching "${searchQuery}"` : 'No conversations yet'}
        </p>
        <p className="text-slate-500 text-[11px] mt-1 max-w-[180px]">
          {!searchQuery && 'Click + above or press ⌘K to start a conversation'}
        </p>
      </div>
    );
  }

  const renderChatItem = (chat) => {
    const { name, isGroup, user: otherUser } = getChatDisplay(chat);
    const isActive = chat._id === activeChatId;
    const isOnline = !isGroup && onlineUsers.includes(otherUser?._id);
    const unread = chat.unreadCount || 0;

    return (
      <motion.button
        key={chat._id}
        layout
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => onSelectChat(chat)}
        className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all duration-150 relative group ${
          isActive
            ? 'bg-primary-500/15 border border-primary-500/30 text-white'
            : 'hover:bg-white/[0.04] text-slate-300 border border-transparent'
        }`}
      >
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {isGroup ? (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
              {name?.[0]?.toUpperCase()}
            </div>
          ) : (
            <Avatar
              user={{ ...otherUser, status: isOnline ? 'online' : 'offline' }}
              size="md"
              showStatus
            />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <span
              className={`text-xs font-semibold truncate ${
                isActive ? 'text-white' : 'text-slate-200 group-hover:text-white'
              }`}
            >
              {name}
            </span>
            {chat.updatedAt && (
              <span className="text-[10px] text-slate-500 flex-shrink-0">
                {formatChatTime(chat.updatedAt)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-1.5 mt-0.5">
            <p
              className={`text-[11px] truncate ${
                unread > 0
                  ? 'font-medium text-slate-200'
                  : 'text-slate-400 group-hover:text-slate-300'
              }`}
            >
              {getLastMessagePreview(chat)}
            </p>

            {/* Unread Badge */}
            {unread > 0 && (
              <span className="flex-shrink-0 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-primary-600 text-white shadow-sm shadow-primary-600/40 min-w-[18px] text-center">
                {unread > 99 ? '99+' : unread}
              </span>
            )}
          </div>
        </div>
      </motion.button>
    );
  };

  return (
    <div className="space-y-4 py-2">
      {/* Pinned section */}
      {pinnedChats.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            <Pin size={10} className="text-amber-400" />
            <span>Pinned</span>
          </div>
          {pinnedChats.map(renderChatItem)}
        </div>
      )}

      {/* Normal conversations section */}
      <div className="space-y-1">
        {pinnedChats.length > 0 && (
          <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            All Messages
          </div>
        )}
        {normalChats.map(renderChatItem)}
      </div>
    </div>
  );
}
