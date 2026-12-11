import { createContext, useContext } from 'react';
import { Link } from 'react-router-dom';
import { pageRoutes } from '../../shared/routes.js';

export const ContactDialogContext = createContext(null);

// A real, base-aware URL keeps bookmarks, new tabs and the static site working.
export default function ContactLink({ children, onClick, to = pageRoutes.contact, ...props }) {
  const openDialog = useContext(ContactDialogContext);
  return <Link {...props} to={to} aria-haspopup={openDialog ? 'dialog' : undefined} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey || (props.target && props.target !== '_self')) return;
    if (openDialog?.(event.currentTarget)) event.preventDefault();
  }}>{children}</Link>;
}
