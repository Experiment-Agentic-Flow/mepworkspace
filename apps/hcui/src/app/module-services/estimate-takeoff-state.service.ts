import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService {
  contentProviders$: Observable<ContentProviderConfig[]>;

  constructor(private contentProviderFactory: ContentProviderFactory) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
  }
}
