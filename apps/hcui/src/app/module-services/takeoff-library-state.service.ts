import { Injectable } from '@angular/core';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffLibraryStateService extends HcuiTakeoffLibraryFeatureStateService {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  currency$: Observable<string>;

  constructor(searchConfigFactory: LibraryTakeoffSearchConfigFactory, estimateFacade: EstimatesFacade) {
    super();
    this.searchProviderConfigs$ = searchConfigFactory.getSearchConfigs();

    this.currency$ = estimateFacade.currency$.pipe(
      filter((data) => !!data),
      map((data) => {
        return data.toString();
      })
    );
  }
}
