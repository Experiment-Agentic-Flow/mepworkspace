import { Component, Input, Output, EventEmitter } from '@angular/core';
import { VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrl: './product-list-item.component.scss',
})
export class ProductListItemComponent {
  @Input() item: VirtualProduct;
  @Input() itemHeight: number;
  @Input() position: string;
  @Input() margin: number;
  @Output() productClicked = new EventEmitter<VirtualProduct>();

  isProductImageLoaded = false;

  handleProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }
}
