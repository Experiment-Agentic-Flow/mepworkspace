import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffAssembliesFeatureStateService extends TakeoffAssembliesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  currency$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  favoritesSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  featureSaveEditedAssembly$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;

  constructor(
    private assembliesTakeoffSearchConfigFactory: AssembliesTakeoffSearchConfigFactory,
    private estimateFacade: HcuiEstimatesFacade,
    private libraryTakeoffSearchConfigFactory: LibraryTakeoffSearchConfigFactory,
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade
  ) {
    super();
    this.searchProviderConfigs$ = this.assembliesTakeoffSearchConfigFactory.getSearchConfigs();
    this.currency$ = this.estimateFacade.currency$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.librarySearchProviderConfigs$ = this.libraryTakeoffSearchConfigFactory.getSearchConfigs();
    this.favoritesSearchProviderConfigs$ = this.contentProviderFactory.takeoffAssemblyFavoritesContentProviders$.pipe(
      map((providers) => providers.map((provider) => provider.contentSearchConfig))
    );
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.featureSaveEditedAssembly$ = this.licenseFacade.featureDevSaveEditedAssembly$
  }
}
