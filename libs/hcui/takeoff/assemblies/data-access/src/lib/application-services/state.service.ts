import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class AssemblyTakeoffDataAccessStateServiceInterface {
  // HON-23753 - Consolidate into single list of providers
  abstract assembliesContentProviders$: Observable<ContentProvider[]>;
  abstract favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  abstract libraryContentProviders$: Observable<ContentProvider[]>;
}
