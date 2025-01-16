import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Product, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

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
  @Input() hasExtendedAccess: boolean;
  @Output() productClicked = new EventEmitter<VirtualProduct>();
  @Output() selectProducts = new EventEmitter<Product>();
  @Output() removeSelectedProduct = new EventEmitter<number>();

  isProductImageLoaded = false;

  handleProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }

  stopCheckboxClick(event: Event): void {
    event.stopPropagation();
  }

  handleCheckboxClick(event: Event, data: Product): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      this.selectProducts.emit(data);
    } else {
      this.removeSelectedProduct.emit(data.id);
    }
  }
}
