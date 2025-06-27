import { Component, input, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';

@Component({
    selector: 'mep-grid-items-count-template',
    templateUrl: './grid-items-count-template.component.html',
    styleUrls: ['./grid-items-count-template.component.scss'],
    imports: [CommonModule, TranslocoModule]
})
export class GridItemsCountTemplateComponent {
  readonly totalItemsCount = input<number>(0);
  readonly selectedItemsCount = input<number>(0);
  readonly clearSelection = output<void>();
  private translocoService = inject(TranslocoService);

  onClearSelection(): void {
    this.clearSelection.emit();
  }
}
