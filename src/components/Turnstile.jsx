// src/components/Turnstile.jsx
//
// Cloudflare Turnstile captcha ("Verify you are human" box).
//   <Turnstile siteKey="..." onToken={setToken} resetKey={n} theme="dark" />
// onToken gets the token when the check passes, and '' when it expires or fails.
// Change resetKey (e.g. a counter) to show a fresh check, for example after sending.

import { useEffect, useRef } from 'react';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise = null;

// Load Cloudflare's script once for the whole site
const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('Could not load the security check'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
};

const Turnstile = ({ siteKey, onToken, resetKey = 0, theme = 'auto' }) => {
  const boxRef = useRef(null);
  const widgetRef = useRef(null);
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let cancelled = false;
    if (!siteKey) return undefined;

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !boxRef.current) return;
        widgetRef.current = turnstile.render(boxRef.current, {
          sitekey: siteKey,
          theme,
          callback: (token) => onTokenRef.current?.(token),
          'expired-callback': () => onTokenRef.current?.(''),
          'error-callback': () => onTokenRef.current?.(''),
        });
      })
      .catch(() => onTokenRef.current?.(''));

    return () => {
      cancelled = true;
      if (widgetRef.current != null && window.turnstile) {
        window.turnstile.remove(widgetRef.current);
        widgetRef.current = null;
      }
    };
  }, [siteKey, theme]);

  // fresh check when resetKey changes (skip the first render)
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (widgetRef.current != null && window.turnstile) {
      window.turnstile.reset(widgetRef.current);
      onTokenRef.current?.('');
    }
  }, [resetKey]);

  return <div ref={boxRef} className="cf-turnstile-box" />;
};

export default Turnstile;
