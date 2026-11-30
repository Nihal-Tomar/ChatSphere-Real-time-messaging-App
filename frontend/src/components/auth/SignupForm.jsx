import { useState, useMemo } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Eye, EyeOff, UserPlus, Check, X, ShieldAlert, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SignupForm({ onSwitch, onDemoLogin }) {
  const { register } = useAuthStore();
  const [form, setForm] = useState({ username: '', displayName: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({});

  const handle = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleBlur = (field) => {
    setTouched((t) => ({ ...t, [field]: true }));
  };

  // Validation rules
  const usernameValid = useMemo(() => {
    if (!form.username) return null;
    return form.username.length >= 3 && form.username.length <= 30 && /^[a-zA-Z0-9_]+$/.test(form.username);
  }, [form.username]);

  const emailValid = useMemo(() => {
    if (!form.email) return null;
    return /^\S+@\S+\.\S+$/.test(form.email);
  }, [form.email]);

  // Password strength calculation
  const passwordStats = useMemo(() => {
    const p = form.password;
    const hasMinLength = p.length >= 6;
    const hasNumber = /\d/.test(p);
    const hasUpper = /[A-Z]/.test(p);
    const hasSpecial = /[^A-Za-z0-9]/.test(p);

    let score = 0;
    if (hasMinLength) score++;
    if (p.length >= 10) score++;
    if (hasNumber) score++;
    if (hasUpper || hasSpecial) score++;

    return {
      hasMinLength,
      hasNumber,
      hasUpper,
      hasSpecial,
      score, // 0 to 4
    };
  }, [form.password]);

  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-slate-700', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username.trim()) return toast.error('Please enter a username.');
    if (!usernameValid) return toast.error('Username must be 3–30 characters and contain only letters, numbers, and underscores.');
    if (!emailValid) return toast.error('Please enter a valid email address.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.');

    setLoading(true);
    try {
      await register({
        username: form.username.trim(),
        displayName: form.displayName.trim() || form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Account created! Welcome to ChatSphere 🎉');
    } catch (err) {
      // Diagnostic, human-readable error surfacing
      let errorMessage = 'Registration failed. Please try again.';

      if (err?.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.response?.status === 503) {
        errorMessage = 'Database service unavailable. Please check backend connection or use Demo Guest Login.';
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
        <h2 className="text-xl font-bold text-white tracking-tight">Create your account</h2>
        <p className="text-slate-400 text-xs mt-1">Join ChatSphere and start messaging in real time</p>
      </div>

      {/* Username field */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <label className="font-medium text-slate-300">Username</label>
          {touched.username && form.username && (
            <span className={`text-[11px] flex items-center gap-1 ${usernameValid ? 'text-emerald-400' : 'text-rose-400'}`}>
              {usernameValid ? <Check size={12} /> : <X size={12} />}
              {usernameValid ? 'Available format' : '3-30 alphanumeric & _'}
            </span>
          )}
        </div>
        <input
          name="username"
          type="text"
          value={form.username}
          onChange={handle}
          onBlur={() => handleBlur('username')}
          required
          autoComplete="username"
          className={`input ${touched.username && form.username && !usernameValid ? 'border-rose-500/60 focus:border-rose-500' : ''}`}
          placeholder="e.g. alex_rivers"
        />
      </div>

      {/* Display name field */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Display Name <span className="text-slate-500 font-normal">(optional)</span></label>
        <input
          name="displayName"
          type="text"
          value={form.displayName}
          onChange={handle}
          autoComplete="name"
          className="input"
          placeholder="e.g. Alex Rivers"
        />
      </div>

      {/* Email field */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <label className="font-medium text-slate-300">Email Address</label>
          {touched.email && form.email && (
            <span className={`text-[11px] flex items-center gap-1 ${emailValid ? 'text-emerald-400' : 'text-rose-400'}`}>
              {emailValid ? <Check size={12} /> : <X size={12} />}
              {emailValid ? 'Valid email' : 'Invalid email format'}
            </span>
          )}
        </div>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handle}
          onBlur={() => handleBlur('email')}
          required
          autoComplete="email"
          className={`input ${touched.email && form.email && !emailValid ? 'border-rose-500/60 focus:border-rose-500' : ''}`}
          placeholder="alex@company.com"
        />
      </div>

      {/* Password field */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Password</label>
        <div className="relative">
          <input
            name="password"
            type={showPw ? 'text' : 'password'}
            value={form.password}
            onChange={handle}
            onBlur={() => handleBlur('password')}
            required
            autoComplete="new-password"
            className="input pr-11"
            placeholder="Minimum 6 characters"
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

        {/* Dynamic password strength meter */}
        {form.password && (
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Strength:</span>
              <span className={`font-medium ${passwordStats.score >= 3 ? 'text-emerald-400' : passwordStats.score >= 2 ? 'text-amber-400' : 'text-rose-400'}`}>
                {strengthLabels[passwordStats.score]}
              </span>
            </div>
            {/* 4-bar indicator */}
            <div className="grid grid-cols-4 gap-1.5 h-1">
              {[1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={`h-full rounded-full transition-all duration-300 ${
                    passwordStats.score >= step
                      ? strengthColors[passwordStats.score]
                      : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
            {/* Requirements checklist */}
            <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-400 pt-1">
              <span className={`flex items-center gap-1.5 ${passwordStats.hasMinLength ? 'text-emerald-400' : ''}`}>
                {passwordStats.hasMinLength ? <Check size={11} /> : <span className="w-2.5 h-2.5 rounded-full border border-slate-600 inline-block" />}
                6+ characters
              </span>
              <span className={`flex items-center gap-1.5 ${passwordStats.hasNumber ? 'text-emerald-400' : ''}`}>
                {passwordStats.hasNumber ? <Check size={11} /> : <span className="w-2.5 h-2.5 rounded-full border border-slate-600 inline-block" />}
                At least 1 number
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3 text-sm mt-3"
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Creating account...</span>
          </div>
        ) : (
          <><UserPlus size={16} /> Create Account</>
        )}
      </button>

      {/* Switch to login */}
      <div className="pt-2 text-center text-xs text-slate-400">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
        >
          Sign in
        </button>
      </div>
    </form>
  );
}
