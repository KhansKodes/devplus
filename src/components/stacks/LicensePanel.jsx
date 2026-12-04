import { Scale, ShieldCheck, TriangleAlert } from 'lucide-react';
import { checkLicenses } from '../../utils/licenseChecker';

const tones = {
  high: 'border-rose-500/30 bg-rose-500/8 text-rose-300',
  medium: 'border-amber-500/30 bg-amber-500/8 text-amber-200',
  low: 'border-blue-400/30 bg-blue-400/8 text-blue-200',
};
export default function LicensePanel({ repos }) {
  const warnings = checkLicenses(repos);
  return (
    <section className="mt-9">
      <div className="mb-4 flex items-center gap-2">
        <Scale size={18} className="text-[#74e9d3]" />
        <h2 className="text-xl font-extrabold">License compatibility</h2>
      </div>
      {warnings.length ? (
        <div className="space-y-3">
          {warnings.map((warning) => (
            <div
              key={warning.title}
              className={`flex gap-3 rounded-xl border p-4 ${tones[warning.severity]}`}
            >
              <TriangleAlert size={18} className="mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold">{warning.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{warning.detail}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel-soft flex items-start gap-3 p-5">
          <ShieldCheck size={21} className="text-[#78ead4]" />
          <div>
            <p className="text-sm font-semibold text-white">No obvious license-mix warnings</p>
            <p className="mt-1 text-xs text-slate-400">
              Check the actual terms before use or redistribution. This indicator is not legal
              advice.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
