import { Component } from "@angular/core";
import { CompanySummary } from "@hcworkspace/admin-assist-portal/app";
import { AddressFormatPipe } from "../../pipes/address-format.pipe";

@Component({
  selector: 'mep-address-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'addressTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="address-container"
    >
      <span [ngClass]="{ 'grey-text': !cell.data.billingAddress && !cell.data.shippingAddress }" id="address">{{ displayAddress(cell.data) }}</span>
    </div>
  `,
  styles: [`
    .address-container {
      display: flex;
      align-items: center;
      white-space: normal;
      word-break: break-word;
      overflow: visible;
      text-overflow: unset;
      line-height: 1.5 !important;
    }
      
    .grey-text {
      color: #6A6E79;
    }
  `],
  standalone: false
})
export class AddressCellTemplateComponent {
  constructor() {}

  displayAddress(data: CompanySummary) {
    const addressPipe = new AddressFormatPipe();

    switch(true) {
      case !!data.billingAddress:
        return addressPipe.transform(data.billingAddress);
      case !!data.shippingAddress:
        return addressPipe.transform(data.shippingAddress);
      default:
        return 'No billing or shipping address found';
    }
  }
}