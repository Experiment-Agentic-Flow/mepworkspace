import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FabuiModusWcDate } from '@hcworkspace/fabui/shared/common/ui';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ModusWcButton, ModusWcCollapse } from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../transloco.scope';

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
  imports: [CommonModule, TranslocoModule, ReactiveFormsModule, FabuiModusWcDate, ModusWcButton, ModusWcCollapse],
  providers: [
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

  readonly dateFromControl = new FormControl<string | null>(null);
  readonly dateToControl = new FormControl<string | null>(null);
  readonly dateRangeForm = new FormGroup({
    dateFrom: this.dateFromControl,
    dateTo: this.dateToControl,
  });
  readonly pickerInstanceKeys = signal([0]);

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
  readonly expandedChanged = output<boolean>();

  // Internal state for tracking user edits
  readonly pendingDateFrom = signal<string | null | undefined>(undefined);
  readonly pendingDateTo = signal<string | null | undefined>(undefined);

  // Internal expanded state - allows us to explicitly control expanded state
  readonly isExpanded = signal<boolean | null>(null);

  // Track previous input values to detect parent changes
  private prevDateFrom: string | null = null;
  private prevDateTo: string | null = null;

  constructor() {
    // Effect to sync internal state when parent values change
    effect(() => {
      const newFrom = this.dateFrom();
      const newTo = this.dateTo();
      const previousFrom = this.prevDateFrom;
      const previousTo = this.prevDateTo;

      // If parent values changed, reset internal state to sync
      if (newFrom !== previousFrom || newTo !== previousTo) {
        this.prevDateFrom = newFrom;
        this.prevDateTo = newTo;

        // Reset internal pending values to match parent
        this.pendingDateFrom.set(undefined);
        this.pendingDateTo.set(undefined);

        // Sync the picker form controls so their display reflects the parent values
        this.dateFromControl.reset(newFrom, { emitEvent: false });
        this.dateToControl.reset(newTo, { emitEvent: false });

        if ((previousFrom !== null || previousTo !== null) && newFrom === null && newTo === null) {
          this.resetPickerInstances();
        }
      }
    });

    // Effect to emit validation changes
    effect(() => {
      const isInvalid = this.isInvalid();
      const error = this.validationError();
      this.validationChanged.emit({ isValid: !isInvalid, error });
    });
  }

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
  readonly hasCleared = computed(() => this.pendingDateFrom() === null && this.pendingDateTo() === null);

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
  readonly minDateTo = computed((): string | undefined => {
    return this.currentDateFrom() ?? undefined;
  });

  // Event handlers
  onDateFromChange(value: string): void {
    this.pendingDateFrom.set(value || null);
    this.emitDateChange();
  }

  onDateToChange(value: string): void {
    this.pendingDateTo.set(value || null);
    this.emitDateChange();
  }

  private emitDateChange(): void {
    this.dateChanged.emit({
      dateFrom: this.extractDateOnly(this.currentDateFrom()),
      dateTo: this.extractDateOnly(this.currentDateTo()),
    });
  }

  /**
   * Extract date-only portion (YYYY-MM-DD) from UTC datetime string.
   * FabuiModusWcDate now emits ISO 8601 UTC datetime strings (YYYY-MM-DDTHH:mm:ss.sssZ),
   * but the filter panel expects date-only strings (YYYY-MM-DD).
   */
  private extractDateOnly(utcDateTime: string | null): string | null {
    if (!utcDateTime) return null;
    // Extract first 10 characters: YYYY-MM-DD from YYYY-MM-DDTHH:mm:ss.sssZ
    return utcDateTime.substring(0, 10);
  }

  onClearDate(): void {
    // Clear internal state
    this.pendingDateFrom.set(null);
    this.pendingDateTo.set(null);
    // Reset pickers so they display empty
    this.dateFromControl.reset(null, { emitEvent: false });
    this.dateToControl.reset(null, { emitEvent: false });
    this.resetPickerInstances();
    // Keep section expanded - just clear the values, don't collapse
    this.clearDate.emit();
  }

  onExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    const expanded = event.detail?.expanded ?? false;
    this.isExpanded.set(expanded);
    this.expandedChanged.emit(expanded);
  }

  private resetPickerInstances(): void {
    this.pickerInstanceKeys.update(([current]) => [current + 1]);
  }
}
