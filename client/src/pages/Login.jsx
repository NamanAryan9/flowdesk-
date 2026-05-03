import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function Login() {
  const { user, login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await signup(formData.name, formData.email, formData.password);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[400px] flex flex-col items-center mx-auto mt-20">
      <div className="flex flex-col items-center mb-xl">
        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-md">
          <span className="material-symbols-outlined text-on-primary text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            dataset
          </span>
        </div>
        <h1 className="font-display text-display text-on-background tracking-tight">Flowdesk</h1>
      </div>

      <div className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-xl shadow-sm">
        <div className="text-center mb-lg">
          <h2 className="font-h2 text-h2 text-on-background mb-xs">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="font-body-base text-body-base text-on-surface-variant">
            {isLogin ? 'Sign in to your workspace.' : 'Sign up for a new workspace.'}
          </p>
        </div>

        <form className="space-y-md" onSubmit={handleSubmit}>
          {error && <div className="text-error text-sm text-center">{error}</div>}

          {!isLogin && (
            <div className="flex flex-col space-y-xs">
              <label className="font-label-sm text-label-sm text-on-surface" htmlFor="name">Name</label>
              <input
                className="w-full h-10 px-sm bg-surface-container-lowest border border-outline-variant rounded-DEFAULT font-body-base text-body-base text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                id="name" name="name" type="text" placeholder="John Doe" required={!isLogin}
                value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}

          <div className="flex flex-col space-y-xs">
            <label className="font-label-sm text-label-sm text-on-surface" htmlFor="email">Email address</label>
            <input
              className="w-full h-10 px-sm bg-surface-container-lowest border border-outline-variant rounded-DEFAULT font-body-base text-body-base text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              id="email" name="email" type="email" placeholder="name@company.com" required
              value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="flex flex-col space-y-xs">
            <div className="flex items-center justify-between">
              <label className="font-label-sm text-label-sm text-on-surface" htmlFor="password">Password</label>
              {isLogin && <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors" href="#">Forgot password?</a>}
            </div>
            <input
              className="w-full h-10 px-sm bg-surface-container-lowest border border-outline-variant rounded-DEFAULT font-body-base text-body-base text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              id="password" name="password" type="password" required
              value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div className="pt-sm">
            <button
              className="w-full h-10 bg-primary text-on-primary font-label-sm text-label-sm rounded-DEFAULT hover:bg-on-surface transition-colors active:scale-[0.98] flex items-center justify-center disabled:opacity-50"
              type="submit" disabled={loading}
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign in' : 'Sign up')}
            </button>
          </div>
        </form>

        <div className="mt-lg text-center">
          <p className="font-body-base text-body-base text-on-surface-variant">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              className="text-primary hover:underline font-medium ml-xs"
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
