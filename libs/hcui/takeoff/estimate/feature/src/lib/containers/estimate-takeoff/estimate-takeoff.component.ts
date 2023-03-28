import { DoCheck } from '@angular/core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
})
export class EstimateTakeoffComponent implements OnInit, DoCheck {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  URL_ROOT = '/estimate-takeoff';
  activeToolbarItem = ToolbarOptions.AuditTrail;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  hasBreadcrumbs$: Observable<boolean>;

  constructor(private router: Router, private stateService: StateService) {}

  ngDoCheck(): void {
    this.activeToolbarItem = <ToolbarOptions>this.router.url.split('/').pop();
  }

  ngOnInit() {
    this.showHvacTakeoff$ = combineLatest([
      this.stateService.hvacIndustryEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      map(([hvacIndustryEnabled, selectedEstimate]) => {
        return hvacIndustryEnabled && selectedEstimate && selectedEstimate.industry === DiscriminatorIndustry.HVAC;
      })
    );

    this.hasBreadcrumbs$ = this.stateService.featureDevBreadcrumbs$;

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate.industry !== DiscriminatorIndustry.HVAC;
      })
    );
  }

  onTakeoffToolbarSearch() {
    this.stateService.featureDevRefactorTakeoff$.pipe(take(1)).subscribe((featureDevRefactorTakeoff) => {
      if (featureDevRefactorTakeoff) {
        this.router.navigateByUrl(`${this.URL_ROOT}/library/takeoff`);
      } else {
        this.router.navigateByUrl(`${this.URL_ROOT}/search`);
      }
    });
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

  onTakeoffToolbarHvac() {
    this.router.navigateByUrl(`${this.URL_ROOT}/hvac/takeoff`);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.stateService.featureDevRefactorAssemblyTakeoff$.pipe(take(1)).subscribe((featureDevRefactorAssemblyTakeoff) => {
      if (featureDevRefactorAssemblyTakeoff) {
        this.router.navigateByUrl(`${this.URL_ROOT}/assembly/takeoff`);
      } else {
        this.router.navigateByUrl(`${this.URL_ROOT}/assemblies`);
      }
    });
  }
}
