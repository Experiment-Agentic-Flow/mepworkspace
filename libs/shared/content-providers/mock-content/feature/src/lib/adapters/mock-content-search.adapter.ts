import { Injectable } from '@angular/core';
import { SharedContentProvidersMockContentFeatureModule } from '../shared-content-providers-mock-content-feature.module';
import { MockContentService } from '@hcworkspace/shared/content-providers/mock-content/data-access';
import { delay } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: SharedContentProvidersMockContentFeatureModule })
export class MockContentSearchAdapter implements ContentSearchProvider {
  paginationMode: 'client'| 'server' = 'client';
  pageSize = 10;

  filterCategoriesSupported = false;

  constructor(private mockContentService: MockContentService) { }
  
  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.mockContentService.searchProducts(searchParams.searchTerm).pipe(delay(2000));
  }
}
