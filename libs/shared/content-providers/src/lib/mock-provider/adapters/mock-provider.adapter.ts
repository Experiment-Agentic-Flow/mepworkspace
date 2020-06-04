import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { MockProviderModule } from '../mock-provider.module';
import { MockProviderService } from '../services/mock-provider.service';

@Injectable({ providedIn: MockProviderModule })
export class MockProviderAdapter implements ContentSearchProvider {

  constructor(private mockProviderService: MockProviderService) { }

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return this.mockProviderService.searchProducts(searchParams.searchTerm);
  }
}
