import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pin, Image as ImageIcon, FileText, Users, Shield, Bell, BellOff, UserPlus, Trash2 } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { formatChatTime } from '../../utils/formatDate';
import { useSocketStore } from '../../store/socketStore';
import { useAuthStore } from '../../store/authStore';
import * as messageApi from '../../api/message.api';
import toast from 'react-hot-toast';

export default function ChatDetailsDrawer({ chat, messages = [], isOpen, onClose, onPinToggle }) {
  const { user: currentUser } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const [activeTab, setActiveTab] = useState('members'); // 'members' | 'media' | 'pinned'

  const isGroup = chat?.isGroup;
  const otherUser = !isGroup ? chat?.participants?.find((p) => p._id !== currentUser?._id) : null;
  const isOtherOnline = !isGroup && onlineUsers.includes(otherUser?._id);

  // Extract all media and files from messages
  const { mediaItems, fileItems } = useMemo(() => {
    const media = [];
    const files = [];

    messages.forEach((m) => {
      if (m.isDeleted) return;
      m.attachments?.forEach((att) => {
        if (att.resourceType === 'image') {
          media.push({ ...att, messageId: m._id, createdAt: m.createdAt, sender: m.sender });
        } else {
          files.push({ ...att, messageId: m._id, createdAt: m.createdAt, sender: m.sender });
        }
      });
    });

    return { mediaItems: media, fileItems: files };
  }, [messages]);

  // Extract pinned messages
  const pinnedList = useMemo(() => {
    return messages.filter((m) => m.isPinned && !m.isDeleted);
  }, [messages]);

  if (!isOpen) return null;

  return (
    <motion.aside
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 340, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="hidden xl:flex flex-col h-full bg-surface-900 border-l border-white/[0.08] overflow-hidden flex-shrink-0 z-10"
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
        <h3 className="text-sm font-semibold text-white tracking-wide">
          {isGroup ? 'Group Information' : 'Contact Details'}
        </h3>
        <button
          onClick={onClose}
          className="btn-icon text-slate-400 hover:text-white"
          title="Close details"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Entity Card */}
        <div className="flex flex-col items-center text-center p-4 rounded-2xl bg-surface-850/80 border border-white/[0.06]">
          {isGroup ? (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary-500/20 mb-3">
              {chat?.name?.[0]?.toUpperCase()}
            </div>
          ) : (
            <div className="relative mb-3">
              <Avatar
                user={{ ...otherUser, status: isOtherOnline ? 'online' : 'offline' }}
                size="xl"
                showStatus
              />
            </div>
          )}

          <h4 className="text-base font-bold text-white tracking-tight">
            {isGroup ? chat.name : otherUser?.displayName || otherUser?.username}
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            {isGroup ? `${chat.participants?.length || 0} participants` : `@${otherUser?.username}`}
          </p>

          {!isGroup && otherUser?.bio && (
            <p className="text-xs text-slate-300 mt-3 px-2 py-1.5 rounded-xl bg-white/[0.03] border border-white/5 leading-relaxed">
              "{otherUser.bio}"
            </p>
          )}

          {!isGroup && otherUser?.statusMessage && (
            <p className="text-[11px] text-primary-300 mt-1.5 flex items-center gap-1.5">
              <span>💬</span> {otherUser.statusMessage}
            </p>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-surface-950 p-1 rounded-xl border border-white/[0.06] text-xs">
          {[
            { id: 'members', label: isGroup ? 'Members' : 'About', icon: <Users size={12} /> },
            { id: 'media', label: `Media (${mediaItems.length})`, icon: <ImageIcon size={12} /> },
            { id: 'pinned', label: `Pins (${pinnedList.length})`, icon: <Pin size={12} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Members / About */}
        {activeTab === 'members' && (
          <div className="space-y-3">
            {isGroup ? (
              <>
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
                  <span>MEMBERS</span>
                  <span>{chat.participants?.length} TOTAL</span>
                </div>
                <div className="space-y-1.5">
                  {chat.participants?.map((participant) => {
                    const isOnline = onlineUsers.includes(participant._id);
                    const isAdmin = chat.admins?.map(String).includes(participant._id);
                    const isSelf = participant._id === currentUser?._id;

                    return (
                      <div
                        key={participant._id}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            user={{ ...participant, status: isOnline ? 'online' : 'offline' }}
                            size="sm"
                            showStatus
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-slate-200 truncate">
                                {participant.displayName}
                              </span>
                              {isSelf && (
                                <span className="text-[10px] text-primary-400 bg-primary-500/10 px-1.5 py-0.2 rounded">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500 block truncate">
                              @{participant.username}
                            </span>
                          </div>
                        </div>

                        {isAdmin && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-medium">
                            <Shield size={10} /> Admin
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                  <div className="text-slate-500">Email</div>
                  <div className="font-medium text-slate-200">{otherUser?.email}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                  <div className="text-slate-500">Current Status</div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isOtherOnline ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    <span className="capitalize text-slate-200">
                      {isOtherOnline ? 'Online now' : 'Offline'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Shared Media & Files */}
        {activeTab === 'media' && (
          <div className="space-y-4">
            {mediaItems.length > 0 && (
              <div>
                <h5 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Photos ({mediaItems.length})
                </h5>
                <div className="grid grid-cols-3 gap-2">
                  {mediaItems.map((item, idx) => (
                    <a
                      key={idx}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:opacity-80 transition-opacity bg-surface-950 block"
                    >
                      <img src={item.url} alt="Shared media" className="w-full h-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {fileItems.length > 0 && (
              <div>
                <h5 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Files ({fileItems.length})
                </h5>
                <div className="space-y-2">
                  {fileItems.map((file, idx) => (
                    <a
                      key={idx}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary-500/10 text-primary-400 flex items-center justify-center flex-shrink-0">
                        <FileText size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-slate-200 truncate">{file.name || 'Attachment'}</div>
                        <div className="text-[10px] text-slate-500">{file.size ? `${Math.round(file.size / 1024)} KB` : 'File'}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {mediaItems.length === 0 && fileItems.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-xs">
                No shared media or documents yet.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Pinned Messages */}
        {activeTab === 'pinned' && (
          <div className="space-y-2">
            {pinnedList.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No pinned messages in this chat.
              </div>
            ) : (
              pinnedList.map((msg) => (
                <div
                  key={msg._id}
                  className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1.5 relative group"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-primary-400">{msg.sender?.displayName}</span>
                    <span className="text-[10px] text-slate-500">{formatChatTime(msg.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {msg.content}
                  </p>
                  {onPinToggle && (
                    <button
                      onClick={() => onPinToggle(msg._id)}
                      className="text-[10px] text-slate-500 hover:text-rose-400 flex items-center gap-1 pt-1 transition-colors"
                    >
                      <Pin size={10} /> Unpin message
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
