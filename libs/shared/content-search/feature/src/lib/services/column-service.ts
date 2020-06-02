import { Observable, throwError } from 'rxjs';
import { Injectable } from '@angular/core';
import { GridColumn } from '../models/grid-column.model';
import { map, catchError } from 'rxjs/operators';

//!!!TODO: Drop HC dependancy...
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({ providedIn: 'root' })
export class ColumnService {

  constructor(private luckinsSearchService: LuckinsSearchService, private logsFacade: LogsFacade) { 
  }

  getGridColumns(): Observable<GridColumn[]> {
    //!!!TODO: Check for other providers for US, etc.
    return this.luckinsSearchService.getColumns().pipe(map(v => v), catchError(error => this.handleError('get Grid Columns', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
