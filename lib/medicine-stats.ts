import type { MedicineLogStatistics } from '@/types/medicine';

/**
 * Format adherence summary aligned with medicine screen cards.
 * Examples: "3/5 diminum", "Belum ada jadwal"
 */
export function summarizeMedicineStats(stats?: MedicineLogStatistics): string {
  if (!stats) {
    return 'Menunggu data';
  }

  if (stats.total_scheduled === 0) {
    return 'Belum ada jadwal';
  }

  return `${stats.total_taken}/${stats.total_scheduled} diminum`;
}

/**
 * Format adherence rate as percentage, rounding to whole number.
 * Returns placeholder (`--%`) when stats are missing or invalid.
 */
export function formatMedicineAdherenceRate(
  stats?: MedicineLogStatistics,
  placeholder = '--%'
): string {
  if (!stats) {
    return placeholder;
  }

  const value = Math.round(stats.adherence_rate ?? 0);
  if (!Number.isFinite(value)) {
    return placeholder;
  }

  return `${value}%`;
}
