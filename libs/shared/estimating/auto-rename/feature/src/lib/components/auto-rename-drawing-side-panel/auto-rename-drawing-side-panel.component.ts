import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-drawing-auto-rename-side-panel',
  templateUrl: './auto-rename-drawing-side-panel.component.html',
  styleUrls: ['./auto-rename-drawing-side-panel.component.scss'],
})
export class DrawingAutoRenameSidePanelComponent {
  @Input() isOpen: boolean;

  @Output() continueClicked = new EventEmitter();
  @Output() cancelClicked = new EventEmitter();

  constructor() {}

  onContinueButtonClicked() {
    this.continueClicked.emit();
  }

  onPanelClosedClicked() {
    this.closePanel();
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  private closePanel() {
    this.isOpen = false;
    this.cancelClicked.emit();
  }
}
