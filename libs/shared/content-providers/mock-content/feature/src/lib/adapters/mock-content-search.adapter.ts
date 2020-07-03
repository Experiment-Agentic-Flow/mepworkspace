import { Injectable } from '@angular/core';
import { ContentSearchProvider, SearchParams, PagedSearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersMockContentFeatureModule } from '../shared-content-providers-mock-content-feature.module';
import { MockContentService } from '@hcworkspace/shared/content-providers/mock-content/data-access';
import { delay } from 'rxjs/operators';

@Injectable({ providedIn: SharedContentProvidersMockContentFeatureModule })
export class MockContentSearchAdapter implements ContentSearchProvider {
  constructor(private mockContentService: MockContentService) { }

  runSearchQuery(searchParams: SearchParams) {
    return this.mockContentService.searchProducts(searchParams.searchTerm).pipe(delay(2000));
  }

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams) {
    return undefined;
  }
}
