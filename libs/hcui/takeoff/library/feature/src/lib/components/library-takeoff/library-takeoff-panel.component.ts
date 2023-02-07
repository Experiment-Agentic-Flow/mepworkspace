import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-libary-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
})
export class LibraryTakeoffPanelComponent {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  @Output() takeoffCancelled = new EventEmitter<void>();

  constructor() {}

  onCancelClicked() {
    this.takeoffCancelled.emit();
  }
}
