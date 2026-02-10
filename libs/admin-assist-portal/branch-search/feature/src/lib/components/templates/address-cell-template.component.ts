import { Component } from "@angular/core";

@Component({
  selector: 'mep-address-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'addressTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="address-container"
    >
      <span [ngClass]="{ 'grey-text': !cell.data.billingAddress && !cell.data.shippingAddress }" id="address">{{ (cell.data.billingAddress ?? cell.data.shippingAddress) | addressFormat }}</span>
    </div>
  `,
  styles: [`
    #address {
      font-size: 16px;
    }
      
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
}