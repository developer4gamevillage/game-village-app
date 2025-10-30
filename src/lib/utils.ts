/**
 * Utility functions for the application
 */

/**
 * Converts decimal hours to hr:mm format
 * @param decimalHours - Hours in decimal format (e.g., 2.5)
 * @returns Formatted string in hr:mm format (e.g., "2:30")
 */
export function formatHoursToHHMM(decimalHours: number): string {
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  
  // Handle edge case where rounding pushes minutes to 60
  if (minutes === 60) {
    return `${hours + 1}:00`;
  }
  
  return `${hours}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Alias for formatHoursToHHMM
 */
export const formatHoursToHrMm = formatHoursToHHMM;

/**
 * Converts minutes to hr:mm format
 * @param totalMinutes - Total minutes
 * @returns Formatted string in hr:mm format (e.g., "2:30")
 */
export function formatMinutesToHHMM(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  return `${hours}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Ensures a value is a whole number (no decimals)
 * @param value - Input value (string or number)
 * @returns Whole number as string
 */
export function ensureWholeNumber(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  return Math.floor(num).toString();
}

/**
 * Parses amount input to whole number
 * @param value - Input string
 * @returns Whole number
 */
export function parseWholeAmount(value: string): number {
  const num = parseFloat(value);
  if (isNaN(num)) return 0;
  return Math.floor(num);
}
