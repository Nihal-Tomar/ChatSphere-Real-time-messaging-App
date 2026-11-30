import { useState, useEffect } from 'react';
import { Search, Users, MessageSquare, Plus, Check, Loader2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Avatar from '../ui/Avatar';
import { useDebounce } from '../../hooks/useDebounce';
import { searchUsers } from '../../api/user.api';
import { accessOrCreateChat, createGroupChat } from '../../api/chat.api';
import { useChatStore } from '../../store/chatStore';
import toast from 'react-hot-toast';

export default function NewChatModal({ isOpen, onClose, onSelectChat }) {
  const [tab, setTab] = useState('dm');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const { addOrUpdateChat } = useChatStore();
  const debouncedQ = useDebounce(query, 300);

  const search = async () => {
    if (!debouncedQ.trim()) return setResults([]);
    setSearching(true);
    try {
      const { data } = await searchUsers(debouncedQ.trim());
      setResults(data.data.users);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    search();
  }, [debouncedQ]);

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelected([]);
      setGroupName('');
    }
  }, [isOpen]);

  const startDM = async (u) => {
    setLoading(true);
    try {
      const { data } = await accessOrCreateChat(u._id);
      addOrUpdateChat(data.data.chat);
      onSelectChat(data.data.chat);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not start conversation.');
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async () => {
    if (!groupName.trim()) return toast.error('Please enter a group name.');
    if (selected.length < 2) return toast.error('Please select at least 2 other members.');

    setLoading(true);
    try {
      const { data } = await createGroupChat({
        name: groupName.trim(),
        participantIds: selected.map((u) => u._id),
      });
      addOrUpdateChat(data.data.chat);
      onSelectChat(data.data.chat);
      onClose();
      toast.success('Group created successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not create group.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (u) => {
    setSelected((prev) =>
      prev.find((x) => x._id === u._id)
        ? prev.filter((x) => x._id !== u._id)
        : [...prev, u]
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Conversation" size="md">
      {/* Mode Switcher Tabs */}
      <div className="flex bg-surface-950 p-1 rounded-xl mb-4 border border-white/10">
        {[
          { id: 'dm', icon: <MessageSquare size={14} />, label: 'Direct Message' },
          { id: 'group', icon: <Users size={14} />, label: 'Group Channel' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === t.id
                ? 'bg-primary-600 text-white shadow-md shadow-primary-900/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Group Name input */}
      {tab === 'group' && (
        <div className="mb-3 space-y-1">
          <label className="text-xs font-medium text-slate-300">Group Name</label>
          <input
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="e.g. Frontend Engineering, Product Design"
            className="input text-xs"
          />
        </div>
      )}

      {/* Search Users Input */}
      <div className="relative mb-3">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by username or display name..."
          className="input pl-9 text-xs"
        />
        {searching && (
          <Loader2 size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-primary-400 animate-spin" />
        )}
      </div>

      {/* Group Selected Chips */}
      {tab === 'group' && selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3 p-2 rounded-xl bg-white/[0.02] border border-white/5 max-h-24 overflow-y-auto">
          {selected.map((u) => (
            <span
              key={u._id}
              onClick={() => toggleSelect(u)}
              className="inline-flex items-center gap-1.5 bg-primary-500/20 border border-primary-500/30 text-primary-300 rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer hover:bg-primary-500/30 transition-colors"
            >
              {u.displayName}
              <span className="text-[10px] opacity-75">✕</span>
            </span>
          ))}
        </div>
      )}

      {/* Results List */}
      <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
        {results.length === 0 && query && !searching && (
          <p className="text-center text-xs text-slate-500 py-6">
            No users found matching "{query}".
          </p>
        )}

        {results.length === 0 && !query && (
          <div className="text-center text-xs text-slate-500 py-6 space-y-1">
            <p>Type a name to search ChatSphere users</p>
            <p className="text-[11px] text-slate-600">You can test with: alex_linear, demo, etc.</p>
          </div>
        )}

        {results.map((u) => {
          const isChosen = selected.find((x) => x._id === u._id);

          return (
            <button
              key={u._id}
              type="button"
              onClick={() => (tab === 'dm' ? startDM(u) : toggleSelect(u))}
              disabled={loading}
              className={`flex items-center justify-between w-full p-2.5 rounded-xl transition-all text-left ${
                isChosen
                  ? 'bg-primary-500/15 border border-primary-500/30'
                  : 'hover:bg-white/[0.05] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar user={u} size="sm" showStatus />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{u.displayName}</p>
                  <p className="text-[11px] text-slate-400 truncate">@{u.username}</p>
                </div>
              </div>

              {tab === 'group' && (
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    isChosen
                      ? 'bg-primary-600 border-primary-500 text-white'
                      : 'border-white/20 text-transparent'
                  }`}
                >
                  <Check size={11} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Group Create Submit Button */}
      {tab === 'group' && (
        <div className="mt-4 pt-3 border-t border-white/[0.08] flex justify-end">
          <button
            type="button"
            onClick={createGroup}
            disabled={loading || !groupName.trim() || selected.length < 2}
            className="btn-primary text-xs py-2 px-4"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              `Create Group (${selected.length} selected)`
            )}
          </button>
        </div>
      )}
    </Modal>
  );
}
