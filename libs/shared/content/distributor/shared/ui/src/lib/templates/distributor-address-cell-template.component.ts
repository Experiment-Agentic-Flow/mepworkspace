import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'addressTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="text-truncate"
      [title]="getDistributorAddress(cell.data.address ?? cell.data.distributor.civicAddress)"
    >
      {{ getDistributorAddress(cell.data.address ?? cell.data.distributor.civicAddress) }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributorAddressCellTemplateComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}

  getDistributorAddress(distributorAddress: CivicAddress) {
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
