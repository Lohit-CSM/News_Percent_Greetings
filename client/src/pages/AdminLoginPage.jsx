import { useState } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { Lock, Loader2, ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

export function AdminLoginPage() {
  const { admin, loading, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && admin) {
    const dest = location.state?.from?.pathname || '/admin';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter both username and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      showToast('Welcome back to NewsPercent Greeting Studio.');
      const dest = location.state?.from?.pathname || '/admin';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-np-ivory">
      <div className="h-[5px] bg-np-black" />
      <div className="h-[3px] bg-np-yellow" />

      <div className="np-container py-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-np-muted transition-colors hover:text-np-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Greetings</span>
        </Link>
      </div>

      <main className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="w-full max-w-md border border-np-rule bg-white p-8 shadow-paper sm:p-10">
          <BrandLogo showTagline />

          <div className="mt-8 border-t border-np-sand pt-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-np-muted">
              <Lock className="h-3.5 w-3.5 text-np-charcoal" />
              <span>Authorised Access Only</span>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-np-black">Admin Sign In</h1>
            <p className="mt-1.5 text-sm text-np-muted">
              Manage NewsPercent New Year 2027 recipients, templates, and links.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="border-l-4 border-red-700 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-username" className="np-label">
                Email / Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="you@newspercent.com"
                className="np-input"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="np-label">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="np-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="np-btn-primary mt-2 w-full py-3"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-np-sand pt-4 text-center text-[11px] text-np-subtle">
            Public registration is disabled. Administrator accounts are provisioned via server CLI.
          </p>
        </div>
      </main>
    </div>
  );
}
