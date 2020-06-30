import { Injectable } from '@angular/core';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { Observable } from 'rxjs';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsSearchProvider implements ContentSearchProvider {
  constructor(private searchService: LuckinsSearchService) { }

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.searchService.getContentData({ searchWords: searchParams.searchTerm }).pipe(
    );
  }
}
