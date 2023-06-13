import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffAssembliesFeatureStateService extends TakeoffAssembliesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  currency$: Observable<string>;
  librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
 
  constructor(
    private assembliesTakeoffSearchConfigFactory: AssembliesTakeoffSearchConfigFactory,
    private estimateFacade: HcuiEstimatesFacade,
    private libraryTakeoffSearchConfigFactory: LibraryTakeoffSearchConfigFactory,
    private contentProviderFactory: ContentProviderFactory
    ) {
    super();
    this.searchProviderConfigs$ = this.assembliesTakeoffSearchConfigFactory.getSearchConfigs();
    this.currency$ = this.estimateFacade.currency$;
    this.librarySearchProviderConfigs$ = this.libraryTakeoffSearchConfigFactory.getSearchConfigs();
    this.favoritesContentProviders$ = this.contentProviderFactory.takeoffAssemblyFavoritesContentProviders$;
  }
}
