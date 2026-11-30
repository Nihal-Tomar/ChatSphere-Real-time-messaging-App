import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Search,
  Plus,
  X,
  LogOut,
  Command,
  Sparkles,
  ChevronDown,
  Settings,
  Circle
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import Avatar from '../ui/Avatar';
import ThemeToggle from '../ui/ThemeToggle';
import ChatList from './ChatList';
import NewChatModal from './NewChatModal';
import CommandPalette from './CommandPalette';
import * as userApi from '../../api/user.api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { id: 'online', label: 'Online', color: 'bg-emerald-500' },
  { id: 'away', label: 'Away', color: 'bg-amber-400' },
  { id: 'busy', label: 'Do not disturb', color: 'bg-rose-500' },
  { id: 'offline', label: 'Invisible', color: 'bg-slate-500' },
];

export default function Sidebar({ onSelectChat }) {
  const { user, logout, updateUser } = useAuthStore();
  const { fetchChats, chats } = useChatStore();
  const [showNewChat, setShowNewChat] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { chatId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchChats();
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully.');
    navigate('/auth');
  };

  const handleStatusChange = async (statusId) => {
    try {
      updateUser({ status: statusId });
      await userApi.updateProfile({ status: statusId });
      toast.success(`Status set to ${statusId}`);
    } catch {
      toast.error('Could not update status.');
    }
    setShowStatusMenu(false);
  };

  const currentStatusObj = STATUS_OPTIONS.find((s) => s.id === user?.status) || STATUS_OPTIONS[0];

  return (
    <>
      <aside className="flex h-full flex-col w-full bg-surface-900 border-r border-white/[0.08] select-none">
        {/* App Header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center shadow-md shadow-primary-500/20 border border-white/20">
              <MessageSquare size={16} className="text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">ChatSphere</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              onClick={() => setShowNewChat(true)}
              className="btn-icon text-slate-400 hover:text-white hover:bg-white/10"
              title="New message or group"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        {/* Command Palette Trigger Button (Linear/Raycast style) */}
        <div className="px-3 pt-3 pb-2">
          <button
            onClick={() => setShowPalette(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-xs text-slate-400 hover:border-white/20 hover:text-slate-200 transition-colors group"
          >
            <div className="flex items-center gap-2">
              <Search size={14} className="group-hover:text-primary-400 transition-colors" />
              <span>Search or jump to...</span>
            </div>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-400 font-mono">
              <Command size={10} /> K
            </kbd>
          </button>
        </div>

        {/* Chat List Section */}
        <div className="flex-1 overflow-y-auto px-2">
          <ChatList
            searchQuery={searchQuery}
            activeChatId={chatId}
            onSelectChat={onSelectChat}
          />
        </div>

        {/* User Profile & Status Footer (Discord Style) */}
        <div className="border-t border-white/[0.08] p-3 bg-surface-950/60 relative">
          <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-white/[0.03] border border-white/5">
            {/* User Profile Pill */}
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left hover:opacity-85 transition-opacity"
            >
              <div className="relative">
                <Avatar user={user} size="sm" showStatus />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {user?.displayName || 'User'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  @{user?.username || 'user'}
                </p>
              </div>
            </button>

            {/* Status Selector Dropdown Toggle */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowStatusMenu(!showStatusMenu)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1"
                title="Change presence status"
              >
                <span className={`w-2 h-2 rounded-full ${currentStatusObj.color}`} />
                <ChevronDown size={12} />
              </button>

              {/* Status Picker Popover */}
              <AnimatePresence>
                {showStatusMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.12 }}
                    className="absolute bottom-10 right-0 w-44 bg-surface-900 border border-white/10 rounded-xl shadow-2xl p-1 z-30 space-y-0.5 text-xs"
                  >
                    <div className="px-2 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Set Status
                    </div>
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleStatusChange(opt.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                          user?.status === opt.id
                            ? 'bg-primary-600/20 text-primary-300 font-medium'
                            : 'text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${opt.color}`} />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Sign out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Modals */}
      <NewChatModal
        isOpen={showNewChat}
        onClose={() => setShowNewChat(false)}
        onSelectChat={onSelectChat}
      />

      <CommandPalette
        isOpen={showPalette}
        onClose={() => setShowPalette(false)}
        onOpenNewChat={() => setShowNewChat(true)}
      />
    </>
  );
}
