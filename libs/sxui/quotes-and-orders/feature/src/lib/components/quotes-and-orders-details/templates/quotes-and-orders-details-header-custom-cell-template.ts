import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-details-header-custom-cell-template',
  template: `
    <div
      class="custom-column-header"
      *dxTemplate="let cell of 'headerCustomCellTemplate'"
      [attr.data-test-field]="cell.column.name + 'Header'"
    >
      <ng-container *ngIf="getDisplayStatus(cell.column.dataField); else defaultTemplate">
        {{ cell.column.caption + ' ($)' }}
      </ng-container>
      <ng-template #defaultTemplate>
        {{ cell.column.caption }}
      </ng-template>
    </div>
  `,
})
export class QuotesAndOrdersDetailsHeaderCustomCellTemplateComponent {
  constructor() {}

  ngOnInit() {}

  getDisplayStatus(dataField: string) {
    switch (dataField) {
      case 'requestPrice':
        return true;

      case 'responsePrice':
        return true;

      default:
        return false;
    }
  }
}
