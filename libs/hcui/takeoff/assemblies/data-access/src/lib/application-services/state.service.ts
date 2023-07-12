import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class AssemblyTakeoffDataAccessStateServiceInterface {
  abstract assembliesContentProviders$: Observable<ContentProvider[]>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract libraryContentProviders$: Observable<ContentProvider[]>;
  abstract allContentProviders$: Observable<ContentProvider[]>;
}
