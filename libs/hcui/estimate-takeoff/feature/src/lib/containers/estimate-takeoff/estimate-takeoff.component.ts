import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService } from '../../application-services/state.service';
import { takeWhile, withLatestFrom, map } from 'rxjs/operators';
import { of, Observable } from 'rxjs';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss']
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  alive = true;
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  URL_ROOT = '/estimate-takeoff';
  isSliderOpened$ = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  showFavoritesTakeoff$ = this.stateService.featureFavoriteListMgmt$; 

  constructor(private router: Router,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private stateService: StateService) {
      this.showFavoritesTakeoff$ = this.stateService.isSwissRegion$.pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.stateService.featureFavoriteListMgmt$),
        map(([isSwiss, flag]) => !isSwiss && flag)
      );
    }

  ngOnInit() {    
  }

  ngOnDestroy(): void {
    this.alive = false;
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

  onTakeOffToolbarFavoritesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/favorites`);
  }
}
