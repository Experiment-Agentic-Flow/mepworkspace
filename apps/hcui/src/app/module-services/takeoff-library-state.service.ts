import { Injectable } from '@angular/core';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffLibraryStateService extends HcuiTakeoffLibraryFeatureStateService {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(searchConfigFactory: LibraryTakeoffSearchConfigFactory) {
    super();
    this.searchProviderConfigs$ = searchConfigFactory.getSearchConfigs();
  }
}
