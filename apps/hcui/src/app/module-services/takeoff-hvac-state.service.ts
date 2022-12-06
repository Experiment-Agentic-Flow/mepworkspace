import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffHvacStateService extends StateService{
  hvacContentProviders$: Observable<ContentProvider[]>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
  ) {
    super();
    this.hvacContentProviders$ = this.contentProviderFactory.hvacContentProviders$;
  }

}
