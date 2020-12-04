import { Component, OnInit, ViewChild } from '@angular/core';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss']
})
export class EstimateTakeoffComponent implements OnInit {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isCustomItemPanelOpen: boolean;
  activeSliderPanel: string;

  constructor() {}

  ngOnInit() {}

  onTakeOffToolbarAddCustomItem() {
    this.setActiveCustomItemPanel('addCustomItem');
  }

  setActiveCustomItemPanel(panel: string) {
    if (!this.isCustomItemPanelOpen) {
      this.isCustomItemPanelOpen = true;
      this.activeSliderPanel = panel;
      return;
    }

    if (this.activeSliderPanel === panel) {
      this.isCustomItemPanelOpen = false;
      this.activeSliderPanel = null;
      return;
    }
  }

  closeActiveSliderPanel() {
    this.isCustomItemPanelOpen = false;
  }
}
