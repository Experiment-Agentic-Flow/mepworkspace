import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DEFAULT_IMAGE, MAX_SELECTION_LIMIT_MESSAGE, Product } from '@hcworkspace/vendorweb3d/shared/model';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-product-tile',
  templateUrl: './product-tile.component.html',
  styleUrl: './product-tile.component.scss',
  standalone: false,
})
export class ProductTileComponent implements OnChanges {
  @Input() item: Product;
  @Input() hasExtendedAccess: boolean;
  @Input() selected = false;
  @Input() isMaxSelectionReached: boolean;
  @Output() productClicked = new EventEmitter<Product>();
  @Output() selectProducts = new EventEmitter<Product>();
  @Output() removeSelectedProduct = new EventEmitter<number>();
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  isProductImageLoaded = false;
  isChecked = false;
  isDisabled = false;
  selectionLimitWarning = MAX_SELECTION_LIMIT_MESSAGE;

  ngOnChanges({ selected, isMaxSelectionReached }: SimpleChanges): void {
    this.isDisabled = selected?.currentValue === false && isMaxSelectionReached?.currentValue;
  }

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

  preventClickIfDisabled(event: Event): void {
    event.stopPropagation();
  }
}
