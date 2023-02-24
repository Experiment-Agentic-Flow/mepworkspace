import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { StateService } from '@hcworkspace/shared/application/navigation/feature';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from './../menu/menu-config-factory';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable({ providedIn: 'root' })
export class NavigationStateService implements StateService {
  isAuthenticated$: Observable<boolean>;
  canSignOut$: Observable<boolean>;
  userName$: Observable<string>;
  companyName$: Observable<string>;
  showMyTrimbleAccountMenuLink$: Observable<boolean>;
  myTrimbleAccountURI$: Observable<string>;
  menuOptions$: Observable<MenuOptions>;
  headerText$: Observable<string>;
  featureDevBreadcrumbs$: Observable<boolean>;

  //using v2 licensing + application settings for hcui, should provided v3 for sxui or other new apps
  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private menuConfigFactory: MenuConfigFactory,
    private navigationFacade: NavigationFacade,
    private estimateFacade: EstimatesFacade,
    private mepFeatureService: MepFeatureService
  ) {
    const featureFlagData$ = licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;

    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.canSignOut$ = this.mepAuthenticationFacade.hasIdToken$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.showMyTrimbleAccountMenuLink$ = of(Boolean(environment.lmpURI));

    this.myTrimbleAccountURI$ = combineLatest([
      this.licenseFacade.isEmsV4$,
      this.licenseFacade.license$,
    ]).pipe(map(([isEmsV4, license]) => {
      let myTrimbleURI = environment.lmpURI;
      if (license.licenseType == LicenseType.EmsPooled) {
        return myTrimbleURI;
      }

      if(isEmsV4){
        myTrimbleURI = environment.myTrimbleURI;
      }
      return myTrimbleURI;
    }));

    this.menuOptions$ = combineLatest([
      this.navigationFacade.menuType$,
      this.navigationFacade.isMenuTypeLoaded$,
      this.isAuthenticated$,
    ]).pipe(
      filter(([menuType, isLoaded, isAuthenticated]) => menuType && isLoaded && isAuthenticated),
      switchMap(([menuType]) => {
        return this.menuConfigFactory.getMenuOptions(menuType);
      })
    );

    this.headerText$ = combineLatest([this.navigationFacade.title$, this.estimateFacade.selectedSubJob$]).pipe(
      map(([title, selectedSubJob]) => {
        const subJobName = selectedSubJob?.name;
        return subJobName && title
          ? this.stringTruncate(title) + ' - ' + this.stringTruncate(subJobName)
          : this.stringTruncate(title);
      })
    );
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }

  getHeaderIcon() {
    return '../assets/images/LiveCountLogo.svg';
  }

  stringTruncate(inputString: string) {
    return inputString?.length > 60 ? inputString.substr(0, 60) + '...' : inputString;
  }
}
