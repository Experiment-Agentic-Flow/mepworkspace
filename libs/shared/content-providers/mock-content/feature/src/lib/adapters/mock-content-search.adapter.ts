import { Injectable } from '@angular/core';
import { SharedContentProvidersMockContentFeatureModule } from '../shared-content-providers-mock-content-feature.module';
import { MockContentService } from '@hcworkspace/shared/content-providers/mock-content/data-access';
import { delay, map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ContentSearchProvider, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: SharedContentProvidersMockContentFeatureModule })
export class MockContentSearchAdapter implements ContentSearchProvider {
  paginationMode: 'client'| 'server' = 'client';
  filterCategoriesSupported = false;
  providerType = "MockContentSearchAdapter"

  constructor(private mockContentService: MockContentService) { }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return this.mockContentService.searchProducts(searchParams.searchTerm).pipe(
      delay(2000),
      map(products => ({ data: products}))
    );
  }
}
