import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMAGE, Product } from '@hcworkspace/vendorweb3d/shared/model';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
  standalone: false
})
export class ProductTileComponent {
  @Input() item: Product;
  @Input() hasExtendedAccess: boolean;
  @Input() selected = false;
  @Output() productClicked = new EventEmitter<Product>();
  @Output() selectProducts = new EventEmitter<Product>();
  @Output() removeSelectedProduct = new EventEmitter<number>();

  isProductImageLoaded = false;
  isChecked = false;

  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  handleProductClick(product: Product) {
    this.productClicked.emit(product);
  }

  handleCheckboxClick(event: ValueChangedEvent, data: Product): void {
    event.event?.stopPropagation();
    if (event.value) {
      this.selectProducts.emit(data);
    } else {
      this.removeSelectedProduct.emit(data.id);
    }
  }
}
