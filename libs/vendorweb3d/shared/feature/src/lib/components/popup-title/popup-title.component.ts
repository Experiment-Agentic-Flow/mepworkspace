import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductCore } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-popup-title',
  templateUrl: './popup-title.component.html',
  styleUrl: './popup-title.component.scss',
})
export class PopupTitleComponent {
  @Input() titleType: string;
  @Input() product: ProductCore;
  @Input() filesLength: number;
  @Output() closePopup = new EventEmitter<void>();

  constructor() {}

  close() {
    this.closePopup.emit();
  }
}
