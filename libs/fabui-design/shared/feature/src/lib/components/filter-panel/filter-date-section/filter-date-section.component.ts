import { Component, inject, input, output, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModusWcBadgeComponent, ModusWcDateComponent, ModusWcButtonComponent, ModusWcCollapseComponent, ModusWcInputLabelComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui-design/shared/util';

/**
 * Reusable filter date section component
 * Displays a collapsible section with "From" and "To" date inputs for filtering
 * 
 * Features:
 * - Locale-aware date format (US: mm/dd/yyyy, others: dd/mm/yyyy)
 * - Validation: "From" date cannot be after "To" date
 * - "To" date minimum is automatically set to "From" date
 * - Visual indicator (●) when filter is active
 */
@Component({
  selector: 'fabui-filter-date-section',
  standalone: true,
  imports: [CommonModule, FormsModule, ModusWcBadgeComponent, ModusWcDateComponent, ModusWcButtonComponent, ModusWcCollapseComponent, ModusWcInputLabelComponent],
  providers: [ModusWcDateFormatPipe],
  templateUrl: './filter-date-section.component.html',
  styleUrls: ['./filter-date-section.component.scss']
})
export class FilterDateSectionComponent {
  // Inputs
  readonly title = input<string>('Date');
  readonly dateFrom = input<string | null>(null);
  readonly dateTo = input<string | null>(null);
  readonly dateFormat = input<string | undefined>(undefined);
  readonly dateFromLabel = input<string>('From');
  readonly dateToLabel = input<string>('To');
  readonly expanded = input<boolean>(false);
  
  // Outputs
  readonly dateChanged = output<{ dateFrom: string | null; dateTo: string | null }>();
  readonly clearDate = output<void>();
  readonly validationChanged = output<{ isValid: boolean; error: string | null }>();
  
  // Internal state for tracking user edits
  readonly pendingDateFrom = signal<string | null | undefined>(undefined);
  readonly pendingDateTo = signal<string | null | undefined>(undefined);
  
  // Internal expanded state - allows us to explicitly control expanded state
  readonly isExpanded = signal<boolean | null>(null);
  
  // Track if we've cleared (to show empty instead of input values)
  readonly hasCleared = signal<boolean>(false);
  
  // Track previous input values to detect parent changes
  private prevDateFrom: string | null = null;
  private prevDateTo: string | null = null;
  
  private readonly datePipe = inject(ModusWcDateFormatPipe);
  
  constructor() {
    // Effect to sync internal state when parent values change
    effect(() => {
      const newFrom = this.dateFrom();
      const newTo = this.dateTo();
      
      // If parent values changed, reset internal state to sync
      if (newFrom !== this.prevDateFrom || newTo !== this.prevDateTo) {
        this.prevDateFrom = newFrom;
        this.prevDateTo = newTo;
        
        // Reset internal pending values to match parent
        this.pendingDateFrom.set(undefined);
        this.pendingDateTo.set(undefined);
        this.hasCleared.set(false);
      }
    });
    
    // Effect to emit validation changes
    effect(() => {
      const isInvalid = this.isInvalid();
      const error = this.validationError();
      this.validationChanged.emit({ isValid: !isInvalid, error });
    });
  }
  
  // Computed: Detect date format based on locale (US = mm/dd/yyyy, others = dd/mm/yyyy)
  readonly detectedDateFormat = computed(() => {
    const format = this.dateFormat();
    if (format) return format;
    
    // Auto-detect based on browser locale
    const isUSLocale = typeof navigator !== 'undefined' && 
      navigator.language?.toLowerCase().startsWith('en-us');
    return isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy';
  });
  
  // Computed: Current "from" date value (use pending if user has typed, else input)
  readonly currentDateFrom = computed(() => {
    if (this.hasCleared()) return null;
    const pending = this.pendingDateFrom();
    return pending !== undefined ? pending : this.dateFrom();
  });
  
  // Computed: Current "to" date value (use pending if user has typed, else input)
  readonly currentDateTo = computed(() => {
    if (this.hasCleared()) return null;
    const pending = this.pendingDateTo();
    return pending !== undefined ? pending : this.dateTo();
  });
  
  /**
   * Display value for the "From" date input.
   * Converts ISO input values to picker format; passes through
   * picker-format pending values (from user edits) as-is.
   */
  readonly displayDateFrom = computed(() => {
    const raw = this.currentDateFrom();
    return this.toPickerFormat(raw);
  });
  
  readonly displayDateTo = computed(() => {
    const raw = this.currentDateTo();
    return this.toPickerFormat(raw);
  });
  
  // Computed: has active filter (for visual indicator)
  readonly hasActiveFilter = computed(() => {
    if (this.hasCleared()) return false;
    return this.currentDateFrom() !== null || this.currentDateTo() !== null;
  });
  
  // Computed: can clear (for button enabled state)
  readonly canClear = computed(() => {
    // Has applied values from parent
    const hasAppliedValues = this.dateFrom() !== null || this.dateTo() !== null;
    
    // Has pending typed values
    const hasPendingValues = this.pendingDateFrom() !== undefined || 
                             this.pendingDateTo() !== undefined;
    
    return !this.hasCleared() && (hasAppliedValues || hasPendingValues);
  });
  
  // Computed: validation - check if from date > to date
  readonly isInvalid = computed(() => {
    if (this.hasCleared()) return false;
    
    const fromIso = this.toIso(this.currentDateFrom());
    const toIso = this.toIso(this.currentDateTo());
    
    if (!fromIso || !toIso) return false;
    
    return new Date(fromIso) > new Date(toIso);
  });
  
  // Computed: validation error message
  readonly validationError = computed(() => {
    if (!this.isInvalid()) return null;
    return '"From" date cannot be after "To" date';
  });
  
  // Computed: actual expanded state
  readonly actualExpanded = computed(() => {
    const explicit = this.isExpanded();
    if (explicit !== null) return explicit;
    return this.expanded() || this.hasActiveFilter();
  });
  
  // Computed: Minimum date for "To" input (should be >= "From" date)
  readonly minDateTo = computed(() => {
    const from = this.currentDateFrom();
    return from ? this.toPickerFormat(from) : undefined;
  });
  
  // Computed: Display hint showing current date range
  readonly dateHint = computed(() => {
    const fromIso = this.toIso(this.currentDateFrom());
    const toIso = this.toIso(this.currentDateTo());
    
    if (!fromIso && !toIso) {
      return 'No filter applied';
    }
    
    const formatDate = (iso: string | null): string => {
      if (!iso) return '—';
      try {
        return new Date(iso).toLocaleDateString();
      } catch {
        return iso;
      }
    };
    
    return `${formatDate(fromIso)} - ${formatDate(toIso)}`;
  });
  
  // Event handlers — used by both (inputChange) and (inputBlur).
  // inputChange fires on every keystroke but the host value isn't synced yet
  // (returns null for typing), so we skip those. Calendar picks DO sync.
  // inputBlur fires after syncValueFromInput(), so the host value is reliable.
  onDateFromChange(event: any): void {
    const value = this.extractDateValue(event);
    const isBlur = event?.type === 'inputBlur' || event?.detail instanceof FocusEvent;
    if (value === null && !isBlur) return;
    this.pendingDateFrom.set(value);
    this.hasCleared.set(false);
    this.emitDateChange();
  }
  
  onDateToChange(event: any): void {
    const value = this.extractDateValue(event);
    const isBlur = event?.type === 'inputBlur' || event?.detail instanceof FocusEvent;
    if (value === null && !isBlur) return;
    this.pendingDateTo.set(value);
    this.hasCleared.set(false);
    this.emitDateChange();
  }
  
  /**
   * Extract the current date string from a modus-wc-date event.
   *
   * modus-wc-date has a timing quirk: during the `inputChange` event (per-keystroke),
   * the host element's `value` property hasn't been synced yet. Calendar picks and
   * `inputBlur` events DO sync first.
   *
   * Extraction order:
   *  1. host element's `value` property  (reliable on blur / calendar pick)
   *  2. event.detail.target.value         (inner input, via InputEvent)
   *  3. event.detail (if string)          (fallback)
   */
  private extractDateValue(event: any): string | null {
    const candidates = [
      event?.target?.value,
      event?.detail?.target?.value,
      event?.detail?.value,
      typeof event?.detail === 'string' ? event.detail : null,
    ];
    for (const v of candidates) {
      if (typeof v === 'string' && v.trim()) {
        return v;
      }
    }
    return null;
  }
  
  /**
   * Convert a picker-format string to ISO, or pass through if already ISO.
   * Returns null when the value can't be converted.
   */
  private toIso(value: string | null): string | null {
    if (!value) return null;
    if (this.datePipe.isISOString(value)) return value;
    const iso = this.datePipe.pickerToIso(value, this.detectedDateFormat());
    return iso || null;
  }
  
  /**
   * Convert an ISO or picker-format value to the picker display string.
   * Returns '' when the value is empty.
   */
  private toPickerFormat(value: string | null): string {
    if (!value) return '';
    if (this.datePipe.isISOString(value)) {
      return this.datePipe.isoToPicker(value, this.detectedDateFormat());
    }
    return value;
  }
  
  private emitDateChange(): void {
    this.dateChanged.emit({
      dateFrom: this.toIso(this.currentDateFrom()),
      dateTo: this.toIso(this.currentDateTo())
    });
  }
  
  onClearDate(): void {
    // Clear internal state
    this.pendingDateFrom.set(null);
    this.pendingDateTo.set(null);
    // Mark as cleared so computed values show empty
    this.hasCleared.set(true);
    // Keep section expanded - just clear the values, don't collapse
    this.clearDate.emit();
  }
  
  onExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    const expanded = event.detail?.expanded ?? false;
    this.isExpanded.set(expanded);
  }
}
