import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { MockProviderService } from './mock-provider.service';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: 'root' })
export class MockProviderContentAdapter implements ContentSearchProvider {

  constructor(private mockProviderService: MockProviderService) { }

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.mockProviderService.searchProducts(searchParams.searchTerm);
  }
}
