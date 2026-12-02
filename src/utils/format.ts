import type { BadgeTone } from '../types/crm';

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function getAvatarTintClass(index: number): string {
  return `tint${Math.abs(index) % 4}`;
}

export function getBadgeTone(status: string): BadgeTone {
  const normalized = status.trim();
  if (
    normalized === 'Completed' ||
    normalized === 'Verified' ||
    normalized === 'Approved' ||
    normalized === 'Active' ||
    normalized === 'Paid' ||
    normalized === 'Y'
  ) {
    return 'green';
  }
  if (normalized.includes('Review') || normalized === 'Info' || normalized === 'Editing') {
    return 'blue';
  }
  if (
    normalized.includes('Pending') ||
    normalized === 'Incompleted' ||
    normalized === 'Warning' ||
    normalized === 'Replacement requested'
  ) {
    return 'amber';
  }
  return 'gray';
}
