import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-debug-tool-panel',
  templateUrl: './debug-tools-panel.component.html',
  styleUrls: ['./debug-tools-panel.component.scss'],
})

export class DebugToolsPanelComponent {
  @Input() isDebugToolsPanelOpen: boolean;
}
