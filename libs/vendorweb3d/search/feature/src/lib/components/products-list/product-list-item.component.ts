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
  @Output() productClicked = new EventEmitter<VirtualProduct>();

  isProductImageLoaded = false;

  handleProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }

  handleCheckboxClick(event: ValueChangedEvent, data: Product): void {
    event.event.stopPropagation()
    console.log(event, data)
  }
}
