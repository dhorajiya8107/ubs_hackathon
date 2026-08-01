import { cn } from '@/lib/utils';
import { Card } from './card';

const tones = {
  title: 'text-sw-title',
  blue: 'text-sw-blue',
  red: 'text-sw-red',
  green: 'text-sw-green',
};

/** Count tile — mirrors the dashboard card density. */
export function Stat({ value, label, tone = 'title' }) {
  return (
    <Card className={cn('u_stat-card px-5 py-4', `u_stat-card--${tone}`)}>
      <span className="u_stat-card-glow" aria-hidden />
      <div className="relative">
        <div className={cn('text-[26px] leading-[30px] font-bold', tones[tone])}>{value}</div>
        <div className="text-[12px] leading-[14px] font-semibold text-sw-font mt-1">{label}</div>
      </div>
    </Card>
  );
}

export function Confidence({ value, band }) {
  const tone =
    band === 'auto' ? 'text-sw-green' : band === 'review' ? 'text-sw-orange' : 'text-sw-red';
  return <span className={cn('text-[12px] font-bold', tone)}>{Math.round(value * 100)}%</span>;
}
