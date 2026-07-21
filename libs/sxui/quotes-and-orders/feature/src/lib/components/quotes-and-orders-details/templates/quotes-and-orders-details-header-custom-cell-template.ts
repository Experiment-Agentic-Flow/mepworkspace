import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-details-header-custom-cell-template',
  template: `
    <div
      class="custom-column-header"
      *dxTemplate="let cell of 'headerCustomCellTemplate'"
      [attr.data-test-field]="cell.column.name + 'Header'"
    >
      {{ cell.column.caption }}
    </div>
  `,
  standalone: false,
})
export class QuotesAndOrdersDetailsHeaderCustomCellTemplateComponent {
  constructor() {}

  ngOnInit() {}
}
