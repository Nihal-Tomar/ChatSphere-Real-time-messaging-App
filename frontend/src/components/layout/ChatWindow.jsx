import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Video, Search, ChevronLeft, Pin, Sidebar as SidebarIcon, Info, MessageSquare, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { useSocketStore } from '../../store/socketStore';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver';
import Avatar from '../ui/Avatar';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import ChatDetailsDrawer from './ChatDetailsDrawer';
import * as messageApi from '../../api/message.api';
import toast from 'react-hot-toast';

export default function ChatWindow({ chat, onBack }) {
  const { user } = useAuthStore();
  const { messages, fetchMessages, hasMore, isLoadingMessages, typingUsers, clearUnread, markChatAsRead, updateMessage } = useChatStore();
  const { onlineUsers } = useSocketStore();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [searchInChat, setSearchInChat] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const chatMessages = messages[chat._id] || [];
  const { ref: scrollRef, scrollToBottom } = useAutoScroll([chatMessages.length]);

  const isGroup = chat.isGroup;
  const otherUser = !isGroup ? chat.participants?.find((p) => p._id !== user?._id) : null;
  const chatName = isGroup ? chat.name : otherUser?.displayName || otherUser?.username;
  const isOtherOnline = !isGroup && onlineUsers.includes(otherUser?._id);
  const typingSet = typingUsers[chat._id] || new Set();
  const isTyping = typingSet.size > 0;

  // Filter messages if search within chat is active
  const displayedMessages = searchInChat.trim()
    ? chatMessages.filter((m) => m.content?.toLowerCase().includes(searchInChat.toLowerCase()))
    : chatMessages;

  // Get active pinned messages
  const pinnedMessages = chatMessages.filter((m) => m.isPinned && !m.isDeleted);

  useEffect(() => {
    fetchMessages(chat._id, true);
    clearUnread(chat._id);
    markChatAsRead(chat._id);
    setReplyingTo(null);
  }, [chat._id]);

  // Infinite scroll
  const loadMore = useCallback(() => {
    if (hasMore[chat._id] && !isLoadingMessages) {
      fetchMessages(chat._id);
    }
  }, [chat._id, hasMore, isLoadingMessages]);

  const topSentinelRef = useIntersectionObserver(loadMore);

  const handlePinToggle = async (messageId) => {
    try {
      const { data } = await messageApi.pinMessage(messageId);
      updateMessage(chat._id, messageId, { isPinned: data.data.isPinned });
      toast.success(data.data.isPinned ? 'Message pinned' : 'Message unpinned');
    } catch {
      toast.error('Could not toggle pin.');
    }
  };

  const groupedMessages = groupByDate(displayedMessages);

  return (
    <div className="flex h-full w-full overflow-hidden bg-surface-950">
      {/* Center Chat Main Section */}
      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        {/* Sticky Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-surface-900 border-b border-white/[0.08] shadow-sm flex-shrink-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="btn-icon lg:hidden -ml-2 text-slate-400 hover:text-white"
            >
              <ChevronLeft size={20} />
            </button>

            {isGroup ? (
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
                {chatName?.[0]?.toUpperCase()}
              </div>
            ) : (
              <Avatar
                user={{ ...otherUser, status: isOtherOnline ? 'online' : 'offline' }}
                size="md"
                showStatus
              />
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-white text-sm truncate tracking-tight">
                  {chatName}
                </h2>
                {isGroup && (
                  <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.2 rounded bg-white/5 text-slate-400 border border-white/10">
                    Group
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
                {isTyping ? (
                  <span className="text-primary-400 font-medium animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-ping" />
                    Typing...
                  </span>
                ) : isGroup ? (
                  <span>{chat.participants?.length || 0} participants</span>
                ) : isOtherOnline ? (
                  <span className="text-emerald-400 font-medium">● Online</span>
                ) : otherUser?.status === 'away' ? (
                  <span className="text-amber-400">● Away</span>
                ) : (
                  <span>Offline</span>
                )}
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-1 text-slate-400">
            {showSearch ? (
              <div className="relative flex items-center mr-1">
                <input
                  type="text"
                  value={searchInChat}
                  onChange={(e) => setSearchInChat(e.target.value)}
                  placeholder="Filter messages..."
                  autoFocus
                  className="w-36 sm:w-56 text-xs bg-surface-950 border border-white/10 rounded-xl px-3 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                />
                <button
                  onClick={() => {
                    setShowSearch(false);
                    setSearchInChat('');
                  }}
                  className="absolute right-2 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearch(true)}
                className="btn-icon hover:text-white"
                title="Search inside conversation"
              >
                <Search size={17} />
              </button>
            )}

            <button
              onClick={() => toast('Voice calling connects over WebRTC in production.', { icon: '📞' })}
              className="btn-icon hover:text-white"
              title="Voice call"
            >
              <Phone size={17} />
            </button>
            <button
              onClick={() => toast('Video conferencing connects over WebRTC in production.', { icon: '📹' })}
              className="btn-icon hover:text-white"
              title="Video call"
            >
              <Video size={17} />
            </button>

            {/* Toggle Right Collapsible Drawer */}
            <button
              onClick={() => setIsDetailsOpen(!isDetailsOpen)}
              className={`btn-icon ${isDetailsOpen ? 'text-primary-400 bg-white/10' : 'hover:text-white'}`}
              title={isDetailsOpen ? 'Hide details' : 'Show details'}
            >
              <Info size={17} />
            </button>
          </div>
        </div>

        {/* Pinned Messages Banner */}
        {pinnedMessages.length > 0 && (
          <div className="flex items-center justify-between px-5 py-2 bg-surface-900/60 border-b border-white/[0.06] text-xs">
            <div className="flex items-center gap-2 text-slate-300 min-w-0">
              <Pin size={13} className="text-amber-400 flex-shrink-0" />
              <span className="font-semibold text-amber-300 flex-shrink-0">
                {pinnedMessages.length} Pinned:
              </span>
              <span className="truncate text-slate-400">
                "{pinnedMessages[pinnedMessages.length - 1]?.content}"
              </span>
            </div>
            <button
              onClick={() => setIsDetailsOpen(true)}
              className="text-[11px] text-primary-400 hover:text-primary-300 font-medium whitespace-nowrap ml-2"
            >
              View all
            </button>
          </div>
        )}

        {/* Messages List Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-2">
          {/* Top sentinel for infinite scroll */}
          <div ref={topSentinelRef} className="h-1" />

          {isLoadingMessages && chatMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <div className="w-7 h-7 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
              <span className="text-xs text-slate-400">Loading conversation history...</span>
            </div>
          )}

          {hasMore[chat._id] && chatMessages.length > 0 && (
            <div className="flex justify-center py-2">
              <div className="w-5 h-5 border-2 border-white/20 border-t-primary-400 rounded-full animate-spin" />
            </div>
          )}

          {/* Conversation Beginning Hero */}
          {!hasMore[chat._id] && chatMessages.length > 0 && (
            <div className="flex flex-col items-center text-center py-6 border-b border-white/[0.06] mb-6">
              <div className="w-14 h-14 rounded-2xl bg-surface-850 border border-white/10 flex items-center justify-center text-primary-400 mb-3 shadow-inner">
                <MessageSquare size={24} />
              </div>
              <h3 className="text-base font-bold text-white">This is the start of {chatName}</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Messages in this channel are encrypted in transit and delivered with sub-second latency.
              </p>
            </div>
          )}

          {/* Grouped Messages by Date */}
          <AnimatePresence initial={false}>
            {groupedMessages.map(({ date, msgs }) => (
              <div key={date} className="space-y-1">
                {/* Date separator pill */}
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-white/[0.08]" />
                  <span className="text-[11px] font-medium text-slate-400 bg-surface-900 px-3 py-1 rounded-full border border-white/[0.08] shadow-sm select-none">
                    {date}
                  </span>
                  <div className="flex-1 h-px bg-white/[0.08]" />
                </div>

                {/* Messages */}
                {msgs.map((msg, i) => (
                  <MessageBubble
                    key={msg._id}
                    message={msg}
                    chat={chat}
                    isOwn={msg.sender?._id === user?._id}
                    showAvatar={isGroup && msg.sender?._id !== msgs[i - 1]?.sender?._id}
                    onReply={(targetMsg) => setReplyingTo(targetMsg)}
                  />
                ))}
              </div>
            ))}
          </AnimatePresence>

          {isTyping && <TypingIndicator users={[...typingSet]} chat={chat} />}
        </div>

        {/* Message Input Composer */}
        <MessageInput
          chat={chat}
          replyTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          onMessageSent={scrollToBottom}
        />
      </div>

      {/* Right Collapsible Details Drawer */}
      <AnimatePresence>
        {isDetailsOpen && (
          <ChatDetailsDrawer
            chat={chat}
            messages={chatMessages}
            isOpen={isDetailsOpen}
            onClose={() => setIsDetailsOpen(false)}
            onPinToggle={handlePinToggle}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function groupByDate(messages) {
  const groups = {};
  messages.forEach((msg) => {
    const d = new Date(msg.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let label;
    if (d.toDateString() === today.toDateString()) label = 'Today';
    else if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday';
    else label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    if (!groups[label]) groups[label] = [];
    groups[label].push(msg);
  });
  return Object.entries(groups).map(([date, msgs]) => ({ date, msgs }));
}
