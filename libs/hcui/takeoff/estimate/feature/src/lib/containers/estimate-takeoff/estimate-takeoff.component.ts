import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
  providers: [TakeoffPanelFacade]
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isDestroyed$ = new Subject<void>();

  URL_ROOT = '/estimate-takeoff';
  activeToolbarItem = ToolbarOptions.AuditTrail;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  disableTakeoff = false;
  isSaveEditedAssembliesEnabled: boolean;

  constructor(
    private router: Router,
    private stateService: StateService,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private takeoffPanelFacade: TakeoffPanelFacade,
  ) {}

  ngOnInit() {
    this.takeoffPanelFacade.isTakeoffPanelOpenForEdit$.pipe(
      takeUntil(this.isDestroyed$)).subscribe((isTakeoffPanelOpenForEdit) => {
        this.disableTakeoff = isTakeoffPanelOpenForEdit;
    });

    this.showHvacTakeoff$ = combineLatest([
      this.stateService.hvacIndustryEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([hvacIndustryEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntil(this.isDestroyed$),
      map(([hvacIndustryEnabled, selectedEstimate]) => {
        return hvacIndustryEnabled && selectedEstimate.industry === DiscriminatorIndustry.HVAC;
      })
    );

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([isAssembliesTakeoffEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntil(this.isDestroyed$),
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate.industry !== DiscriminatorIndustry.HVAC;
      })
    );

    this.showEstimateAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
      this.stateService.featureDevEditAssemblyAfterTO$,      
    ]).pipe(
      filter(([isAssembliesTakeoffEnabled, selectedEstimate, featureDevEditAssemblyAfterTO]) => Boolean(selectedEstimate)),
      takeUntil(this.isDestroyed$),
      map(([isAssembliesTakeoffEnabled, selectedEstimate, featureDevEditAssemblyAfterTO]) => {
        return isAssembliesTakeoffEnabled && featureDevEditAssemblyAfterTO;
      })
    );

    this.stateService.featureSaveEditedAssembly$.pipe(take(1)).subscribe((feature) => this.isSaveEditedAssembliesEnabled = feature);

    this.setActiveToolbarItem(this.router.url);
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((event: NavigationEnd) => {
        this.setActiveToolbarItem(event.url);
      });
  }

  private setActiveToolbarItem(routerUrl: string) {
    const urlArray = routerUrl.split('/');
    const lastUrlPath = urlArray.pop();
    const lastButOneUrlPath = urlArray.pop();

    switch (lastButOneUrlPath) {
      case 'assembly':
        this.activeToolbarItem = ToolbarOptions.Assemblies;
        break;
        
      case 'estimate-assemblies':
        this.activeToolbarItem = ToolbarOptions.EstimateAssemblies;
        break;

      case 'hvac':
        this.activeToolbarItem = ToolbarOptions.HVAC;
        break;

      case 'library':
        this.activeToolbarItem = ToolbarOptions.Search;
        break;

      case 'custom-items':
        this.activeToolbarItem = ToolbarOptions.CustomItem;
        break;

      default:
        this.activeToolbarItem = <ToolbarOptions>lastUrlPath;
    }
  }

  onTakeoffToolbarSearch() {
    this.router.navigateByUrl(`${this.URL_ROOT}/library/library-takeoff`);
  }

  onTakeoffToolbarCustomItem() {
    this.router.navigateByUrl(`${this.URL_ROOT}/custom-items/customtakeoff`);
  }

  onTakeoffToolbarAuditTrail() {
    this.router.navigateByUrl(`${this.URL_ROOT}/audit-trail`);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/favorite/favorite-takeoff`);
  }

  onTakeoffToolbarHvac() {
    this.router.navigateByUrl(`${this.URL_ROOT}/hvac/takeoff`);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/assembly/assemblytakeoff`);
  }

  onTakeoffToolbarEstimateAssembliesTakeoff() {
    this.router.navigateByUrl(`${this.URL_ROOT}/estimate-assemblies/estimate-assemblies-takeoff`);
  }  

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
