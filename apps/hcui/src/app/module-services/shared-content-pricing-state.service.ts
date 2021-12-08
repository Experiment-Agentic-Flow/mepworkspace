import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  sessionToken$: Observable<SessionToken>;

  contentPricingSignalrURI = environment.contentPricingSignalrURI;
  pricingRoute = '/summary/pricing';
  priceResultsRoute = '/summary/pricing/pricing-results';

  constructor(
    navigationFacade: NavigationFacade,
    translocoService: TranslocoService,
    mepAuthenticateFacade: MepAuthenticateFacade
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
  }
}
