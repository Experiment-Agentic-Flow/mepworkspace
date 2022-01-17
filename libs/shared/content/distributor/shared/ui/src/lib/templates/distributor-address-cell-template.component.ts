import { Component, OnInit } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'addressTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="text-truncate"
      [title]="getDistributorAddress(cell.data)"
    >
      {{ getDistributorAddress(cell.data) }}
    </div>
  `,
})
export class DistributorAddressCellTemplateComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}

  getDistributorAddress(distributor: Distributor) {
    const address = [
      [distributor.address.address1, distributor.address.address2, distributor.address.city, distributor.address.stateProvince]
        .filter(Boolean)
        .join(', '),
      distributor.address.postalCode,
    ]
      .filter(Boolean)
      .join(' ');
    return address ? address : '';
  }
}
