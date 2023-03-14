import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-canvas-alert',
  templateUrl: './canvas-alert.component.html',
  styleUrls: ['./canvas-alert.component.scss'],
})
export class CanvasAlertComponent {
  @Input() message: string;
  @Input() closeButtonText;
  @Input() paddingRight;
  @Output() closeButtonClicked = new EventEmitter();

  onCloseButtonClicked() {
    this.closeButtonClicked.emit();
  }
}
