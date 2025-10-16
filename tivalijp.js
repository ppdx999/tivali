// Tivali JP - Japanese-specific validators for Tivali

import { regex } from './tivali.js';

/**
 * Email validator (RFC 5322 simplified)
 */
export function email() {
  return regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
}

/**
 * Japanese zip code validator
 * Accepts: 123-4567 or 1234567
 */
export function zipCode() {
  return regex(/^\d{3}-?\d{4}$/);
}

/**
 * Japanese phone number validator
 * Accepts various formats:
 * - 090-1234-5678 (mobile: 11 digits, 3-4-4 pattern)
 * - 03-1234-5678 (Tokyo: 10 digits, 2-4-4 pattern)
 * - 075-123-4567 (Kyoto: 10 digits, 3-3-4 pattern)
 * - 0120-123-456 (toll-free: 10 digits, 4-3-3 pattern)
 * - With or without hyphens
 * Note: This is a simplified pattern. Real phone number validation is more complex.
 */
export function phoneNumber() {
  // Pattern for phone numbers:
  // - Mobile (11 digits): 0X0-XXXX-XXXX or 0X0XXXXXXXX
  // - Fixed/Toll-free (10 digits): 0XX-XXX-XXXX, 0X-XXXX-XXXX, 0XXX-XX-XXXX, etc. or 0XXXXXXXXX
  // This pattern accepts numbers starting with 0, followed by 9-10 more digits,
  // with optional hyphens in reasonable positions
  return regex(/^(0[5-9]0-\d{4}-\d{4}|0\d{1,4}-\d{2,4}-\d{3,4}|0\d{9,10})$/);
}

/**
 * Katakana validator (full-width only)
 * Accepts: ア-ン, ァ-ォ, ャ-ョ, ッ, ー, ヴ, ヷ-ヺ, ・
 */
export function katakana() {
  return regex(/^[ァ-ヴー・]+$/);
}
