import {
  Component,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  OnChanges,
  ElementRef,
  ViewChild,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CheckTruncationDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { DEFAULT_IMAGE, MAX_SELECTION_LIMIT_MESSAGE, ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

@Component({
  selector: 'mep-product-list-item',
  templateUrl: './product-list-item.component.html',
  styleUrl: './product-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProductListItemComponent implements OnChanges {
  @Input() item: ProductDetails;
  @Input() hasBasicAccess: boolean;
  @Input() hasExtendedAccess: boolean;
  @Input() selected = false;
  @Input() isMaxSelectionReached: boolean;
  @Input() toggleTreeView: boolean;
  @Output() productClicked = new EventEmitter<ProductDetails>();
  @Output() selectProducts = new EventEmitter<{ product: ProductDetails; isShiftPressed: boolean }>();
  @Output() removeSelectedProduct = new EventEmitter<{ product: ProductDetails; isShiftPressed: boolean }>();
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  @ViewChild(CheckTruncationDirective) checkTruncationDirective: CheckTruncationDirective;

  isProductImageLoaded = false;
  isChecked = false;
  isDisabled = false;
  selectionLimitWarning = MAX_SELECTION_LIMIT_MESSAGE;
  descriptionTooltip: boolean = false;

  constructor(private readonly elementRef: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.isDisabled = this.selected === false && changes['isMaxSelectionReached']?.currentValue;

    if (changes['toggleTreeView']?.currentValue !== changes['toggleTreeView']?.previousValue) {
      this.checkTruncationDirective?.checkTruncation();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkTruncationDirective?.checkTruncation();
  }

  handleProductClick(event: MouseEvent, product: ProductDetails) {
    event.stopPropagation();
    const hasAnyAccess = this.hasBasicAccess || this.hasExtendedAccess;

    if (this.isDisabled || !hasAnyAccess || (!event.shiftKey && !event.ctrlKey)) {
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

  handleCheckboxClick(event: ValueChangedEvent, product: ProductDetails): void {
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
