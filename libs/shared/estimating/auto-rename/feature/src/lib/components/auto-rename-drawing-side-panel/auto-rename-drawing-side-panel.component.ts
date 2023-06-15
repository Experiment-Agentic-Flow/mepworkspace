import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-drawing-auto-rename-side-panel',
  templateUrl: './auto-rename-drawing-side-panel.component.html',
  styleUrls: ['./auto-rename-drawing-side-panel.component.scss'],
})
export class DrawingAutoRenameSidePanelComponent {
  @Input() isOpen: boolean;
  @Input() isDrawingNameSnapshotSelected:boolean;

  @Output() drawingAutoRenamePanelCancelled = new EventEmitter();
  @Output() drawingNameSnapshotAreaSelected  = new EventEmitter();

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

  onSelectDrawingNameSnapshotArea()
  {
    this.drawingNameSnapshotAreaSelected.emit();
  }

  private closePanel() {
    this.isOpen = false;
    this.cancelClicked.emit();
  }
}
