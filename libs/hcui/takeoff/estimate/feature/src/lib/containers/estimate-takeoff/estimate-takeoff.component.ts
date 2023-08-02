import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

@Component({
  selector: 'mep-estimate-takeoff',
  templateUrl: './estimate-takeoff.component.html',
  styleUrls: ['./estimate-takeoff.component.scss'],
})
export class EstimateTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isDestroyed$ = new Subject<void>();

  URL_ROOT = '/estimate-takeoff';
  activeToolbarItem = ToolbarOptions.AuditTrail;
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  hasBreadcrumbs$: Observable<boolean>;

  constructor(private router: Router, private stateService: StateService, private customItemTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit() {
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

    this.hasBreadcrumbs$ = this.stateService.featureDevBreadcrumbs$;

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      filter(([hvacIndustryEnabled, selectedEstimate]) => Boolean(selectedEstimate)),
      takeUntil(this.isDestroyed$),
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate.industry !== DiscriminatorIndustry.HVAC;
      })
    );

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
    this.stateService.featureDevRefactorTakeoff$.pipe(take(1)).subscribe((featureDevRefactorTakeoff) => {
      if (featureDevRefactorTakeoff) {
        this.router.navigateByUrl(`${this.URL_ROOT}/library/library-takeoff`);
      } else {
        this.router.navigateByUrl(`${this.URL_ROOT}/search`);
      }
    });
  }

  onTakeoffToolbarCustomItem() {
    this.stateService.featureDevRefactorCustomTakeoff$.pipe(take(1)).subscribe((featureDevRefactorCustomTakeoff) => {
      if (featureDevRefactorCustomTakeoff) {
        this.router.navigateByUrl(`${this.URL_ROOT}/custom-items/customtakeoff`);
      } else {
        this.router.navigateByUrl(`${this.URL_ROOT}/custom-item`);
      }
    });
  }

  onTakeoffToolbarAuditTrail() {
    this.router.navigateByUrl(`${this.URL_ROOT}/audit-trail`);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.stateService.featureRefactorFavoriteTakeoff$.pipe(take(1)).subscribe((favoriteTakeoffRefactor) => {
      if (favoriteTakeoffRefactor) {
        this.router.navigateByUrl(`${this.URL_ROOT}/favorite/favorite-takeoff`);
      } else {
        this.router.navigateByUrl(`${this.URL_ROOT}/favorites`);
      }
    });
  }

  onTakeoffToolbarHvac() {
    this.router.navigateByUrl(`${this.URL_ROOT}/hvac/takeoff`);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.stateService.featureDevRefactorAssemblyTakeoff$
      .pipe(take(1))
      .subscribe((featureDevRefactorAssemblyTakeoff) => {
        if (featureDevRefactorAssemblyTakeoff) {
          this.router.navigateByUrl(`${this.URL_ROOT}/assembly/assemblytakeoff`);
        } else {
          this.router.navigateByUrl(`${this.URL_ROOT}/assemblies`);
        }
      });
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
