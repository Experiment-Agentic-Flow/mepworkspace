import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMAGE, Product } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
})
export class ProductTileComponent {
  @Input() item: any;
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
