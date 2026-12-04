export default function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h2>
        {description && <p className="muted mt-2 max-w-2xl">{description}</p>}
      </div>
      {action}
    </div>
  );
}
