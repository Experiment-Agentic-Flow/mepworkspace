import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { ContentSearchProvider } from '../../../../content-search/data-access/src/lib/models/content-search-provider';
import { MockProviderService } from './mock-provider.service';

@Injectable({ providedIn: 'root' })
export class MockProviderContentAdapter implements ContentSearchProvider {

  constructor(private mockProviderService: MockProviderService) { }

  runSearchQuery(searchTerm: string): Observable<any[]> {
    return this.mockProviderService.searchProducts(searchTerm);
  }
}
