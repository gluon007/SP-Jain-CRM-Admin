import { describe, expect, it, vi } from 'vitest';
import { buildCsvContent, downloadCsv } from '../csv';
import { isDateInRange, parseFlexibleDate } from '../date';
import { getAvatarTintClass, getBadgeTone, getInitials } from '../format';

describe('csv utilities', () => {
  it('escapes commas, quotes, and newlines according to RFC 4180', () => {
    const csv = buildCsvContent(
      ['ID', 'Name', 'Notes'],
      [
        ['SPJ-1', 'Aarav, Mehta', 'Line 1\nLine 2'],
        ['SPJ-2', 'Ananya "Ann" Sharma', 'Plain note'],
      ],
    );

    expect(csv).toBe(
      [
        'ID,Name,Notes',
        'SPJ-1,"Aarav, Mehta","Line 1\nLine 2"',
        'SPJ-2,"Ananya ""Ann"" Sharma",Plain note',
      ].join('\n'),
    );
  });

  it('creates and revokes object URL when downloading CSV', () => {
    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    downloadCsv('test.csv', ['A', 'B'], [['1', '2']]);

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});

describe('format utilities', () => {
  it('extracts up to 2 uppercase initials', () => {
    expect(getInitials('Priya Menon')).toBe('PM');
    expect(getInitials('  Aarav   Kumar   Mehta ')).toBe('AK');
    expect(getInitials('')).toBe('?');
  });

  it('cycles avatar tint classes across 4 variants', () => {
    expect(getAvatarTintClass(0)).toBe('tint0');
    expect(getAvatarTintClass(3)).toBe('tint3');
    expect(getAvatarTintClass(4)).toBe('tint0');
  });

  it('maps statuses to consistent badge tones', () => {
    expect(getBadgeTone('Approved')).toBe('green');
    expect(getBadgeTone('Completed')).toBe('green');
    expect(getBadgeTone('Y')).toBe('green');
    expect(getBadgeTone('Verified')).toBe('green');
    expect(getBadgeTone('Paid')).toBe('green');
    expect(getBadgeTone('Active')).toBe('green');
    expect(getBadgeTone('Under Review')).toBe('blue');
    expect(getBadgeTone('Info')).toBe('blue');
    expect(getBadgeTone('Pending Documents')).toBe('amber');
    expect(getBadgeTone('Incompleted')).toBe('amber');
    expect(getBadgeTone('Replacement requested')).toBe('amber');
    expect(getBadgeTone('Rejected')).toBe('gray');
    expect(getBadgeTone('Failed')).toBe('gray');
  });
});

describe('date utilities', () => {
  it('parses mm/dd/yyyy with timestamps and human-readable dates', () => {
    const d1 = parseFlexibleDate('10/05/2026 12:01:03 PM');
    expect(d1?.getFullYear()).toBe(2026);
    expect(d1?.getMonth()).toBe(9);
    expect(d1?.getDate()).toBe(5);

    const d2 = parseFlexibleDate('18 Jun 2025');
    expect(d2?.getFullYear()).toBe(2025);
    expect(d2?.getMonth()).toBe(5);
    expect(d2?.getDate()).toBe(18);
  });

  it('filters dates inclusively within start and end boundaries', () => {
    expect(isDateInRange('10/04/2026 2:25:19 PM', '10/03/2026', '10/05/2026')).toBe(true);
    expect(isDateInRange('10/01/2026 5:18:36 PM', '10/03/2026', '10/05/2026')).toBe(false);
    expect(isDateInRange('18 Jun 2025', '', '')).toBe(true);
  });
});
