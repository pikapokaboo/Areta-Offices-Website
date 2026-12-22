import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { recaptchaSiteKey } from '../../config';

// Google reCAPTCHA v2 ("I'm not a robot"). EmailJS checks the answer on its own servers
// (template Settings > reCAPTCHA), so bots can't send emails by skipping the website.
// Renders nothing when VITE_RECAPTCHA_SITE_KEY isn't set (e.g. the portfolio demo).

let scriptPromise = null;
function loadScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    window.__onRecaptchaLoad = () => resolve(window.grecaptcha);
    const s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js?onload=__onRecaptchaLoad&render=explicit';
    s.async = true;
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load the "I\'m not a robot" check. Please check your connection and reload the page.'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export const captchaEnabled = Boolean(recaptchaSiteKey);

/** onChange(token | null). The parent can call ref.current.reset() after each send (tokens work once). */
const Captcha = forwardRef(function Captcha({ onChange }, ref) {
  const box = useRef(null);
  const widget = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useImperativeHandle(ref, () => ({
    reset() {
      if (widget.current !== null) window.grecaptcha?.reset(widget.current);
      onChangeRef.current?.(null);
    },
  }));

  useEffect(() => {
    if (!captchaEnabled) return;
    let cancelled = false;
    loadScript()
      .then((g) => {
        if (cancelled || !box.current || widget.current !== null) return;
        widget.current = g.render(box.current, {
          sitekey: recaptchaSiteKey,
          callback: (token) => onChangeRef.current?.(token),
          'expired-callback': () => onChangeRef.current?.(null),
          'error-callback': () => onChangeRef.current?.(null),
        });
      })
      .catch((e) => console.warn('[captcha]', e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!captchaEnabled) return null;
  return <div ref={box} className="captcha" />;
});

export default Captcha;
