import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { AssembliesSearchConfigFactory } from '../services/factories/assemblies-search-config.factory';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  constructor(
    private contentProviderFactory: AssembliesSearchConfigFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();

    this.contentSearchProvidersConfig$ = this.contentProviderFactory.getSearchConfigs();
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.isAssembliesTakeoffEnabled$ = of(false);
  }
}
