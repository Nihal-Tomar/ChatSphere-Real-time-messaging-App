import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Save, User, Mail, FileText, MessageCircle, Shield, Bell, Check, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import * as userApi from '../api/user.api';
import Avatar from '../components/ui/Avatar';
import ThemeToggle from '../components/ui/ThemeToggle';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    statusMessage: user?.statusMessage || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await userApi.updateProfile(form);
      updateUser(data.data.user);
      toast.success('Profile details saved successfully! ✨');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      return toast.error('Avatar image must be under 10 MB.');
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const { data } = await userApi.uploadAvatar(fd);
      updateUser({ avatar: data.data.avatar });
      toast.success('Avatar updated successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Could not upload avatar.');
    } finally {
      setUploading(false);
    }
  };

  const statusColors = {
    online: 'bg-emerald-500',
    away: 'bg-amber-400',
    busy: 'bg-rose-500',
    offline: 'bg-slate-500',
  };

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100 selection:bg-primary-500 selection:text-white">
      {/* Top Header */}
      <div className="bg-surface-900 border-b border-white/[0.08] px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="btn-icon text-slate-400 hover:text-white -ml-2"
            title="Back to chats"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">Account & Settings</h1>
            <p className="text-[11px] text-slate-400">Manage your ChatSphere profile and preferences</p>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
        {/* Profile Card / Avatar Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-surface-900 border border-white/10 p-6 flex flex-col items-center text-center shadow-panel relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative mb-3">
            <Avatar user={user} size="2xl" showStatus />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-600 hover:bg-primary-500 flex items-center justify-center text-white shadow-lg border-2 border-surface-900 transition-transform active:scale-95"
              title="Upload profile picture"
            >
              {uploading ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Camera size={14} />
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={uploadAvatar}
            />
          </div>

          <h2 className="text-xl font-bold text-white tracking-tight">{user?.displayName || 'User'}</h2>
          <p className="text-xs text-slate-400 mt-0.5">@{user?.username}</p>

          <div className="flex items-center gap-2 mt-3 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs">
            <span className={`w-2 h-2 rounded-full ${statusColors[user?.status] || 'bg-slate-400'}`} />
            <span className="capitalize text-slate-300 font-medium">{user?.status || 'Offline'}</span>
          </div>
        </motion.div>

        {/* Profile Details Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl bg-surface-900 border border-white/10 p-6 space-y-4 shadow-panel"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-2">
              <User size={15} className="text-primary-400" />
              <span>Personal Information</span>
            </h3>
            <span className="text-[11px] text-slate-500">Public profile</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Display Name</label>
              <input
                name="displayName"
                value={form.displayName}
                onChange={handle}
                type="text"
                placeholder="Your display name"
                className="input text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Custom Status Message</label>
              <input
                name="statusMessage"
                value={form.statusMessage}
                onChange={handle}
                type="text"
                placeholder="What are you currently working on?"
                className="input text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handle}
                rows={3}
                placeholder="Tell team members and friends a bit about yourself..."
                className="input text-xs resize-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="btn-primary w-full py-2.5 text-xs font-semibold mt-2"
          >
            {saving ? (
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Saving updates...</span>
              </div>
            ) : (
              <><Save size={14} /> Save Changes</>
            )}
          </button>
        </motion.div>

        {/* Read-Only Account Security Info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl bg-surface-900 border border-white/10 p-6 space-y-3.5 shadow-panel"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <h3 className="font-bold text-white text-sm tracking-tight flex items-center gap-2">
              <Shield size={15} className="text-emerald-400" />
              <span>Account Credentials</span>
            </h3>
            <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
              <Check size={12} /> Verified
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Mail size={14} />
              <span>Registered Email</span>
            </div>
            <span className="text-xs font-medium text-white">{user?.email || 'N/A'}</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <User size={14} />
              <span>Username Handle</span>
            </div>
            <span className="text-xs font-medium text-primary-400">@{user?.username || 'N/A'}</span>
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Sparkles size={14} />
              <span>Account Tier</span>
            </div>
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-primary-500/10 text-primary-400 border border-primary-500/20">
              Pro Realtime
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
