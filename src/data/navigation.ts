import type { IconName, NavGroupConfig, NavGroupId, PageId, WorkspacePageId } from '../types/crm';

export const NAV_GROUPS: NavGroupConfig[] = [
  { id: 'Home', icon: 'home', items: ['Dashboard'] },
  {
    id: 'Admissions',
    icon: 'users',
    items: ['Registration Details', 'Payments', 'Documents', 'Details Update'],
  },
  {
    id: 'Configuration',
    icon: 'sliders',
    items: ['Programs', 'Plans', 'Terms', 'Campuses'],
  },
  {
    id: 'Administration',
    icon: 'shield',
    items: ['Users & Access', 'System Administration', 'Logs & Utilities'],
  },
];

export const PAGE_ICONS: Record<PageId, IconName> = {
  Dashboard: 'home',
  'Registration Details': 'users',
  'Application Details': 'file',
  Payments: 'creditCard',
  Documents: 'folder',
  'Details Update': 'edit',
  Programs: 'book',
  Plans: 'layers',
  Terms: 'calendar',
  Campuses: 'mapPin',
  'Users & Access': 'shield',
  'System Administration': 'settings',
  'Logs & Utilities': 'activity',
};

export const CONFIG_PAGES: ReadonlySet<PageId> = new Set<PageId>([
  'Programs',
  'Plans',
  'Terms',
  'Campuses',
]);

export const WORKSPACE_PAGES: ReadonlySet<PageId> = new Set<WorkspacePageId>([
  'Documents',
  'Details Update',
  'Users & Access',
  'Logs & Utilities',
]);

export function getNavGroupForPage(page: PageId): NavGroupId {
  if (page === 'Application Details') {
    return 'Admissions';
  }
  const match = NAV_GROUPS.find((group) => group.items.includes(page));
  return match?.id ?? 'Admissions';
}

export function isGroupActive(group: NavGroupConfig, page: PageId): boolean {
  if (group.items.includes(page)) return true;
  return group.id === 'Admissions' && page === 'Application Details';
}
