import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ModusWcButtonComponent,
  ModusWcCollapseComponent,
  ModusWcNumberInputComponent,
} from '@hcworkspace/fabui/shared/ui-components';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { RangeInputMode } from '../filter-panel.models';

/**
 * Reusable filter range section component
 * Displays a collapsible section with min/max number inputs for filtering
 *
 * Supports two modes:
 * - 'simple': Single min and max number inputs
 * - 'feet-inches': Four inputs for feet/inches min and feet/inches max
 */
@Component({
  selector: 'fabui-filter-range-section',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslocoModule,
    ModusWcNumberInputComponent,
    ModusWcButtonComponent,
    ModusWcCollapseComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './filter-range-section.component.html',
  styleUrls: ['./filter-range-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterRangeSectionComponent {
  private readonly translocoService = inject(TranslocoService);

  // Inputs
  readonly title = input<string>('');
  readonly rangeMin = input<number>(0);
  readonly rangeMax = input<number>(100);
  readonly currentMin = input<number | null>(null);
  readonly currentMax = input<number | null>(null);
  readonly unit = input<string>('');
  readonly step = input<number>(1);
  readonly expanded = input<boolean>(false);
  readonly mode = input<RangeInputMode>('simple');

  // Outputs
  readonly rangeChanged = output<{ minValue: number | null; maxValue: number | null }>();
  readonly clearRange = output<void>();
  readonly validationChanged = output<{ isValid: boolean; error: string | null }>();

  // Internal state for feet-inches mode (pending values user has typed)
  readonly minFeet = signal<number | null>(null);
  readonly minInches = signal<number | null>(null);
  readonly maxFeet = signal<number | null>(null);
  readonly maxInches = signal<number | null>(null);

  // Internal expanded state - allows us to explicitly control expanded state
  readonly isExpanded = signal<boolean | null>(null);

  // Track previous input values to detect parent changes
  private prevCurrentMin: number | null = null;
  private prevCurrentMax: number | null = null;

  constructor() {
    // Effect to sync internal state when parent values change (e.g., after Apply or Cancel)
    effect(() => {
      const newMin = this.currentMin();
      const newMax = this.currentMax();

      // If parent values changed, reset internal state to sync
      if (newMin !== this.prevCurrentMin || newMax !== this.prevCurrentMax) {
        this.prevCurrentMin = newMin;
        this.prevCurrentMax = newMax;

        // Reset internal pending values to match parent
        this.minFeet.set(null);
        this.minInches.set(null);
        this.maxFeet.set(null);
        this.maxInches.set(null);
        this.hasCleared.set(false);
        // Don't reset isExpanded - let user control it
      }
    });

    // Effect to emit validation changes
    effect(() => {
      const isInvalid = this.isInvalid();
      const error = this.validationError();
      this.validationChanged.emit({ isValid: !isInvalid, error });
    });
  }

  // Computed: has active filter (for visual indicator)
  readonly hasActiveFilter = computed(() => {
    // If user has cleared, no active filter (even if parent hasn't updated yet)
    if (this.hasCleared()) return false;
    return this.currentMin() !== null || this.currentMax() !== null;
  });

  // Computed: can clear (for button enabled state)
  // Clear should be enabled if there are applied values OR pending typed values
  readonly canClear = computed(() => {
    // Has applied values from parent
    const hasAppliedValues = this.currentMin() !== null || this.currentMax() !== null;

    // Has pending typed values (user typed but hasn't applied yet)
    const hasPendingValues =
      this.minFeet() !== null || this.minInches() !== null || this.maxFeet() !== null || this.maxInches() !== null;

    // Can clear if there's something to clear (and not already cleared)
    return !this.hasCleared() && (hasAppliedValues || hasPendingValues);
  });

  // Computed: validation - check if min > max
  readonly isInvalid = computed(() => {
    if (this.hasCleared()) return false;

    if (this.mode() === 'feet-inches') {
      const minFt = this.currentMinFeet();
      const minIn = this.currentMinInches();
      const maxFt = this.currentMaxFeet();
      const maxIn = this.currentMaxInches();

      // Only validate if both min and max have values
      if ((minFt === null && minIn === null) || (maxFt === null && maxIn === null)) {
        return false;
      }

      // Convert to total inches for comparison
      const minTotal = (minFt ?? 0) * 12 + (minIn ?? 0);
      const maxTotal = (maxFt ?? 0) * 12 + (maxIn ?? 0);

      return minTotal > maxTotal;
    } else {
      // Simple mode
      const min = this.currentMin();
      const max = this.currentMax();

      // Only validate if both min and max have values
      if (min === null || max === null) {
        return false;
      }

      return min > max;
    }
  });

  // Computed: validation error message
  readonly validationError = computed(() => {
    if (!this.isInvalid()) return null;
    return this.translocoService.translate('sharedComponents.minValGreaterThanMaxVal');
  });

  // Computed: actual expanded state
  readonly actualExpanded = computed(() => {
    // If we've explicitly set expanded state, use it
    const explicit = this.isExpanded();
    if (explicit !== null) return explicit;
    // Otherwise use the default logic
    return this.expanded() || this.hasActiveFilter();
  });

  // Computed: display title with unit
  readonly displayTitle = computed(() => {
    if (this.mode() === 'feet-inches') {
      return this.title(); // Don't add unit for feet-inches mode
    }
    const unit = this.unit();
    return unit ? `${this.title()} (${unit})` : this.title();
  });

  // Computed: range hint text - shows current input values
  readonly rangeHint = computed(() => {
    if (this.mode() === 'feet-inches') {
      const minFt = this.currentMinFeet();
      const minIn = this.currentMinInches();
      const maxFt = this.currentMaxFeet();
      const maxIn = this.currentMaxInches();

      // If no values entered, show empty state
      if (minFt === null && minIn === null && maxFt === null && maxIn === null) {
        return 'No filter applied';
      }

      // Format current values
      const minStr = minFt !== null || minIn !== null ? `${minFt ?? 0}' ${minIn ?? 0}"` : '—';
      const maxStr = maxFt !== null || maxIn !== null ? `${maxFt ?? 0}' ${maxIn ?? 0}"` : '—';

      return `${minStr} - ${maxStr}`;
    }

    // Simple mode
    const min = this.currentMin();
    const max = this.currentMax();
    const unit = this.unit();

    if (min === null && max === null) {
      return this.translocoService.translate('sharedComponents.uiWarnings.noFilterApplied');
    }

    const minStr = min !== null ? `${min}` : '—';
    const maxStr = max !== null ? `${max}` : '—';
    return `${minStr} - ${maxStr}${unit ? ` ${unit}` : ''}`;
  });

  // Track if we've cleared (to show empty instead of input values)
  readonly hasCleared = signal<boolean>(false);

  // Computed: Extract feet from currentMin (use internal signal if user has typed, or show empty if cleared)
  readonly currentMinFeet = computed(() => {
    if (this.hasCleared()) return null;
    // If user has typed a value, use it
    const internalFeet = this.minFeet();
    if (internalFeet !== null) return internalFeet;
    // Otherwise use input value
    const min = this.currentMin();
    if (min === null) return null;
    return Math.floor(min);
  });

  // Computed: Extract inches from currentMin
  readonly currentMinInches = computed(() => {
    if (this.hasCleared()) return null;
    const internalInches = this.minInches();
    if (internalInches !== null) return internalInches;
    const min = this.currentMin();
    if (min === null) return null;
    return Math.round((min - Math.floor(min)) * 12);
  });

  // Computed: Extract feet from currentMax
  readonly currentMaxFeet = computed(() => {
    if (this.hasCleared()) return null;
    const internalFeet = this.maxFeet();
    if (internalFeet !== null) return internalFeet;
    const max = this.currentMax();
    if (max === null) return null;
    return Math.floor(max);
  });

  // Computed: Extract inches from currentMax
  readonly currentMaxInches = computed(() => {
    if (this.hasCleared()) return null;
    const internalInches = this.maxInches();
    if (internalInches !== null) return internalInches;
    const max = this.currentMax();
    if (max === null) return null;
    return Math.round((max - Math.floor(max)) * 12);
  });

  // Simple mode handlers
  onMinChange(event: any): void {
    // modus-wc-number-input inputChange event: value can be in event.target.value or event.detail
    const rawValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail;
    const value = this.parseNumberValue(rawValue);
    this.rangeChanged.emit({
      minValue: value,
      maxValue: this.currentMax(),
    });
  }

  onMaxChange(event: any): void {
    const rawValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail;
    const value = this.parseNumberValue(rawValue);
    this.rangeChanged.emit({
      minValue: this.currentMin(),
      maxValue: value,
    });
  }

  // Feet-inches mode handlers
  onMinFeetChange(event: any): void {
    // modus-wc-number-input inputChange event: value can be in event.target.value or event.detail
    const rawValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail;
    const feet = this.parseNumberValue(rawValue);
    this.minFeet.set(feet);
    this.hasCleared.set(false); // User is typing, reset cleared state
    this.emitFeetInchesChange();
  }

  onMinInchesChange(event: any): void {
    const rawValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail;
    const inches = this.parseNumberValue(rawValue);
    this.minInches.set(inches);
    this.hasCleared.set(false); // User is typing, reset cleared state
    this.emitFeetInchesChange();
  }

  onMaxFeetChange(event: any): void {
    const rawValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail;
    const feet = this.parseNumberValue(rawValue);
    this.maxFeet.set(feet);
    this.hasCleared.set(false); // User is typing, reset cleared state
    this.emitFeetInchesChange();
  }

  onMaxInchesChange(event: any): void {
    const rawValue = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail;
    const inches = this.parseNumberValue(rawValue);
    this.maxInches.set(inches);
    this.hasCleared.set(false); // User is typing, reset cleared state
    this.emitFeetInchesChange();
  }

  /**
   * Parse a value to a number, returning null if invalid or empty
   */
  private parseNumberValue(value: any): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const num = Number(value);
    return isNaN(num) ? null : num;
  }

  private emitFeetInchesChange(): void {
    // Use current values from inputs or fall back to computed values from props
    const minFt = this.minFeet() ?? this.currentMinFeet();
    const minIn = this.minInches() ?? this.currentMinInches();
    const maxFt = this.maxFeet() ?? this.currentMaxFeet();
    const maxIn = this.maxInches() ?? this.currentMaxInches();

    // Convert feet-inches to decimal feet
    let minValue: number | null = null;
    if (minFt !== null || minIn !== null) {
      minValue = (minFt ?? 0) + (minIn ?? 0) / 12;
    }

    let maxValue: number | null = null;
    if (maxFt !== null || maxIn !== null) {
      maxValue = (maxFt ?? 0) + (maxIn ?? 0) / 12;
    }

    this.rangeChanged.emit({ minValue, maxValue });
  }

  onClearRange(): void {
    // Clear internal state
    this.minFeet.set(null);
    this.minInches.set(null);
    this.maxFeet.set(null);
    this.maxInches.set(null);
    // Mark as cleared so computed values show empty
    this.hasCleared.set(true);
    // Keep section expanded - just clear the values, don't collapse
    this.clearRange.emit();
  }

  onExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    // Update internal expanded state when user manually expands/collapses
    const expanded = event.detail?.expanded ?? false;
    this.isExpanded.set(expanded);
  }
}
