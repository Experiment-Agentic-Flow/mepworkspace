import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Product, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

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

  handleCheckboxClick(event: ValueChangedEvent, data: Product): void {
    event.event.stopPropagation();
    event.value ? this.selectProducts.emit(data) : this.removeSelectedProduct.emit(data.id);
  }
}
