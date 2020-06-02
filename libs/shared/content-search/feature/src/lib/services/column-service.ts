import { Observable, throwError } from 'rxjs';
import { Injectable } from '@angular/core';
import { GridColumn } from '../../../../../content-providers/src/lib/models/grid-column.model';
import { map, catchError } from 'rxjs/operators';
import { MockProviderContentAdapter } from '../../../../../content-providers/src/lib/mock-provider/mock-provider.content-adapter';

@Injectable({ providedIn: 'root' })
export class ColumnService {

  constructor(private mockProviderContentAdapter: MockProviderContentAdapter) {
  }

  getGridColumns(): Observable<GridColumn[]> {
    return this.mockProviderContentAdapter.getColumns().pipe(map(v => v), catchError(error => this.handleError('get Grid Columns', error)));
  }

  private handleError(_, error): Observable<any> {
    console.error(error);
    return throwError(error);
  }
}
