import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class AssemblyTakeoffDataAccessStateService extends AssemblyTakeoffDataAccessStateServiceInterface {
  assembliesContentProviders$: Observable<ContentProvider[]>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;
  allContentProviders$: Observable<ContentProvider[]>;

  constructor(private contentProviderFactory: ContentProviderFactory) {
    super();
    this.assembliesContentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
    this.favoriteItemsContentProviders$ = this.contentProviderFactory.takeoffAssemblyFavoritesContentProviders$;
    this.libraryContentProviders$ = this.contentProviderFactory.libraryContentProviders$;
    this.allContentProviders$ = this.contentProviderFactory.contentProviders$;
  }
}
