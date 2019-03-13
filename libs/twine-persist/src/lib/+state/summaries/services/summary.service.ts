import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Summary } from '../models/summary';

@Injectable({
  providedIn: 'root'
})
export class SummaryService {

  constructor() { }

  getAllSummaries(): Observable<Summary[]> {
    // return this.httpClient
    //   .get(this.env.closeoutUrl + '/labor' + estimateId)
    //   .pipe(catchError(this.handleError('getLaborTotals', [])));

    return of(this.getMockSummaries());
  }

  private getMockSummaries() {
    const equipment: Array<Summary> = [
      {
        id: 'mockId1',
        name: 'Summary 1'
      },
      {
        id: 'mockId2',
        name: 'Summary 2'
      }
    ];
    return equipment;
  }
}
