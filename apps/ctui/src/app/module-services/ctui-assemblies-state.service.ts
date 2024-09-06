import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map, Observable, of } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class CtuiAssembliesStateService extends StateService {
  contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();

    this.contentSearchProvidersConfig$ = this.contentProviderFactory.contentProviders$.pipe(
      map((providers) =>
        providers
          .filter(
            (provider) => provider.providerKey !== Catalog.ItemLibrary && provider.providerKey !== Catalog.Assemblies
          )
          .map((provider) => provider.contentSearchConfig)
      )
    );
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.accessCraftTableEnabled$ = of(true);
    this.isAssembliesTakeoffEnabled$ = of(false);
  }
}
