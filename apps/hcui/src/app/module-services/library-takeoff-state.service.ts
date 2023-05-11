import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/library/data-access';
import { Observable } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';

@Injectable({ providedIn: 'root' })
export class LibraryTakeoffStateService extends LibraryTakeoffDataAccessStateService {
  contentProviders$: Observable<ContentProvider[]>;

  constructor(private contentProviderFactory: ContentProviderFactory) {
    super();

    this.contentProviders$ = this.contentProviderFactory.libraryTakeoffProviders$;
  }
}
