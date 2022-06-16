import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/assemblies/feature';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderFactory } from '../services/factories/content-provider.factory'

@Injectable({ providedIn: 'root' })
export class CtuiAssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  constructor(
    private contentProviderFactory: ContentProviderFactory,
  ) {
    super();
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;

  }
}

