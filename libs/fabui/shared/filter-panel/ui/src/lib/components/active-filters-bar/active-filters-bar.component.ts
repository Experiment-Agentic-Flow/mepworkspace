import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcChip, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { ActiveFilterChip } from '../filter-panel.models';

/**
 * Active filters bar component
 * Displays removable chips for all active filters in an accordion
 */
@Component({
  selector: 'fabui-active-filters-bar',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcChip, ModusWcButton, ModusWcIcon],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './active-filters-bar.component.html',
  styleUrls: ['./active-filters-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActiveFiltersBarComponent {
  // Inputs
  readonly activeChips = input<ActiveFilterChip[]>([]);

  // Outputs
  readonly chipRemoved = output<ActiveFilterChip>();
  readonly clearAll = output<void>();

  // State for accordion expand/collapse (closed by default)
  readonly isExpanded = signal<boolean>(false);

  onChipRemove(chip: ActiveFilterChip): void {
    this.chipRemoved.emit(chip);
  }

  onClearAll(): void {
    this.clearAll.emit();
  }

  toggleExpanded(): void {
    this.isExpanded.update((v) => !v);
  }

  getAdjustedChipsLength(): number {
    const chips = this.activeChips();
    const dueDateCount = chips.filter((chip) => chip.sectionId === 'dueDate').length;
    return dueDateCount === 2 ? chips.length - 1 : chips.length;
  }
}
