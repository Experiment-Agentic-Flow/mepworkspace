import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { Observable } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss']
})
export class EstimateTakeoffComponent implements OnInit {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  activeSliderPanel: string;
  URL_ROOT = '/estimate-takeoff';
  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;

  constructor(private router: Router, private stateService: StateService) {}

  ngOnInit() {
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.companyIndustry$ = this.stateService.companyIndustry$;
  }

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
