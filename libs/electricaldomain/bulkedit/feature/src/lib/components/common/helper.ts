import CustomStore from 'devextreme/data/custom_store';
import { firstValueFrom, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { NumberValidation } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import notify from 'devextreme/ui/notify';

/**
 * Wraps DevExtreme's filter hook to support lookup-like columns.
 * Preserves default filter behavior for non-filterRow targets while enabling
 * text search against the resolved display value for filter-row operations.
 *
 * @param displayResolver A function that extracts the display text from row data
 * @return A filter expression function compatible with DevExtreme's calculateFilterExpression hook
 */
export function createLookupFilterExpression(displayResolver: (rowData: any) => string | null | undefined) {
  return function (this: any, filterValue: unknown, selectedFilterOperation: string | null, target: string) {
    if (target !== 'filterRow') {
      return this.defaultCalculateFilterExpression?.(filterValue, selectedFilterOperation, target);
    }

    return calculateLookupTextFilterExpression(filterValue, target, displayResolver);
  };
}

/**
 * Builds a case-insensitive text filter function for lookup-like columns.
 * Enables filter-row search to work on display text instead of raw IDs or composite keys.
 * Returns undefined for non-filterRow targets or empty filter values to maintain default behavior.
 *
 * @param filterValue The user-entered filter text
 * @param target The filter target (e.g., "filterRow", "headerFilter")
 * @param displayResolver A function that extracts the display text from row data
 * @return A predicate function that checks if row display text matches the filter, or undefined if filtering should be skipped
 * @private
 */
function calculateLookupTextFilterExpression(
  filterValue: unknown,
  target: string,
  displayResolver: (rowData: any) => string | null | undefined
): ((rowData: any) => boolean) | undefined {
  if (target !== 'filterRow') {
    return undefined;
  }

  const normalized = (filterValue ?? '').toString().trim().toLowerCase();
  if (!normalized) {
    return undefined;
  }

  return (rowData: any) => {
    const resolved = displayResolver(rowData);
    const text = (resolved ?? '').toString().toLowerCase();
    return text.includes(normalized);
  };
}

//Creates a calculateFilterExpression for numeric columns that also define calculateDisplayValue.
export function createNumericFilterExpression(fieldName: string) {
  return function (this: any, filterValue: any, selectedFilterOperation: string | null, target: string): any {
    if (target !== 'filterRow') {
      return this.defaultCalculateFilterExpression?.(filterValue, selectedFilterOperation, target);
    }
    if (filterValue == null || filterValue === '') return null;
    if (selectedFilterOperation === 'between') {
      const [from, to] = Array.isArray(filterValue) ? filterValue : [filterValue, filterValue];
      return [[fieldName, '>=', from], 'and', [fieldName, '<=', to]];
    }
    return [fieldName, selectedFilterOperation ?? '=', filterValue];
  };
}

// Creates a calculateFilterExpression for computed numeric values (not directly backed by a dataField).
export function createCalculatedNumericFilterExpression(valueResolver: (rowData: any) => number | null) {
  return function (filterValue: any, selectedFilterOperation: string | null): any {
    if (filterValue == null || filterValue === '') return null;

    if (selectedFilterOperation === 'between') {
      const [from, to] = Array.isArray(filterValue) ? filterValue : [filterValue, filterValue];
      return (rowData: any) => {
        const v = valueResolver(rowData);
        return v != null && v >= from && v <= to;
      };
    }

    return (rowData: any) => {
      const v = valueResolver(rowData);
      if (v == null) return false;
      switch (selectedFilterOperation) {
        case '<':
          return v < filterValue;
        case '<=':
          return v <= filterValue;
        case '>':
          return v > filterValue;
        case '>=':
          return v >= filterValue;
        case '<>':
          return v !== filterValue;
        default:
          return v === filterValue;
      }
    };
  };
}

/**
 * Creates a DevExtreme CustomStore for a lookup dropdown with lazy-loaded options.
 * Provides fallback stub items while the API call is in-flight, and resolves
 * from either a cached signal or an async observable source.
 *
 * Generic over the value type (TValue), supporting both string and numeric IDs.
 * This allows reuse across different dropdown types (earth fault, load type, cable type, etc.).
 *
 * Why this pattern?
 * - When the dropdown opens, DevExtreme needs to show the current value immediately (no "Select..." flash).
 * - The full list of options may not be available yet (API call in progress).
 * - This store returns a "stub" item for the current value so the editor can resolve it instantly.
 * - Once the API responds, the store resolves with the full list of options.
 *
 * How it works:
 * - load(): Returns a Promise of the dropdown items.
 *   - If options are already cached, resolves immediately with the full list.
 *   - If not, returns a stub item for the current value, and waits for the API response.
 *   - Uses firstValueFrom to "wait for the first valid result" from the observable.
 *   - .catch(() => stubItem) ensures that if the observable errors, the stub item is returned.
 * - byKey(): Returns a Promise for a single item (by value).
 *   - Used by DevExtreme to resolve the display text for the current value.
 *   - Returns the stub item for the current value.
 *   - Ensures the editor always shows the correct text, even before the full list loads.
 *
 * @template TValue The type of the value (string or number). Defaults to string.
 * @param rowId The row identifier (e.g., cableId or loadId)
 * @param currentValue The current value for the row (type TValue; may be composite like "auto" or "fixed:0.4", or a simple ID)
 * @param currentDisplayText The current display text shown in the dropdown
 * @param getRowOptionsSignal A function returning the row options signal value (cached data)
 * @param rowOptions$ An observable of all row options keyed by row ID (async data)
 * @param extractOpts A function that extracts relevant options from a row's cached data
 * @param mapOptions A function that transforms extracted options into dropdown items (values of type TValue)
 * @return A DevExtreme CustomStore configured for the dropdown
 */
export function createLookupCustomStore<TValue extends string | number = string>(
  rowId: string,
  currentValue: TValue | null,
  currentDisplayText: string,
  getRowOptionsSignal: () => Record<string, any>,
  rowOptions$: Observable<Record<string, any>>,
  extractOpts: (rowOpt: any) => any | undefined,
  mapOptions: (opts: any) => { value: TValue; description: string }[]
): CustomStore {
  return new CustomStore({
    key: 'value',
    loadMode: 'raw',
    load: () => {
      // 1. Try to resolve immediately from cache (full options already loaded)
      const cached = getRowOptionsSignal()[rowId];
      const opts = extractOpts(cached);
      if (opts) {
        // Full list is ready, resolve immediately
        return Promise.resolve(mapOptions(opts));
      }

      // 2. Build a stub item for the current value so the editor can resolve it instantly
      // This prevents the "Select..." flash while waiting for the API
      const stubItem =
        currentValue != null && currentDisplayText ? [{ value: currentValue, description: currentDisplayText }] : [];

      // 3. Wait for the real options to arrive (API response)
      // - firstValueFrom converts an observable stream (which can emit many values over time) into a single Promise (which resolves once).
      //   DevExtreme's CustomStore.load() requires a Promise, so this is the bridge.
      //   Without it, the observable would keep emitting every time the store changes — but we only need the first valid result.
      // - filter: Only passes when options are loaded and not loading
      // - map: Transforms to dropdown format
      // - .catch(() => stubItem): If the observable errors, fallback to stub item
      return firstValueFrom(
        rowOptions$.pipe(
          map((allOpts) => allOpts[rowId]),
          filter((rowOpt) => !!extractOpts(rowOpt) && !rowOpt?.loading),
          map((rowOpt) => mapOptions(extractOpts(rowOpt)!))
        )
      ).catch(() => stubItem);
    },
    // byKey: Used by DevExtreme to resolve the display text for the current value
    // Ensures the editor always shows the correct text, even before the full list loads
    byKey: (key: TValue) => {
      // 1. Return the stub item for the current value
      if (key === currentValue && currentDisplayText) {
        return Promise.resolve({ value: currentValue, description: currentDisplayText });
      }
      // 2. If not found, return null (DevExtreme will show nothing)
      return Promise.resolve(null);
    },
  });
}

/**
 * Maps an array of SelectionOption-like items into DevExtreme lookup items.
 * Transforms the API's 'available' flag into DevExtreme's 'disabled' flag.
 *
 * @param availableOptions The array of options from the API response
 * @param displayField The property name to use for the display text
 * @return Array of dropdown items with value, description, and disabled status
 */
export function mapSelectionOptions<TValue>(
  availableOptions: Array<{ value: TValue; available: boolean; [key: string]: any }>,
  displayField: string
): { value: TValue; description: string; disabled: boolean }[] {
  return availableOptions.map((opt) => ({
    value: opt.value,
    description: opt[displayField] ?? '',
    disabled: !opt.available,
  }));
}

/**
 * Validates the value as a number.
 * Returns true if the value is valid, false otherwise.
 * If validation fails, the rule.message is set to a user-friendly error message indicating the expected range.
 *
 * @param value The value to validate (may be any type; checked for null/undefined/empty/NaN)
 * @param validation The number validation rules (min, max, inclusive flags, integer requirement). If null/undefined, validation is skipped.
 * @param propertyName The display name of the property, used in error messages
 * @param rule A mutable object whose `message` property is set to the validation error when validation fails
 * @param translocoService The Transloco service used to translate validation error messages
 * @return True if the value passes all validation checks, false otherwise
 */
export function validateNumber(
  value: any,
  validation: NumberValidation | null | undefined,
  propertyName: string,
  rule: { message: string },
  translocoService: TranslocoService
): boolean {
  if (!validation) return true;

  if (value === undefined || value === null || value === '') {
    rule.message = translocoService.translate('bulkedit.common.validation.required', { propertyName });
    return false;
  }

  if (isNaN(value)) {
    rule.message = translocoService.translate('bulkedit.common.validation.mustBeNumber', { propertyName });
    return false;
  }

  const numericValue = Number(value);

  if (validation.mustBeInteger && !Number.isInteger(numericValue)) {
    rule.message = translocoService.translate('bulkedit.common.validation.mustBeInteger', { propertyName });
    return false;
  }

  const { minValue, maxValue, minValueInclusive, maxValueInclusive } = validation;

  if (minValue != null && maxValue != null) {
    const minOp = minValueInclusive ? '≤' : '<';
    const maxOp = maxValueInclusive ? '≤' : '<';
    const minOk = minValueInclusive ? numericValue >= minValue : numericValue > minValue;
    const maxOk = maxValueInclusive ? numericValue <= maxValue : numericValue < maxValue;
    if (!minOk || !maxOk) {
      rule.message = `${minValue} ${minOp} ${propertyName} ${maxOp} ${maxValue}`;
      return false;
    }
    return true;
  }

  if (minValue != null) {
    const minOk = minValueInclusive ? numericValue >= minValue : numericValue > minValue;
    if (!minOk) {
      rule.message = `${propertyName} ${minValueInclusive ? '≥' : '>'} ${minValue}.`;
      return false;
    }
  }

  if (maxValue != null) {
    const maxOk = maxValueInclusive ? numericValue <= maxValue : numericValue < maxValue;
    if (!maxOk) {
      rule.message = `${propertyName} ${maxValueInclusive ? '≤' : '<'} ${maxValue}.`;
      return false;
    }
  }

  return true;
}

export function showToast(message: string): void {
  notify({
    message: message,
    type: 'error',
    displayTime: 4000,
    wrapperAttr: { id: 'toastValidationErrorWhenApplying' },
    width: 'auto',
    position: { at: 'top right', my: 'top right', offset: '-10 10' },
  });
}
