import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcChipComponent,
  ModusWcButtonComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ActiveFilterChip } from '../filter.models';

@Component({
  selector: 'fabui-active-filters-bar',
  standalone: true,
  imports: [CommonModule, ModusWcChipComponent, ModusWcButtonComponent, ModusWcIconComponent],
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

  onChipRemove(chip: ActiveFilterChip): void {
    this.chipRemoved.emit(chip);
  }

  onClearAll(): void {
    this.clearAll.emit();
  }
}
