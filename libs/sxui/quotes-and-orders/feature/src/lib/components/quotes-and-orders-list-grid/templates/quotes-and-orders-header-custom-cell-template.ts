import { Component } from '@angular/core';

@Component({
  selector: 'mep-quotes-and-orders-header-custom-cell-template',
  template: `
    <div *dxTemplate="let cell of 'headerCustomCellTemplate'" [attr.data-test-field]="cell.column.name + 'Header'">
      {{ cell.column.caption }}
    </div>
  `,
  standalone: false,
})
export class QuotesAndOrdersHeaderCustomCellTemplateComponent {
  constructor() {}

  ngOnInit() {}
}
