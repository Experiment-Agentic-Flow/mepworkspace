import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { AssembliesSearchConfigFactory } from '../services/factories/assemblies-search-config.factory';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;
  selectedCustomerId$: Observable<string>;
  constructor(
    private contentProviderFactory: AssembliesSearchConfigFactory,
    private customerFacade: CustomerFacade,
  ) {
    super();

    this.contentSearchProvidersConfig$ = this.contentProviderFactory.getSearchConfigs();
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
  }
}
