import { Component } from '@angular/core';

@Component({
  selector: 'mep-contractor-header-custom-cell-template',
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
export class ContractorHeaderCustomCellTemplateComponent {
  constructor() {}

  ngOnInit() {}
}
