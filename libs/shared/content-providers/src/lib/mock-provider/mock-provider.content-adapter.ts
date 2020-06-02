import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { ContentSearchProvider } from '../../../../content-search/data-access/src/lib/models/content-search-provider';
import { MockProviderService } from './mock-provider.service';
import { GridColumn } from '../models/grid-column.model';

@Injectable({ providedIn: 'root' })
export class MockProviderContentAdapter implements ContentSearchProvider {

  constructor(private mockProviderService: MockProviderService) { }

  getColumns(): Observable<GridColumn[]> {
    return of([
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number'
      },
      {
        dataField: 'description',
        caption: 'Description'
      },
      {
        dataField: 'size',
        caption: 'Size'
      },
      {
        dataField: 'finish',
        caption: 'Finish'
      },
      {
        dataField: 'price',
        caption: 'Price'
      },
      {
        dataField: 'per',
        caption: 'Per'
      }
    ]);
  }

  runSearchQuery(searchTerm: string): Observable<any[]> {
    return this.mockProviderService.searchProducts(searchTerm);
  }
}
