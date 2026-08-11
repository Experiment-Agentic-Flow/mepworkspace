import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { DEFAULT_IMAGE, ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup-title',
  templateUrl: './product-popup-title.component.html',
  styleUrl: './product-popup-title.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProductPopupTitleComponent {
  @Input() product: ProductDetails;
  @Output() closePopup = new EventEmitter<void>();

  isProductImageLoaded = false;

  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  constructor() {}

  close(): void {
    this.closePopup.emit();
  }
}
