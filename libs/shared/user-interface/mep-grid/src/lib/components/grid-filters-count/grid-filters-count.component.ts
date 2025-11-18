import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-grid-filters-count',
  templateUrl: './grid-filters-count.component.html',
  styleUrls: ['./grid-filters-count.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule],
})
export class GridFiltersCountComponent {
  readonly filtersCount = input<number>(0);
  readonly clearFiltersClicked = output<void>();

  onClearFilters(): void {
    this.clearFiltersClicked.emit();
  }
}
