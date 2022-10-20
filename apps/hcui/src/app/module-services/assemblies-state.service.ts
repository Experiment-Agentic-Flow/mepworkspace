import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/shared/assemblies/feature';
// import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';
import { CustomerFacade } from '@hcworkspace/hcui/hcui-license/data-access';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;

  constructor(
    private contentProviderFactory: AssembliesContentProviderFactory,
    private customerFacade: CustomerFacade
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
  }
}

