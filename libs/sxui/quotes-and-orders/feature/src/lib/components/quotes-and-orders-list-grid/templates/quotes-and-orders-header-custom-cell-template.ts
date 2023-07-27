import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-header-custom-cell-template',
  template: `
    <div *dxTemplate="let cell of 'headerCustomCellTemplate'" [attr.data-test-field]="cell.column.name + 'Header'">
    <ng-container *ngIf="cell.column.name === 'totalCost'; else defaultTemplate">
        {{ cell.column.caption + ' ($)' }}
      </ng-container>
      <ng-template #defaultTemplate>
        {{ cell.column.caption }}
      </ng-template>
    </div>
  `,
})
export class QuotesAndOrdersHeaderCustomCellTemplateComponent {
  constructor() {}

  ngOnInit() {}
}
