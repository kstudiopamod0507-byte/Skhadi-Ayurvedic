import { FormEvent, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLoginModal({
  open,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (username.trim() === 'admin' && password === 'skhadi123') {
      setError('');
      setUsername('');
      setPassword('');
      onSuccess();
    } else {
      setError('Wrong username or password');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#0C0B09] text-[#1C1917] dark:text-[#F5EFE6] flex flex-col">
      <header className="bg-[#1C1917] dark:bg-[#141210] text-white border-b border-[#2F2A25] dark:border-[#26221D]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.2em]">
              SKHADI
            </span>
            <span className="text-xs text-[#D4B06A] border-l border-[#3D3731] pl-3">
              Store Admin
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#3D3731] hover:border-[#B0883E] text-[#EAE1D3] hover:text-white text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-2xl max-w-sm w-full p-7 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#EAE1D3] dark:border-[#2B2620] flex items-center justify-center text-[#8F6B29] dark:text-[#D4B06A]">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#8F6B29] dark:text-[#D4B06A] font-medium">
                Restricted Access
              </p>
              <h1 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                Admin Login
              </h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5"
              >
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#9F2B2B] dark:text-[#F87171] font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
