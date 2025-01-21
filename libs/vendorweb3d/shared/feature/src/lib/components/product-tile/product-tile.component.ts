import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMAGE, Product, ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
})
export class ProductTileComponent {
  @Input() item: VirtualProduct;
  @Input() type: string;
  @Input() itemHeight: number;
  @Input() itemWidth: number;
  @Input() position: string;
  @Input() margin: number;
  @Input() hasExtendedAccess: boolean;
  @Output() productClicked = new EventEmitter<VirtualProduct>();
  @Output() selectProducts = new EventEmitter<Product>();
  @Output() removeSelectedProduct = new EventEmitter<number>();

  isProductImageLoaded = false;
  isChecked = false;

  protected readonly ProductTileType = ProductTileType;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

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
