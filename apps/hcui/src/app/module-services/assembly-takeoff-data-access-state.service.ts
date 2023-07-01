import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class AssemblyTakeoffDataAccessStateService extends AssemblyTakeoffDataAccessStateServiceInterface {
  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;

  constructor(private contentProviderFactory: ContentProviderFactory) {
    super();
    this.contentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
    this.favoritesContentProviders$ = this.contentProviderFactory.favoriteItemsContentProviders$;
    this.libraryContentProviders$ = this.contentProviderFactory.libraryContentProviders$;
  }
}
