import type { ReactNode } from 'react';
import { getBadgeTone } from '../../utils/format';

interface BadgeProps {
  children: ReactNode;
  value?: string;
}

export function Badge({ children, value }: BadgeProps) {
  const label = value ?? String(children ?? '');
  const tone = getBadgeTone(label);
  return <span className={`badge ${tone}`}>{children}</span>;
}
