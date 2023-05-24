import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffAssembliesFeatureStateService extends TakeoffAssembliesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  currency$: Observable<string>;

  constructor(
    private assembliesTakeoffSearchConfigFactory: AssembliesTakeoffSearchConfigFactory,
    private estimateFacade: HcuiEstimatesFacade
    ) {
    super();
    this.searchProviderConfigs$ = this.assembliesTakeoffSearchConfigFactory.getSearchConfigs();
    this.currency$ = this.estimateFacade.currency$;
  }
}
