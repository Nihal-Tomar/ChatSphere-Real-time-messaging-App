import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MessageSquare, Users, User, Plus, Moon, Sun, ArrowRight, CornerDownLeft } from 'lucide-react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import Avatar from '../ui/Avatar';

export default function CommandPalette({ isOpen, onClose, onOpenNewChat }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const { chats, setActiveChat } = useChatStore();
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global keydown handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? onClose() : onClose(false); // toggle
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filtered chats
  const filteredChats = chats.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    if (c.isGroup) return c.name?.toLowerCase().includes(q);
    const other = c.participants?.find((p) => p._id !== user?._id);
    return other?.displayName?.toLowerCase().includes(q) || other?.username?.toLowerCase().includes(q);
  });

  const actions = [
    {
      id: 'new-chat',
      label: 'Start new chat or group',
      icon: <Plus size={16} className="text-primary-400" />,
      run: () => {
        onClose();
        onOpenNewChat?.();
      },
    },
    {
      id: 'profile',
      label: 'Open my profile & settings',
      icon: <User size={16} className="text-indigo-400" />,
      run: () => {
        onClose();
        navigate('/profile');
      },
    },
    {
      id: 'theme',
      label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`,
      icon: theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-400" />,
      run: () => {
        toggleTheme();
        onClose();
      },
    },
  ];

  // Combined items
  const allItems = [
    ...filteredChats.map((c) => ({ type: 'chat', data: c })),
    ...(!query ? actions.map((a) => ({ type: 'action', data: a })) : []),
  ];

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (allItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (allItems.length || 1)) % (allItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = allItems[selectedIndex];
      if (!current) return;
      if (current.type === 'chat') {
        setActiveChat(current.data);
        navigate(`/chat/${current.data._id}`);
        onClose();
      } else if (current.type === 'action') {
        current.data.run();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-xl bg-surface-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-white/[0.08] bg-surface-850">
            <Search size={18} className="text-primary-400 flex-shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search conversations, contacts, or actions..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-400 font-mono">
              ESC to close
            </kbd>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredChats.length > 0 && (
              <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Conversations
              </div>
            )}

            {filteredChats.map((chat, idx) => {
              const isSelected = selectedIndex === idx;
              const isGroup = chat.isGroup;
              const other = !isGroup ? chat.participants?.find((p) => p._id !== user?._id) : null;
              const name = isGroup ? chat.name : other?.displayName || other?.username;

              return (
                <div
                  key={chat._id}
                  onClick={() => {
                    setActiveChat(chat);
                    navigate(`/chat/${chat._id}`);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-xs transition-colors ${
                    isSelected ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isGroup ? (
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/30 text-indigo-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        #
                      </div>
                    ) : (
                      <Avatar user={other} size="xs" />
                    )}
                    <span className="font-medium truncate">{name}</span>
                    {isGroup && (
                      <span className={`text-[10px] px-1.5 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400'}`}>
                        Group
                      </span>
                    )}
                  </div>
                  {isSelected && <CornerDownLeft size={13} className="opacity-80 flex-shrink-0" />}
                </div>
              );
            })}

            {filteredChats.length === 0 && query && (
              <div className="text-center py-6 text-xs text-slate-400">
                No matching conversations found for "{query}".
              </div>
            )}

            {!query && actions.length > 0 && (
              <>
                <div className="px-3 pt-3 pb-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Quick Actions
                </div>
                {actions.map((act, aIdx) => {
                  const itemIndex = filteredChats.length + aIdx;
                  const isSelected = selectedIndex === itemIndex;

                  return (
                    <div
                      key={act.id}
                      onClick={act.run}
                      onMouseEnter={() => setSelectedIndex(itemIndex)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-xs transition-colors ${
                        isSelected ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {act.icon}
                        <span className="font-medium">{act.label}</span>
                      </div>
                      {isSelected && <CornerDownLeft size={13} className="opacity-80" />}
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Footer instructions */}
          <div className="px-4 py-2 border-t border-white/[0.06] bg-surface-950/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <div className="flex items-center gap-3">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
            </div>
            <span>ChatSphere Command</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
