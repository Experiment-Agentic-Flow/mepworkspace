import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-drawing-auto-rename-side-panel',
  templateUrl: './auto-rename-drawing-side-panel.component.html',
  styleUrls: ['./auto-rename-drawing-side-panel.component.scss'],
})
export class DrawingAutoRenameSidePanelComponent {
  @Input() isOpen: boolean;

  @Output() drawingAutoRenamePanelCancelled = new EventEmitter();
  @Output() drawingAutoRenameOpenSelectionDialog = new EventEmitter();

  constructor() {}

  onContinueButtonClicked(){
    this.drawingAutoRenameOpenSelectionDialog.emit();
  }

  onPanelClosedClicked() {
    this.closePanel();
  }

  onCancelButtonClicked(){
    this.closePanel();
  }

  private closePanel()
  {
    this.isOpen = false;
    this.drawingAutoRenamePanelCancelled.emit();
  }
}
