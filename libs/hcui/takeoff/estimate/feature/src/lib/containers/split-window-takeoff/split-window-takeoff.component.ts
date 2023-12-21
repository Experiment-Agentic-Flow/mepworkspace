import { Component, OnInit } from '@angular/core';
import { TakeoffBottomPanelType } from 'libs/hcui/takeoff/graphical/feature/src/lib/models/takeoff-bottom-panel-type.model';

@Component({
  selector: 'mep-split-window-takeoff',
  templateUrl: './split-window-takeoff.component.html',
  styleUrls: ['./split-window-takeoff.component.scss']
})
export class SplitWindowTakeoffComponent implements OnInit {
  activeBottomPanel: TakeoffBottomPanelType;
  constructor() {
    this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
  }

  ngOnInit(): void {
    
  }
}
