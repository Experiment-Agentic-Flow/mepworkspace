/**
 * Typed helpers for extracting values from Modus Web Component events.
 *
 * Modus WC events wrap native input events in CustomEvent.detail.
 * The value location varies by component:
 *   - text-input valueChange:  event.detail (string)
 *   - select valueChange:      event.detail (string)
 *   - number-input valueChange: event.detail (number | string)
 *   - date valueChange:        event.detail (string)
 *   - checkbox checkedChange:  event.detail (boolean)
 *   - collapse expandedChange: event.detail (boolean)
 *   - autocomplete valueChange: event.detail (string)
 *
 * Some older usages bind to (inputChange) which wraps the native InputEvent:
 *   event.detail.target.value
 */

/** Extract a string value from a Modus text-input, select, autocomplete, or textarea event. */
export function extractModusValue(event: CustomEvent<string> | Event): string {
  if (event instanceof CustomEvent) {
    const detail = event.detail;
    if (typeof detail === 'string') {
      return detail;
    }
    if (detail != null && typeof detail === 'object') {
      const target = (detail as { target?: { value?: string } }).target;
      if (target?.value != null) {
        return String(target.value);
      }
      if (detail instanceof Event) {
        return '';
      }
    }
    return detail != null ? String(detail) : '';
  }
  const target = event.target as HTMLInputElement | null;
  return target?.value ?? '';
}

/** Extract a numeric value from a Modus number-input event. */
export function extractModusNumberValue(event: CustomEvent<number | string> | Event): number {
  if (event instanceof CustomEvent) {
    return Number(event.detail) || 0;
  }
  const target = event.target as HTMLInputElement | null;
  return Number(target?.value) || 0;
}

/** Extract a boolean value from a Modus checkbox or switch event. */
export function extractModusBooleanValue(event: CustomEvent<boolean> | Event): boolean {
  if (event instanceof CustomEvent) {
    return Boolean(event.detail);
  }
  const target = event.target as HTMLInputElement | null;
  return target?.checked ?? false;
}

/** Extract a date string from a Modus date-input event. */
export function extractModusDateValue(event: CustomEvent<string> | Event): string {
  return extractModusValue(event);
}

/** Extract the expanded state from a Modus collapse expandedChange event. */
export function extractModusExpandedState(event: CustomEvent<boolean | { expanded: boolean }>): boolean {
  const detail = event.detail;
  if (typeof detail === 'boolean') {
    return detail;
  }
  if (detail != null && typeof detail === 'object' && 'expanded' in detail) {
    return detail.expanded;
  }
  return false;
}
