import { cn } from '@/lib/utils';

export function EmptyState({ title, description, action, icon = 'spark', className }) {
  return (
    <div className={cn('u_empty-state u_empty-state--creative', className)}>
      <div className="u_empty-visual" aria-hidden>
        <span className="u_empty-orbit u_empty-orbit-one" />
        <span className="u_empty-orbit u_empty-orbit-two" />
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          {icon === 'people' ? (
            <>
              <circle cx="14" cy="13" r="5" stroke="currentColor" strokeWidth="2" />
              <path d="M5 29c.7-6 4-9 9-9s8.3 3 9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="26" cy="15" r="3.5" stroke="currentColor" strokeWidth="1.7" opacity=".65" />
              <path d="M23 22c4.8-.5 7.4 2 8 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity=".65" />
            </>
          ) : icon === 'file' ? (
            <>
              <path d="M9 4h12l7 7v21H9V4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M21 4v8h7M14 19h9M14 24h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M18 4v28M4 18h28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".35" />
              <path d="m18 8 2.4 6.6L27 17l-6.6 2.4L18 26l-2.4-6.6L9 17l6.6-2.4L18 8Z" fill="currentColor" />
            </>
          )}
        </svg>
      </div>
      <h6>{title}</h6>
      <p>{description}</p>
      {action}
    </div>
  );
}
