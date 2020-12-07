import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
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
  URL_ROOT = '/estimate-takeoff';

  constructor(private router: Router) {}

  ngOnInit() {}

  onTakeoffToolbarSearch() {
    this.isCustomItemPanelOpen = false;
    this.router.navigateByUrl(`${this.URL_ROOT}/search`);
  }

  onTakeoffToolbarCustomItem() {
    this.router.navigateByUrl(`${this.URL_ROOT}/custom-item`);
    this.setActiveCustomItemPanel('addCustomItem');
  }

  onTakeoffToolbarAuditTrail() {
    this.isCustomItemPanelOpen = false;
    this.router.navigateByUrl(`${this.URL_ROOT}/audit-trail`);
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
