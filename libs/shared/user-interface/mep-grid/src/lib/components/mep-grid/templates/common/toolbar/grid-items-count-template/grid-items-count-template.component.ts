import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';


@Component({
  selector: 'mep-grid-items-count-template',
  templateUrl: './grid-items-count-template.component.html',
  styleUrls: ['./grid-items-count-template.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule]
})
export class GridItemsCountTemplateComponent {
  readonly totalItemsCount = input<number>(0);
  readonly selectedItemsCount = input<number>(0);
  constructor(private translocoService: TranslocoService) {
  }


}
