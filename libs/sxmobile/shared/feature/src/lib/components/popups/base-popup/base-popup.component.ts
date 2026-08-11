import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-mobile-base-popup',
  templateUrl: './base-popup.component.html',
  styleUrl: './base-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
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
    // Return false if any spinner is visible
    const spinnerElements = document.querySelectorAll('.mep-spinner-background');
    const spinnerVisible = Array.from(spinnerElements).some(
      (el) => window.getComputedStyle(el as HTMLElement).display !== 'none'
    );
    if (spinnerVisible) {
      return false;
    }

    // Return false if exception element contains the event target
    const exceptionElement = document.querySelector('.sx-mobile-custom-toast .dx-toast-custom');
    if (exceptionElement?.contains(event.target as Node)) {
      return false;
    }

    return true;
  }
}
