import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
})
export class AutoCountSidePanelComponent {
  @Input() isOpen: boolean;

  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() autoCountLaunchSearch = new EventEmitter();

  onPanelClosed() {
    this.cancelForm();
  }

  private cancelForm() {
    this.autoCountPanelCancelled.emit();
  }

  onLaunchNewSerach() {
    this.autoCountLaunchSearch.emit();
  }
}
