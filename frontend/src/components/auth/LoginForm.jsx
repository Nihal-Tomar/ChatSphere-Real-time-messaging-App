import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Eye, EyeOff, LogIn, Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginForm({ onSwitch, onDemoLogin }) {
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      return toast.error('Please enter both email and password.');
    }

    setLoading(true);
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Welcome back to ChatSphere! 👋');
    } catch (err) {
      let errorMessage = 'Login failed. Please verify your credentials.';

      if (err?.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.response?.status === 503) {
        errorMessage = 'Database service unavailable. Try the Demo Guest Login or verify your MongoDB Atlas IP whitelist.';
      } else if (err?.message === 'Network Error' || !err?.response) {
        errorMessage = 'Cannot reach backend server at http://localhost:5000. Please ensure the backend is running.';
      } else if (err?.message) {
        errorMessage = err.message;
      }

      toast.error(errorMessage, { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="text-left mb-5">
        <h2 className="text-xl font-bold text-white tracking-tight">Welcome back</h2>
        <p className="text-slate-400 text-xs mt-1">Enter your credentials to access your workspace</p>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Email Address</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handle}
          required
          autoComplete="email"
          className="input"
          placeholder="you@company.com"
        />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <label className="font-medium text-slate-300">Password</label>
          <button
            type="button"
            onClick={() => toast('Password reset link has been dispatched in test mode.', { icon: '📧' })}
            className="text-[11px] text-primary-400 hover:text-primary-300 transition-colors"
            tabIndex={-1}
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <input
            name="password"
            type={showPw ? 'text' : 'password'}
            value={form.password}
            onChange={handle}
            required
            autoComplete="current-password"
            className="input pr-11"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
            tabIndex={-1}
          >
            {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3 text-sm mt-3"
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Signing in...</span>
          </div>
        ) : (
          <><LogIn size={16} /> Sign In</>
        )}
      </button>

      <div className="pt-2 text-center text-xs text-slate-400">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
        >
          Create one now
        </button>
      </div>
    </form>
  );
}
