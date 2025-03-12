import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-mobile-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
})
export class BasePopupComponent {
  @Input() visible: boolean = false;
  @Input() showTitleContainer: boolean = true;
  @Input() noContentPadding: boolean;
  @Input() fullScreen: boolean;
  @Input() popupConfig: BasePopupConfig;
  @Output() closePopup = new EventEmitter<void>();

  onPopupHidden(): void {
    this.closePopup.emit();
  }

  onOutsideClick(event: MouseEvent): boolean {
    // exceptionElement - Close button in the toast message
    const exceptionElement = document.querySelector('.sx-mobile-custom-toast .dx-toast-custom');

    return exceptionElement ? !exceptionElement.contains(event.target as Node) : true;
  }
}
