import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-details-group-header-custom-cell-template',
  template: `
    <div
      class="custom-column-header"
      *dxTemplate="let cell of 'customGroupHeaderCellTemplate'"
      [attr.data-test-field]="cell.column.name"
    >
      {{ cell.column.caption }}
    </div>
  `,
  standalone: false,
})
export class QuotesAndOrdersDetailsGroupHeaderCustomCellTemplateComponent {
  constructor() {}

  ngOnInit() {}
}
