import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsSearchProvider implements ContentSearchProvider {
  constructor(private luckinsSearchService: LuckinsSearchService) {}

  pageSize = 5;

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.luckinsSearchService.search({searchWords: searchParams.searchTerm}).pipe(map(results => results.slice(0, this.pageSize)));
  }
}
