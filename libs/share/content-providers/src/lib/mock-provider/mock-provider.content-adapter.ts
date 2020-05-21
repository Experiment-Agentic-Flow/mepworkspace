import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { MockProviderService } from './mock-provider.service';
import { mockProviderFilters } from './filters';
import { ContentSearchAdapter } from '../models/content-search-adapter';
import { ContentSearchFilter } from '../models/content-search-filter';

@Injectable({ providedIn: 'root' })
export class MockProviderContentAdapter implements ContentSearchAdapter {

  constructor(private mockProviderService: MockProviderService) { }

  runSearchQuery(searchTerm: string): Observable<any[]> {
    return this.mockProviderService.searchProducts(searchTerm);
  }

  loadSearchFilters(): Observable<ContentSearchFilter[]> {
    return of([
      mockProviderFilters.manufacturersFilter(this.mockProviderService)
    ]);
  }
}
