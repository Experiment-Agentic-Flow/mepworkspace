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
  isChecked = false;

  handleProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }

  stopCheckboxClick(event: Event): void {
    event.stopPropagation();
  }

  handleCheckboxClick(event: Event, data: Product): void {
    this.isChecked = (event.target as HTMLInputElement).checked;
    if (this.isChecked) {
      this.selectProducts.emit(data);
    } else {
      this.removeSelectedProduct.emit(data.id);
    }
  }
}
