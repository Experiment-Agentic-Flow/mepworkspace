import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  sessionToken$: Observable<SessionToken>;

  pricingRoute = '/summary/pricing';
  priceResultsRoute = '/summary/pricing/pricing-results';
  menuType = 'Estimates';
  selectedProject$: Observable<ProjectResponse>;
  featureDevBreadcrumbs$: Observable<boolean>;

  constructor(
    navigationFacade: NavigationFacade,
    translocoService: TranslocoService,
    mepAuthenticateFacade: MepAuthenticateFacade,
    licenseFacade: LicenseFacade,
    projectsFacade: ProjectsFacade
  ) {
    super();
    const menuText$ = translocoService.selectTranslateObject('menu');
    this.startingBreadcrumb$ = navigationFacade.title$.pipe(
      withLatestFrom(menuText$),
      map(([title, menuText]) => [
        {
          name: title,
          path: '/summary',
        },
        {
          name: menuText.summary,
          path: '/summary',
        },
      ])
    );
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
    this.selectedProject$ = projectsFacade.selectedProject$;
    this.featureDevBreadcrumbs$ = licenseFacade.featureDevBreadcrumbs$;
  }
}
