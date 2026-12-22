import { useEffect } from 'react';
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { useSaveStatus } from '../../services/store';
import { IS_FIREBASE } from '../../config';

/**
 * Shows whether website edits have been saved. Edits save automatically, so this
 * replaces a Save button. Also warns before leaving the page mid-save.
 */
export default function SaveStatus() {
  const { state } = useSaveStatus();

  useEffect(() => {
    if (state !== 'saving') return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  if (state === 'saving') {
    return (
      <span className="save-status save-status--saving" role="status">
        <LoaderCircle size={16} className="spin" /> Saving…
      </span>
    );
  }
  if (state === 'failed') {
    return (
      <span className="save-status save-status--failed" role="status">
        <CircleAlert size={16} /> Last change didn’t save
      </span>
    );
  }
  return (
    <span className="save-status save-status--saved" role="status" title="Changes save automatically">
      <CircleCheck size={16} />
      {IS_FIREBASE
        ? state === 'saved' ? 'Saved to the live website' : 'Changes save automatically'
        : 'Demo: saved in this browser only'}
    </span>
  );
}
