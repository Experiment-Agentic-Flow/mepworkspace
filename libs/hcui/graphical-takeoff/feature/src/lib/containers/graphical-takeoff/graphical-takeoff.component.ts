import { Component, OnInit, ViewChild } from '@angular/core';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';

@Component({
  selector: 'hcworkspace-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {

  constructor() { }

  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isBottomPanelOpen = true;
  activeBottomPanel: string;
  
  ngOnInit() {
    this.onTakeOffToolbarSearch();
  }

  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel('search');
  }

  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel('addCustomItem');
    window.alert('Implement the CUSTOM-ITEM functionality here..');
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel('auditTrail');
    window.alert('Implement the AUDIT-TRAIL functionality here..');
  }

  setActiveBottomPanel(panel: string) {
    if(!this.isBottomPanelOpen) {
      this.isBottomPanelOpen = true;
      this.activeBottomPanel = panel;
      return;
    }

    if(this.activeBottomPanel === panel) {
      this.isBottomPanelOpen = false;
      this.activeBottomPanel = null;
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
  }

  closeActiveBottomPanel() {
    this.isBottomPanelOpen = false;
    this.toolbar.resetActiveElement();
  }

}
