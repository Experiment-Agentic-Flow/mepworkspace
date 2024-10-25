import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup-title',
  templateUrl: './product-popup-title.component.html',
  styleUrl: './product-popup-title.component.scss',
})
export class ProductPopupTitleComponent {
  @Input() product: ProductDetails;
  @Output() closePopup = new EventEmitter<void>();

  constructor() {}

  close(): void {
    this.closePopup.emit();
  }
}
