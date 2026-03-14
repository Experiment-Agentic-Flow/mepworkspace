import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

export interface QuickFilter {
  id: string;
  label: string;
  icon?: string;
}

/**
 * Quick Filters Component
 * Displays quick filter buttons for common filter combinations
 */
@Component({
  selector: 'fabui-quick-filters',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent],
  templateUrl: './quick-filters.component.html',
  styleUrls: ['./quick-filters.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickFiltersComponent {
  readonly filters = input<QuickFilter[]>([]);
  readonly quickFilterClicked = output<string>();

  onQuickFilterClick(filterId: string): void {
    this.quickFilterClicked.emit(filterId);
  }
}
