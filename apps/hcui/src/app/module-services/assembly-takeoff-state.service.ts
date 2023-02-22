import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TakeoffAssembliesStateService as TakeoffAssembliesStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class TakeoffAssembliesStateService extends TakeoffAssembliesStateServiceInterface {
  assembliesContentProviders$: Observable<ContentProvider[]>;

  constructor(private contentProviderFactory: ContentProviderFactory) {
    super();
    this.assembliesContentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
  }
}
