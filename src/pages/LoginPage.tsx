import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Info, LockKeyhole, ShoppingBag, UserPlus, UserRound } from 'lucide-react';
import { asset } from '../lib/catalog';
import { useCart } from '../context/CartContext';
import { safeNext, useAuth } from '../context/AuthContext';
import '../styles/account.css';

type Mode = 'guest' | 'password' | 'register';

const modes: { id: Mode; title: string; detail: string; icon: typeof UserRound }[] = [
  { id: 'guest', title: 'Checkout as a guest', detail: 'No account needed. Just your club and name.', icon: ShoppingBag },
  { id: 'password', title: 'I have a password', detail: 'Log in to see your bag and club details.', icon: LockKeyhole },
  { id: 'register', title: 'I’m a new customer', detail: 'Register once. Order faster next season.', icon: UserPlus },
];

const submitLabels: Record<Mode, string> = { guest: 'Begin checkout', password: 'Log in', register: 'Create account' };

export function LoginPage({ next }: { next?: string }) {
  const { signIn, knownProfile } = useAuth();
  const { count } = useCart();
  const [mode, setMode] = useState<Mode>(next === '#checkout' ? 'guest' : 'password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const destination = safeNext(next);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const email = text('email');
    setError('');
    if (mode === 'guest') {
      window.location.hash = count ? '#checkout' : '#equipment';
      return;
    }
    if (mode === 'register') {
      if (text('password').length < 8) return setError('Choose a password with at least 8 characters.');
      if (text('password') !== text('confirm')) return setError('Your passwords don’t match. Please re-enter them.');
      signIn({ email, name: text('name'), club: text('club') });
    } else {
      const profile = knownProfile(email);
      signIn(profile ?? { email, name: email.split('@')[0], club: '' });
    }
    window.location.hash = destination;
  };

  return <section className="account-page">
    <div className="account-visual">
      <img src={asset('assets/club-banner.jpg')} alt="" />
      <div className="account-visual-copy">
        <span className="eyebrow">YOUR CLUB. YOUR ACCOUNT.</span>
        <h1>Welcome back<br />to the <em>team.</em></h1>
        <ul>
          <li>Your bag, saved and ready</li>
          <li>Club colours, sizes and names in one place</li>
          <li>Real people in Mitcham, here to help</li>
        </ul>
      </div>
    </div>

    <div className="account-panel">
      <form className="account-form" onSubmit={submit} noValidate={false}>
        <span className="eyebrow">LOG IN OR CHECK OUT</span>
        <h2>Let’s get you <span>game ready.</span></h2>

        <div className="commerce-field account-field">
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@yourclub.com.au" maxLength={150} required />
        </div>

        <fieldset className="account-modes">
          <legend>How would you like to continue?</legend>
          {modes.map(option => {
            const Icon = option.icon;
            return <label key={option.id} className={`account-mode ${mode === option.id ? 'is-selected' : ''}`}>
              <input type="radio" name="mode" value={option.id} checked={mode === option.id} onChange={() => { setMode(option.id); setError(''); }} />
              <Icon size={19} aria-hidden="true" />
              <span><strong>{option.title}</strong><small>{option.detail}</small></span>
            </label>;
          })}
        </fieldset>

        {mode !== 'password' && <div className="account-grid">
          <div className="commerce-field account-field"><label htmlFor="login-club">Club or school name</label><input id="login-club" name="club" autoComplete="organization" placeholder="e.g. East Ringwood CC" maxLength={120} required /></div>
          <div className="commerce-field account-field"><label htmlFor="login-name">Your name</label><input id="login-name" name="name" autoComplete="name" placeholder="First and last name" maxLength={100} required /></div>
        </div>}

        {mode !== 'guest' && <div className="account-grid">
          <div className={`commerce-field account-field ${mode === 'password' ? 'account-field-full' : ''}`}>
            <label htmlFor="login-password">Password{mode === 'password' && <a href="#contact">Forgot password?</a>}</label>
            <div className="account-password">
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} minLength={mode === 'register' ? 8 : undefined} required />
              <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </div>
          {mode === 'register' && <div className="commerce-field account-field"><label htmlFor="login-confirm">Confirm password</label><input id="login-confirm" name="confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter password" required /></div>}
        </div>}

        {error && <p className="account-error" role="alert">{error}</p>}

        <button type="submit" className="btn btn-primary account-submit">{submitLabels[mode]}<ArrowRight size={18} /></button>

        <p className="account-note"><Info size={15} aria-hidden="true" />Storefront preview: your details stay in this browser. Passwords are never saved or sent.</p>
      </form>
    </div>
  </section>;
}
