import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Shield, Zap, Users, MessageSquare, CheckCircle2, ArrowRight } from 'lucide-react';
import LoginForm from '../components/auth/LoginForm';
import SignupForm from '../components/auth/SignupForm';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const { demoLogin } = useAuthStore();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    try {
      await demoLogin();
      toast.success('Signed in as Alex Rivers (Demo Guest) 🚀');
    } catch (err) {
      const msg = err?.response?.data?.error || 'Demo login failed.';
      toast.error(msg);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-surface-950 text-slate-100 overflow-hidden relative selection:bg-primary-500 selection:text-white">
      {/* Background ambient mesh */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-600/20 rounded-full blur-[128px]" />
        <div className="absolute top-1/2 left-1/3 w-[500px] h-[500px] bg-indigo-900/15 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 right-10 w-96 h-96 bg-violet-600/15 rounded-full blur-[128px]" />
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      {/* Top right theme & quick links */}
      <div className="absolute top-5 right-6 z-20 flex items-center gap-3">
        <ThemeToggle />
      </div>

      {/* Left Hero Panel — Linear/Raycast Aesthetic */}
      <div className="hidden lg:flex lg:w-7/12 relative flex-col justify-between p-14 z-10 border-r border-white/[0.06]">
        {/* Top Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-primary-500/25 border border-white/20">
            <MessageSquare size={20} className="text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">ChatSphere</span>
            <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20">
              v2.0 Realtime
            </span>
          </div>
        </div>

        {/* Center Pitch & Interactive Message Exchange Mock */}
        <div className="my-auto max-w-xl space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-slate-300 backdrop-blur-md">
              <Sparkles size={13} className="text-primary-400" />
              <span>Next-generation real-time team communication</span>
            </div>

            <h1 className="text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
              Real-time messaging, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 via-indigo-300 to-violet-400">
                engineered with precision.
              </span>
            </h1>

            <p className="text-slate-400 text-base leading-relaxed">
              Experience zero-latency messaging, instant presence synchronization, read receipts, and rich media collaboration designed for modern teams.
            </p>
          </motion.div>

          {/* Interactive Live Message Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="rounded-2xl border border-white/10 bg-surface-900/80 backdrop-blur-2xl p-5 shadow-panel space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Window title bar */}
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-xs font-semibold text-indigo-300">
                    SL
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-surface-900" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-200"># design-system-core</div>
                  <div className="text-[10px] text-slate-400">32 members • 5 online</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                socket: connected
              </div>
            </div>

            {/* Simulated Live Messages */}
            <div className="space-y-3 text-xs">
              {/* Message 1 */}
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                  AR
                </div>
                <div className="space-y-1 max-w-[80%]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-200">Alex Rivers</span>
                    <span className="text-[10px] text-slate-500">12:42 PM</span>
                  </div>
                  <div className="p-2.5 rounded-xl rounded-tl-sm bg-surface-800 border border-white/5 text-slate-300 leading-relaxed">
                    Just pushed the new dark obsidian palette and real-time typing indicators. Notice how fluid the animations feel! ✨
                  </div>
                </div>
              </div>

              {/* Message 2 (User) */}
              <div className="flex items-end justify-end gap-2">
                <div className="space-y-1 max-w-[75%] flex flex-col items-end">
                  <div className="p-2.5 rounded-xl rounded-br-sm bg-primary-600 text-white leading-relaxed shadow-sm">
                    Looks incredible! Linear-grade typography and zero lag on Socket.io. 🔥
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-primary-300 font-mono">
                    <span>Delivered & Read</span>
                    <span>✓✓</span>
                  </div>
                </div>
              </div>

              {/* Live typing indicator */}
              <div className="flex items-center gap-2 text-slate-400 text-[11px] pt-1">
                <div className="flex gap-1 items-center bg-white/5 px-2 py-1 rounded-full border border-white/5">
                  <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce" />
                </div>
                <span className="text-slate-400 italic">Sarah is typing...</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Feature Checkpoints Footer */}
        <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/[0.06] text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-primary-400 flex-shrink-0" />
            <span>&lt;20ms real-time latency</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-emerald-400 flex-shrink-0" />
            <span>JWT & bcrypt secured</span>
          </div>
          <div className="flex items-center gap-2">
            <Users size={14} className="text-indigo-400 flex-shrink-0" />
            <span>DMs & Group channels</span>
          </div>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="w-full lg:w-5/12 flex flex-col items-center justify-center p-6 sm:p-10 z-10">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
            <MessageSquare size={20} className="text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">ChatSphere</span>
        </div>

        <div className="w-full max-w-md">
          {/* Main Card Container */}
          <div className="bg-surface-900/90 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative">
            {/* Quick Demo Guest Banner */}
            <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-primary-950/80 to-indigo-950/80 border border-primary-500/30 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary-300">
                  <Sparkles size={13} />
                  <span>Explore without creating account</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                  Instant guest access with preloaded workspace
                </p>
              </div>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading}
                className="btn-primary text-xs px-3 py-1.5 flex-shrink-0 whitespace-nowrap"
              >
                {demoLoading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Demo Login <ArrowRight size={12} /></>
                )}
              </button>
            </div>

            {/* Mode Tab Switcher */}
            <div className="flex bg-surface-950 p-1 rounded-2xl mb-6 border border-white/[0.08]">
              {['login', 'signup'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMode(tab)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 capitalize ${
                    mode === tab
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-900/50 border border-primary-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            {/* Form Views */}
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {mode === 'login' ? (
                  <LoginForm onSwitch={() => setMode('signup')} onDemoLogin={handleDemoLogin} />
                ) : (
                  <SignupForm onSwitch={() => setMode('login')} onDemoLogin={handleDemoLogin} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="text-center text-xs text-slate-500 mt-6">
            By continuing, you agree to ChatSphere's Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
