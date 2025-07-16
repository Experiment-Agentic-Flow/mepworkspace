import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'mep-default-popup-footer',
    templateUrl: './default-popup-footer.component.html',
    styleUrls: ['./default-popup-footer.component.scss'],
    standalone: false
})
export class DefaultPopupFooterComponent {
  @Input() primaryButtonText: string;
  @Input() secondaryButtonText: string;
  @Output() primaryButtonClick = new EventEmitter<void>();
  @Output() secondaryButtonClick = new EventEmitter<void>();

  onPrimaryButtonClick() {
    this.primaryButtonClick.emit();
  }

  onSecondaryButtonClick() {
    this.secondaryButtonClick.emit();
  }
}
