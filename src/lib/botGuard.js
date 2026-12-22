// Cheap, invisible bot traps for public forms (used alongside the captcha):
//   - a hidden "website" field people never see, but form-filling bots fill in
//   - a minimum time between opening the form and sending it
// When either trips, the form pretends it worked but sends nothing.
import { useRef } from 'react';

const MIN_MS = 3000;

export function useBotGuard() {
  const openedAt = useRef(Date.now());
  const trap = useRef(null);
  return {
    trapField: {
      ref: trap,
      name: 'website',
      type: 'text',
      tabIndex: -1,
      autoComplete: 'off',
      'aria-hidden': true,
      className: 'hp-field',
      defaultValue: '',
    },
    looksLikeBot: () => Boolean(trap.current?.value) || Date.now() - openedAt.current < MIN_MS,
  };
}
