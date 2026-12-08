import { Link as RouterLink } from 'react-router-dom';

/** Uses React Router for internal navigation and native anchors for hash/external URLs. */
export default function Link({ to, children, ...props }) {
  if (typeof to === 'string' && (to.startsWith('#') || /^https?:\/\//i.test(to))) {
    return (
      <a href={to} {...props}>
        {children}
      </a>
    );
  }
  return (
    <RouterLink to={to} {...props}>
      {children}
    </RouterLink>
  );
}
