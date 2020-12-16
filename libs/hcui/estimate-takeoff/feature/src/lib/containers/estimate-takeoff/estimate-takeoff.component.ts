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

  activeSliderPanel: string;
  URL_ROOT = '/estimate-takeoff';

  constructor(private router: Router) {}

  ngOnInit() {}

  onTakeoffToolbarSearch() {
    this.router.navigateByUrl(`${this.URL_ROOT}/search`);
  }

  onTakeoffToolbarCustomItem() {
    this.router.navigateByUrl(`${this.URL_ROOT}/custom-item`);
    this.setActiveCustomItemPanel('addCustomItem');
  }

  onTakeoffToolbarAuditTrail() {
    this.router.navigateByUrl(`${this.URL_ROOT}/audit-trail`);
  }

  setActiveCustomItemPanel(panel: string) {
    this.activeSliderPanel = panel;
    return;
  }


}
