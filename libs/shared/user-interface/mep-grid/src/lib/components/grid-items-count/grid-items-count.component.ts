import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-grid-items-count',
  templateUrl: './grid-items-count.component.html',
  styleUrls: ['./grid-items-count.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoModule],
})
export class GridItemsCountComponent {
  readonly totalItemsCount = input<number>(0);
  readonly selectedItemsCount = input<number>(0);
  readonly clearSelectionClicked = output<void>();

  onClearSelection(): void {
    this.clearSelectionClicked.emit();
  }
}
