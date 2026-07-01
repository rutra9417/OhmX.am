import { SITE_VERSION } from '../config/siteVersion';

export function OhmxLogo({ className = 'inline-flex' }: { className?: string }) {
  return (
    <div className={`${className} flex-col leading-none`} aria-label="OhmX.am logo">
      <div className="text-2xl font-black tracking-tight text-white sm:text-3xl">
        Ohm<span className="text-primary">X</span><span className="text-slate-300">.am</span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <div className="text-[10px] font-medium uppercase tracking-[0.28em] text-slate-400 sm:text-xs">Engineering Equipment</div>
        <div className="text-[10px] font-medium text-slate-400 opacity-70 sm:text-xs">{SITE_VERSION}</div>
      </div>
    </div>
  );
}
