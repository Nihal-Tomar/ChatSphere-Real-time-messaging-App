import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckCheck, Pin, Pencil, Trash2, SmilePlus, Reply, FileText, Download, MoreHorizontal, X, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import * as messageApi from '../../api/message.api';
import Avatar from '../ui/Avatar';
import { formatMessageTime } from '../../utils/formatDate';
import toast from 'react-hot-toast';

const EMOJI_SET = ['👍', '❤️', '😂', '🔥', '🎉', '👀'];

export default function MessageBubble({ message, chat, isOwn, showAvatar, onReply }) {
  const { user } = useAuthStore();
  const { updateMessage, removeMessage, updateReactions } = useChatStore();
  const [showActions, setShowActions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const editInputRef = useRef(null);

  const isDeleted = message.isDeleted;
  const isPinned = message.isPinned;

  const handleReact = async (emoji) => {
    try {
      const { data } = await messageApi.reactToMessage(message._id, emoji);
      updateReactions(chat._id, message._id, data.data.reactions);
    } catch {
      toast.error('Could not update reaction.');
    }
    setShowEmojis(false);
  };

  const handleEdit = async () => {
    if (!editContent.trim() || editContent === message.content) {
      setEditing(false);
      return;
    }
    try {
      await messageApi.editMessage(message._id, editContent);
      updateMessage(chat._id, message._id, { content: editContent, isEdited: true, editedAt: new Date() });
      toast.success('Message updated.');
    } catch {
      toast.error('Could not edit message.');
    }
    setEditing(false);
  };

  const handleDelete = async () => {
    try {
      await messageApi.deleteMessage(message._id);
      removeMessage(chat._id, message._id);
      toast.success('Message deleted.');
    } catch {
      toast.error('Could not delete message.');
    }
  };

  const handlePin = async () => {
    try {
      const { data } = await messageApi.pinMessage(message._id);
      updateMessage(chat._id, message._id, { isPinned: data.data.isPinned });
      toast.success(data.data.isPinned ? 'Message pinned 📌' : 'Message unpinned');
    } catch {
      toast.error('Could not pin message.');
    }
  };

  // Group reactions by emoji
  const groupedReactions = message.reactions?.reduce((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = [];
    acc[r.emoji].push(r.user);
    return acc;
  }, {}) || {};

  const readStatus = () => {
    if (!isOwn) return null;
    if (message.readBy?.length > 0) {
      return <CheckCheck size={14} className="text-primary-300" title="Read" />;
    }
    if (message.deliveredTo?.length > 0) {
      return <CheckCheck size={14} className="text-slate-400" title="Delivered" />;
    }
    return <Check size={14} className="text-slate-400" title="Sent" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative flex items-end gap-2.5 my-1.5 group ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowEmojis(false);
      }}
    >
      {/* Avatar column */}
      {showAvatar && !isOwn ? (
        <Avatar user={message.sender} size="sm" className="mb-1 flex-shrink-0" />
      ) : (
        <div className="w-8 flex-shrink-0" />
      )}

      {/* Message content container */}
      <div className={`flex flex-col max-w-[75%] sm:max-w-[65%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {/* Sender name for group chats */}
        {showAvatar && !isOwn && (
          <span className="text-[11px] font-semibold text-primary-400 mb-1 ml-1 tracking-wide">
            {message.sender?.displayName || message.sender?.username}
          </span>
        )}

        {/* Pinned pill */}
        {isPinned && (
          <div className="flex items-center gap-1 text-[10px] text-amber-400 font-medium px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 mb-1">
            <Pin size={10} /> Pinned message
          </div>
        )}

        {/* Reply quote banner */}
        {message.replyTo && (
          <div
            className={`flex items-start gap-2 px-3 py-1.5 rounded-xl mb-1 text-xs border-l-2 max-w-full ${
              isOwn
                ? 'bg-primary-950/60 border-primary-400 text-primary-200'
                : 'bg-surface-800 border-primary-500 text-slate-300'
            }`}
          >
            <div className="min-w-0">
              <span className="font-semibold text-[11px] block text-primary-300 truncate">
                {message.replyTo.sender?.displayName || 'User'}
              </span>
              <span className="text-[11px] opacity-80 truncate block">
                {message.replyTo.content || (message.replyTo.attachments?.length ? '📎 Attachment' : 'Message')}
              </span>
            </div>
          </div>
        )}

        {/* Main Bubble */}
        <div
          className={`relative px-4 py-2.5 ${
            isOwn
              ? 'bg-primary-600 text-white rounded-2xl rounded-br-sm shadow-md shadow-primary-950/30'
              : 'bg-surface-850 text-slate-100 rounded-2xl rounded-bl-sm border border-white/[0.07] shadow-sm'
          } ${isDeleted ? 'italic opacity-60' : ''}`}
        >
          {/* Editing mode */}
          {editing ? (
            <div className="space-y-2 py-1 min-w-[200px]">
              <textarea
                ref={editInputRef}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={2}
                className="w-full bg-surface-950 text-white text-xs p-2 rounded-lg border border-white/20 focus:outline-none focus:border-primary-400 resize-none"
              />
              <div className="flex justify-end gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleEdit}
                  className="px-2.5 py-1 rounded bg-primary-600 hover:bg-primary-500 text-white font-medium"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Media attachments */}
              {message.attachments?.length > 0 && !isDeleted && (
                <div className="space-y-2 mb-2">
                  {message.attachments.map((att, i) => {
                    if (att.resourceType === 'image') {
                      return (
                        <a
                          key={i}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-xl overflow-hidden border border-white/10 hover:opacity-95 transition-opacity max-h-72"
                        >
                          <img src={att.url} alt="attachment" className="w-full h-full object-cover rounded-xl" />
                        </a>
                      );
                    }
                    return (
                      <a
                        key={i}
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-colors ${
                          isOwn
                            ? 'bg-primary-700/60 border-primary-500/40 text-white hover:bg-primary-700'
                            : 'bg-surface-900 border-white/10 text-slate-200 hover:bg-surface-800'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">{att.name || 'Download File'}</p>
                          <p className="text-[10px] opacity-75">{att.size ? `${Math.round(att.size / 1024)} KB` : 'File'}</p>
                        </div>
                        <Download size={14} className="opacity-70 flex-shrink-0 ml-1" />
                      </a>
                    );
                  })}
                </div>
              )}

              {/* Message text */}
              {message.content && (
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              )}

              {/* Bubble footer: timestamp, edited status, read status */}
              <div className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] select-none ${isOwn ? 'text-primary-200/90' : 'text-slate-400'}`}>
                {message.isEdited && !isDeleted && (
                  <span className="italic text-[9px] opacity-80">(edited)</span>
                )}
                <span>{formatMessageTime(message.createdAt)}</span>
                {readStatus()}
              </div>
            </>
          )}
        </div>

        {/* Reaction Chips */}
        {Object.keys(groupedReactions).length > 0 && !isDeleted && (
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(groupedReactions).map(([emoji, users]) => {
              const hasReacted = users.map(String).includes(user?._id?.toString());
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleReact(emoji)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all border ${
                    hasReacted
                      ? 'bg-primary-500/20 border-primary-500/40 text-primary-300'
                      : 'bg-surface-850 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span>{emoji}</span>
                  <span className="text-[10px] font-semibold">{users.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Hover Action Toolbar (Discord / Linear Style) */}
      <AnimatePresence>
        {showActions && !isDeleted && !editing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 4 }}
            transition={{ duration: 0.12 }}
            className={`absolute top-0 z-20 flex items-center bg-surface-900 border border-white/10 rounded-xl shadow-xl px-1 py-0.5 text-slate-400 ${
              isOwn ? 'right-0 -translate-y-8' : 'left-0 -translate-y-8'
            }`}
          >
            {/* Quick Emoji Toolbar Popover Toggle */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowEmojis(!showEmojis)}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="React"
              >
                <SmilePlus size={15} />
              </button>

              {/* Quick Emojis Selector */}
              {showEmojis && (
                <div className="absolute bottom-8 left-0 flex items-center gap-1 p-1 bg-surface-950 border border-white/10 rounded-xl shadow-2xl z-30">
                  {EMOJI_SET.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleReact(emoji)}
                      className="p-1 hover:scale-125 transition-transform text-base"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Reply action */}
            {onReply && (
              <button
                type="button"
                onClick={() => onReply(message)}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Reply"
              >
                <Reply size={15} />
              </button>
            )}

            {/* Pin action */}
            <button
              type="button"
              onClick={handlePin}
              className={`p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors ${
                isPinned ? 'text-amber-400' : ''
              }`}
              title={isPinned ? 'Unpin' : 'Pin message'}
            >
              <Pin size={15} />
            </button>

            {/* Edit action (own messages only) */}
            {isOwn && (
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setEditContent(message.content);
                }}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Edit"
              >
                <Pencil size={14} />
              </button>
            )}

            {/* Delete action (own messages only) */}
            {isOwn && (
              <button
                type="button"
                onClick={handleDelete}
                className="p-1.5 hover:text-rose-400 hover:bg-white/10 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
