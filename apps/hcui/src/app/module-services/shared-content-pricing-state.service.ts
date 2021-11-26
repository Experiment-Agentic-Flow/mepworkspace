import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  myDistributors$: Observable<Distributor[]>;
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  pricingRoute = '/summary/pricing';
  priceResultsRoute = '/summary/pricing/pricing-results'

  constructor(
    private distributorManagementFacade: DistributorManagementFacade,
    navigationFacade: NavigationFacade,
    translocoService: TranslocoService
  ) {
    super();
    this.myDistributors$ = distributorManagementFacade.myDistributors$;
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
  }

  loadMyDistributors() {
    this.distributorManagementFacade.loadMyDistributors();
  }
}
