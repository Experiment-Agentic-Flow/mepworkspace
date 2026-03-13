import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import {
  ModusWcButtonComponent,
  ModusWcCollapseComponent,
  ModusWcDateComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui/shared/ui-components';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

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
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcDateComponent,
    ModusWcButtonComponent,
    ModusWcCollapseComponent,
    ModusWcInputLabelComponent,
    ModusWcDateFormatPipe,
  ],
  providers: [
    ModusWcDateFormatPipe,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],

  templateUrl: './filter-date-section.component.html',
  styleUrls: ['./filter-date-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterDateSectionComponent {
  private readonly translocoService = inject(TranslocoService);

  // Inputs
  readonly title = input<string>('Date');
  readonly dateFrom = input<string | null>(null);
  readonly dateTo = input<string | null>(null);
  readonly dateFormat = input<string | null>(null);
  readonly dateFromLabel = input<string>('');
  readonly dateToLabel = input<string>('');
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

  // Track previous input values to detect parent changes
  private prevDateFrom: string | null = null;
  private prevDateTo: string | null = null;

  private readonly modusWcDateFormatPipe = inject(ModusWcDateFormatPipe);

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
    // Auto-detect based on browser locale
    const isUSLocale = typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en-us');
    return isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy';
  });

  readonly effectiveDateFormat = computed(() => this.dateFormat() || this.detectedDateFormat());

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

  // Computed: has cleared state (both pending values explicitly cleared)
  readonly hasCleared = computed(() =>
    this.pendingDateFrom() === null && this.pendingDateTo() === null
  );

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
    const hasPendingValues = this.pendingDateFrom() !== undefined || this.pendingDateTo() !== undefined;

    return !this.hasCleared() && (hasAppliedValues || hasPendingValues);
  });

  // Computed: validation - check if from date > to date
  readonly isInvalid = computed(() => {
    if (this.hasCleared()) return false;

    const from = this.currentDateFrom();
    const to = this.currentDateTo();

    // Only validate if both dates have values
    if (!from || !to) {
      return false;
    }

    // Compare dates
    const fromDate = new Date(from);
    const toDate = new Date(to);

    return fromDate > toDate;
  });

  // Computed: validation error message
  readonly validationError = computed(() => {
    if (!this.isInvalid()) return null;
    return this.translocoService.translate('sharedComponents.uiWarnings.fromDateAfterTo');
  });

  // Computed: actual expanded state
  readonly actualExpanded = computed(() => {
    const explicit = this.isExpanded();
    if (explicit !== null) return explicit;
    return this.expanded() || this.hasActiveFilter();
  });

  // Computed: Minimum date for "To" input (should be >= "From" date)
  readonly minDateTo = computed(() => {
    return this.currentDateFrom() ?? undefined;
  });

  // Event handlers
  onDateFromChange(event: any): void {
    const value = this.extractDateValue(event);
    const dateISO = this.modusWcDateFormatPipe.transform(value, this.effectiveDateFormat(), 'iso8601');
    this.pendingDateFrom.set(dateISO);
    this.emitDateChange();
  }

  onDateToChange(event: any): void {
    const value = this.extractDateValue(event);
    const dateISO = this.modusWcDateFormatPipe.transform(value, this.effectiveDateFormat(), 'iso8601');
    this.pendingDateTo.set(dateISO);
    this.emitDateChange();
  }

  /**
   * Extract date value from modus-wc-date event
   */
  private extractDateValue(event: {
    target?: { value?: string | null } | null;
    detail?: { target?: { value?: string | null } | null; value?: string | null } | null;
  }): string | null {
    // modus-wc-date inputChange event: value is on the target input element
    const value = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail?.value ?? null;
    if (!value || value === '') {
      return null;
    }
    return value;
  }

  private emitDateChange(): void {
    this.dateChanged.emit({
      dateFrom: this.currentDateFrom(),
      dateTo: this.currentDateTo(),
    });
  }

  onClearDate(): void {
    // Clear internal state
    this.pendingDateFrom.set(null);
    this.pendingDateTo.set(null);
    // Keep section expanded - just clear the values, don't collapse
    this.clearDate.emit();
  }

  onExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    const expanded = event.detail?.expanded ?? false;
    this.isExpanded.set(expanded);
  }
}
