import { ArrowLeft, Compass } from 'lucide-react';
import Link from '../components/ui/Link';

export default function NotFoundPage() {
  return (
    <div className="shell flex min-h-[65vh] items-center justify-center py-16">
      <div className="panel max-w-md p-8 text-center">
        <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-xl bg-[#18383c] text-[#75edd6]">
          <Compass size={24} />
        </span>
        <p className="eyebrow mb-2">404 · PAGE NOT FOUND</p>
        <h1 className="text-2xl font-extrabold text-white">This route does not exist</h1>
        <p className="muted mt-3">
          The page you requested may have moved or the URL may be incomplete.
        </p>
        <Link to="/" className="btn-primary mt-6 w-full">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
    </div>
  );
}
