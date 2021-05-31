import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss']
})
export class EstimateTakeoffComponent implements OnInit {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  URL_ROOT = '/estimate-takeoff';
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  showfavoritesTakeoff$ = this.stateService.featureTakeoffListMgmt$;

  constructor(private router: Router,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private stateService: StateService) {}

  ngOnInit() {
  }

  onTakeoffToolbarSearch() {
    this.router.navigateByUrl(`${this.URL_ROOT}/search`);
  }

  onTakeoffToolbarCustomItem() {
    this.router.navigateByUrl(`${this.URL_ROOT}/custom-item`);
  }

  onTakeoffToolbarAuditTrail() {
    this.router.navigateByUrl(`${this.URL_ROOT}/audit-trail`);
  }

  //vaqqas
  onTakeOffToolbarfavoritesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/quick`);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/favorites`);
  }
}
