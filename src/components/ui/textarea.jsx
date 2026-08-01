'use client';

import { cn } from '@/lib/utils';

export function Textarea({ className, ...props }) {
  return <textarea placeholder=" " className={cn(className)} {...props} />;
}
