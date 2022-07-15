import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/assemblies/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderFactory } from '../services/factories/content-provider.factory'
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

@Injectable({ providedIn: 'root' })
export class CtuiAssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private customerFacade: CustomerFacade
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
  }
}

