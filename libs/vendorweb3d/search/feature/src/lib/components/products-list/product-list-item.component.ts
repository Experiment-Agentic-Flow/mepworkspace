import { Component, Input, Output, EventEmitter, SimpleChanges, OnChanges, ElementRef } from '@angular/core';
import { DEFAULT_IMAGE, MAX_SELECTION_LIMIT_MESSAGE, Product } from '@hcworkspace/vendorweb3d/shared/model';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrl: './product-list-item.component.scss',
  standalone: false,
})
export class ProductListItemComponent implements OnChanges {
  @Input() item: Product;
  @Input() hasExtendedAccess: boolean;
  @Input() selected = false;
  @Input() isMaxSelectionReached: boolean;
  @Output() productClicked = new EventEmitter<Product>();
  @Output() selectProducts = new EventEmitter<{ product: Product; isShiftPressed: boolean }>();
  @Output() removeSelectedProduct = new EventEmitter<{ product: Product; isShiftPressed: boolean }>();
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  isProductImageLoaded = false;
  isChecked = false;
  isDisabled = false;
  selectionLimitWarning = MAX_SELECTION_LIMIT_MESSAGE;

  constructor(private elementRef: ElementRef) {}

  ngOnChanges({ isMaxSelectionReached }: SimpleChanges): void {
    this.isDisabled = this.selected === false && isMaxSelectionReached?.currentValue;
  }

  handleProductClick(event: MouseEvent, product: Product) {
    event.stopPropagation();
    if (this.isDisabled || !this.hasExtendedAccess || (!event.shiftKey && !event.ctrlKey)) {
      this.productClicked.emit(product);
    } else {
      const eventParam = { product, isShiftPressed: event.shiftKey };

      if (!this.selected) {
        this.selectProducts.emit(eventParam);
      } else {
        this.removeSelectedProduct.emit(eventParam);
      }
    }
  }

  handleCheckboxClick(event: ValueChangedEvent, product: Product): void {
    event.event?.stopPropagation();
    const isShiftPressed = (event.event as MouseEvent)?.shiftKey ?? false;
    const eventParam = { product, isShiftPressed: isShiftPressed };

    if (event.value) {
      this.selectProducts.emit(eventParam);
    } else {
      this.removeSelectedProduct.emit(eventParam);
    }
  }

  preventClickIfDisabled(event: Event): void {
    event.stopPropagation();
  }

  getNativeElement(): HTMLElement {
    return this.elementRef.nativeElement;
  }
}
