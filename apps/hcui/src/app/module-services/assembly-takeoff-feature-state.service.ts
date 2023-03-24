import { Injectable } from '@angular/core';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffAssembliesFeatureStateService extends TakeoffAssembliesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(private assembliesTakeoffSearchConfigFactory: AssembliesTakeoffSearchConfigFactory) {
    super();
    this.searchProviderConfigs$ = this.assembliesTakeoffSearchConfigFactory.getSearchConfigs();
  }
}
