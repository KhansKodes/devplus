/** Native document navigation keeps DevPulse a true multi-page Vite application. */
export default function Link({ to, children, ...props }) {
  return (
    <a href={to} {...props}>
      {children}
    </a>
  );
}
