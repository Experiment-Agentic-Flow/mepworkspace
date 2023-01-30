import { Injectable } from '@angular/core';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffLibraryStateService extends HcuiTakeoffLibraryFeatureStateService {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(private contentProviderFactory: ContentProviderFactory) {
    super();
    this.searchProviderConfigs$ = this.contentProviderFactory.searchProviderConfigs$;
  }
}
