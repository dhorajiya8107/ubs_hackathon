'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { InputField, toast } from '@/components/ui';
import { LogoMark } from '@/components/Logo';
import { DEMO_USERS, signIn } from '@/lib/auth';

/**
 * Sign-in, laid out like the product's
 * (account/src/app-account/sign-up-v2/login/index.jsx):
 *
 *   .u_acc-form  500px, 16px radius, 1px #e8eaf2
 *     └ .u_p-24
 *         ├ centred lockup
 *         ├ h3.u_title           "Sign in to your account"
 *         ├ SSO tile             .u_border-radius-8.u_b-light.u_p-10
 *         ├ .u_or-divider        rule fading out from both sides
 *         ├ two .u_mb-20 fields  password carries the eye toggle
 *         ├ .u_forgotpass        right-aligned link
 *         └ button.u_acc-btn     46px, 6px radius, full width
 *
 * This is a DEMO session: the accounts are seeded fixtures on the reserved
 * example.com domain and the password is not checked (src/lib/auth.jsx). They
 * are listed on the card on purpose, so nobody mistakes it for a real login.
 */
export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = (e) => {
    e?.preventDefault();
    setErrorMsg('');
    if (!identifier.trim()) return setErrorMsg('Email address is required.');
    if (!password) return setErrorMsg('Password is required.');

    setBusy(true);
    const res = signIn(identifier, password);
    if (!res.ok) {
      setBusy(false);
      return setErrorMsg(res.error);
    }
    toast.success(`Signed in as ${res.user.name}`);
    router.replace('/implementation');
  };

  return (
    <div className="sw-login-page flex-1 flex flex-col bg-sw-bg">
      <div className="sw-login-orb sw-login-orb--one" aria-hidden="true" />
      <div className="sw-login-orb sw-login-orb--two" aria-hidden="true" />

      <div className="sw-login-brand p-6 flex items-center gap-2.5">
        <LogoMark size={34} />
        <div>
          <div className="font-extrabold text-sw-title text-[16px] leading-none tracking-[-0.015em]">
            Super Titians
          </div>
          <div className="text-[10px] font-extrabold tracking-[0.04em] text-sw-blue mt-1">
            Implementation &amp; Support
          </div>
        </div>
      </div>

      <div className="sw-login-stage flex-1 px-5">
        <section className="sw-login-story" aria-label="Implementation and support workspace">
          <div className="sw-login-story__eyebrow">
            <span /> One connected implementation workspace
          </div>
          <h1>Five initiatives. One connected client lifecycle.</h1>
          <p>
            One programme covering the full customer lifecycle — from the first requirements
            call to every implementation milestone and support ticket after go-live.
          </p>
          <div className="sw-login-story__features">
            <div><strong>01</strong><span><b>Requirement Gathering SOP &amp; Standardisation</b>Standardised discovery and SOP selection</span></div>
            <div><strong>02</strong><span><b>Implementation Plan Automation &amp; Meeting Knowledge Repository</b>Readiness, tasks and institutional memory</span></div>
            <div><strong>03</strong><span><b>Competitor Migration Mapper</b>Automated client-to-Superworks data import</span></div>
            <div><strong>04</strong><span><b>Product Knowledge Hub</b>Feature updates, HRMS guidance and training</span></div>
            <div><strong>05</strong><span><b>Bi-Directional Ticket Status Synchronisation</b>One ticket state across both support systems</span></div>
          </div>
          <div className="sw-login-story__signal">
            <span className="sw-login-story__pulse" /> Finalised scope
            <small>Five initiatives · one connected workspace</small>
          </div>
        </section>

        <div className="u_acc-form sw-login-card">
          <div className="u_p-24">
            <div className="flex justify-center">
              <LogoMark size={40} />
            </div>
            <h3 className="u_title mt-4 mb-6">Sign in to your account</h3>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => toast.info('Single sign-on is not wired up in the prototype')}
                aria-label="Sign in with Microsoft"
                className="u_border-radius-8 u_b-light p-2.5 cursor-pointer hover:border-sw-blue transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                  <rect x="0" y="0" width="8" height="8" fill="#f25022" />
                  <rect x="10" y="0" width="8" height="8" fill="#7fba00" />
                  <rect x="0" y="10" width="8" height="8" fill="#00a4ef" />
                  <rect x="10" y="10" width="8" height="8" fill="#ffb900" />
                </svg>
              </button>
            </div>

            <div className="u_or-divider"><p>OR</p></div>

            <form onSubmit={onSubmit} noValidate>
              <div className="u_mb-20">
                <InputField
                  label="Email Address / User Name"
                  required
                  type="email"
                  value={identifier}
                  onChange={(v) => { setIdentifier(v); setErrorMsg(''); }}
                  autoComplete="username"
                />
              </div>
              <div className="u_mb-20">
                <InputField
                  label="Password"
                  required
                  password
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                />
              </div>

              {errorMsg && <p className="u_error-message">{errorMsg}</p>}

              <div className="u_forgotpass">
                <button
                  type="button"
                  className="u_forgotpass__link"
                  onClick={() => toast.info('Password reset is not wired up in the prototype')}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" className="u_acc-btn" disabled={busy}>
                {busy ? 'Signing in…' : 'Login'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-sw-border">
              <div className="text-[12px] font-bold text-sw-font mb-2">
                Demo accounts — click to fill
              </div>
              <div className="flex flex-col gap-1.5">
                {DEMO_USERS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => { setIdentifier(u.email); setPassword(u.password); setErrorMsg(''); }}
                    className="sw-login-demo flex items-center gap-2.5 text-left rounded-[5px] border border-sw-border
                               px-3 py-2 hover:border-sw-blue transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-sw-lightblue text-sw-blue text-[11px]
                                     font-extrabold flex items-center justify-center flex-shrink-0">
                      {u.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-bold text-sw-title truncate">
                        {u.name} · <span className="font-semibold text-sw-font">{u.role}</span>
                      </span>
                      <span className="block text-[12px] text-sw-font truncate">
                        {u.email} · <span className="font-semibold">{u.password}</span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="sw-login-footer text-center text-[13px] text-sw-font py-6">
        Superworks Hackathon 2026 · Super Titians · Implementation &amp; Support
      </p>
    </div>
  );
}
