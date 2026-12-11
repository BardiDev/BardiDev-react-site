import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';
import { useLanguage } from '../i18n.jsx';
import { ContactDialogContext } from './ContactLink.jsx';
import ContactSheet from './ContactSheet.jsx';

const focusables = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]';

export default function ContactDialogProvider({ children }) {
  const { enhanced } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const dialog = useRef(null);
  const opener = useRef(null);
  const pointerOnBackdrop = useRef(false);
  const heading = useId();
  const [used, setUsed] = useState(false);
  const [openedOn, setOpenedOn] = useState(null);
  const direct = enhanced && location.pathname.replace(/\/?$/, '/') === pageRoutes.contact;
  const open = direct || (enhanced && openedOn === location.key);

  const show = useCallback(trigger => {
    opener.current = trigger;
    setUsed(true);
    setOpenedOn(location.key);
    return true;
  }, [location.key]);

  const close = useCallback(() => {
    setOpenedOn(null);
    if (direct) navigate(pageRoutes.home, {replace:true});
  }, [direct, navigate]);

  useEffect(() => {
    if (!open) return;
    setUsed(true);
    const node = dialog.current;
    const native = typeof node.showModal === 'function';
    const trigger = opener.current?.isConnected ? opener.current : document.querySelector('.contact-nav-action');
    let restoreBackground;
    if (native) node.showModal();
    else {
      node.setAttribute('open', '');
      node.dataset.legacy = 'true';
      node.parentElement.dataset.legacy = 'true';
      const neighbors = [...node.parentElement.parentElement.children].filter(el => el !== node.parentElement);
      const hidden = neighbors.map(el => el.getAttribute('aria-hidden'));
      neighbors.forEach(el => el.setAttribute('aria-hidden', 'true'));
      restoreBackground = () => neighbors.forEach((el, i) => {
        if (hidden[i] === null) el.removeAttribute('aria-hidden');
        else el.setAttribute('aria-hidden', hidden[i]);
      });
    }
    node.querySelector('.contact-dialog-close').focus({preventScroll:true});
    document.documentElement.classList.add('contact-dialog-open');
    return () => {
      if (native && node.open) node.close();
      else node.removeAttribute('open');
      restoreBackground?.();
      document.documentElement.classList.remove('contact-dialog-open');
      if (trigger?.isConnected) trigger.focus({preventScroll:true});
      opener.current = null;
    };
  }, [open]);

  function handleKeys(event) {
    if (!dialog.current?.dataset.legacy) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const items = [...dialog.current.querySelectorAll(focusables)]
      .filter(el => el.tabIndex >= 0 && !el.closest('[aria-hidden="true"]') && el.getClientRects().length);
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && event.target === first) {event.preventDefault(); last?.focus();}
    if (!event.shiftKey && event.target === last) {event.preventDefault(); first?.focus();}
  }

  return <ContactDialogContext.Provider value={enhanced ? show : null}>
    {children}
    {(used || open) && <div className="contact-dialog-layer" data-open={open} onClick={event => {
      if (event.target === event.currentTarget) close();
    }}>
      <dialog ref={dialog} className="contact-dialog" aria-modal="true" aria-labelledby={heading}
        onKeyDown={handleKeys} onCancel={event => {event.preventDefault(); close();}}
        onPointerDown={event => {pointerOnBackdrop.current = event.target === dialog.current;}}
        onClick={event => {
          if (pointerOnBackdrop.current && event.target === dialog.current) close();
          pointerOnBackdrop.current = false;
        }}>
        <ContactSheet headingId={heading} onClose={close} visible={open} />
      </dialog>
    </div>}
  </ContactDialogContext.Provider>;
}
