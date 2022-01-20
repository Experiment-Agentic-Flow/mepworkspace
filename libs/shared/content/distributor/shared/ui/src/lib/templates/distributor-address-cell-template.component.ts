import { Component, OnInit } from '@angular/core';
import { DistributorAddress } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'addressTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="text-truncate"
      [title]="getDistributorAddress(cell.data.address)"
    >
      {{ getDistributorAddress(cell.data.address) }}
    </div>
  `,
})
export class DistributorAddressCellTemplateComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}

  getDistributorAddress(distributorAddress: DistributorAddress) {
    const address = [
      [
        distributorAddress.address1,
        distributorAddress.address2,
        distributorAddress.city,
        distributorAddress.stateProvince,
      ]
        .filter(Boolean)
        .join(', '),
      distributorAddress.postalCode,
    ]
      .filter(Boolean)
      .join(' ');
    return address ? address : '';
  }
}
