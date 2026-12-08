import { useState } from 'react';
import { DollarSign, Eye, EyeOff, Loader2, LogIn, UserPlus } from 'lucide-react';
import { WavyBackground } from './WavyBackground';
import { ApiError } from '@/app/api';
import { validatePassword } from '@/lib/validation';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  /** Informational message shown above the form (e.g. expired session). */
  notice?: string;
}

const inputClass =
  'w-full px-4 py-3 bg-white/10 border border-blue-400/30 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-white placeholder:text-blue-200/50 disabled:opacity-60';

export function Login({ onLogin, onRegister, notice }: LoginProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleMode = () => {
    setIsSignUp((value) => !value);
    setError(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (isSignUp) {
      if (!name.trim()) return setError('Informe seu nome.');
      const passwordError = validatePassword(password);
      if (passwordError) return setError(passwordError);
      if (password !== confirmPassword) return setError('As senhas não coincidem.');
    }

    setIsSubmitting(true);
    try {
      if (isSignUp) await onRegister(name, email, password);
      else await onLogin(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ocorreu um erro inesperado.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <WavyBackground />
      <main className="w-full max-w-md relative z-10">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-blue-400/20">
          <div className="flex items-center justify-center mb-8">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-full shadow-lg">
              <DollarSign className="w-8 h-8 text-white" aria-hidden="true" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center text-white mb-2">
            {isSignUp ? 'Criar Conta' : 'Bem-vindo'}
          </h1>
          <p className="text-center text-blue-100 mb-8">
            {isSignUp ? 'Comece a gerenciar suas finanças' : 'Entre para acessar suas finanças'}
          </p>

          {notice && !error && (
            <p className="mb-6 rounded-lg border border-blue-400/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-100">
              {notice}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mb-6 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignUp && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-blue-100 mb-2">
                  Nome
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Seu nome"
                  maxLength={100}
                  disabled={isSubmitting}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-blue-100 mb-2">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="seu@email.com"
                maxLength={255}
                disabled={isSubmitting}
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-blue-100 mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-12`}
                  placeholder="••••••••"
                  aria-describedby={isSignUp ? 'password-hint' : undefined}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-blue-200 hover:text-white"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {isSignUp && (
                <p id="password-hint" className="mt-2 text-xs text-blue-200/70">
                  Mínimo de 8 caracteres, com pelo menos uma letra e um número.
                </p>
              )}
            </div>

            {isSignUp && (
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-blue-100 mb-2"
                >
                  Confirmar senha
                </label>
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                  disabled={isSubmitting}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : isSignUp ? (
                <UserPlus className="w-5 h-5" aria-hidden="true" />
              ) : (
                <LogIn className="w-5 h-5" aria-hidden="true" />
              )}
              {isSignUp ? 'Criar Conta' : 'Entrar'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={toggleMode}
              disabled={isSubmitting}
              className="text-blue-300 hover:text-blue-200 text-sm font-medium"
            >
              {isSignUp ? 'Já tem uma conta? Entre aqui' : 'Não tem uma conta? Cadastre-se'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
