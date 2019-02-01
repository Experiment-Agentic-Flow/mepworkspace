import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { map, withLatestFrom, switchMap, switchMapTo, mapTo, last, takeWhile, take, concatMap, filter, tap, retryWhen, repeatWhen, repeat, delay, takeUntil, catchError, takeLast } from 'rxjs/operators';
import { Observable, interval, of, throwError } from 'rxjs';
import { Store } from '@ngrx/store';
import { Drawing } from '../models/drawing-model';
import { Conversion } from '../models/conversion-model';
import { AuthFacade } from '@hcworkspace/persist';

@Injectable()
export class DrawingsService {

  constructor(
    private drawingsConfig: DrawingsConfig,
    private httpClient: HttpClient,
    private store: Store<any>,
    private auth: AuthFacade) { }

  getDrawingsForEstimate(): Observable<Drawing[]> {
    return this.store.select(this.drawingsConfig.getSelectedEstimateId).pipe(
      filter(estimateId => estimateId !== undefined),
      take(1),
      concatMap(selectedEstimateId =>
        this.httpClient.get< Drawing[] >(`${this.drawingsConfig.drawingsURI}/drawing/list/${selectedEstimateId}`)))
  };

  convertDrawing(convertId: string, fileName: string, estimateId: string) {

    
    const start = (userId) => { 
      const conversion = { convertId, fileName, userId };
      console.log(`conv: ${JSON.stringify(conversion)}`);
      return this.httpClient.post<{ convertId: string, fileName: string, userId: string }>(`${this.drawingsConfig.drawingsConvertURI}/convert`,conversion)
    };
    
    const query$ = this.httpClient.get<{ completed: boolean, failed: boolean }>(`${this.drawingsConfig.drawingsConvertURI}/convert/query/${convertId}`);
    
    const createDocument$ = this.httpClient.put(`${this.drawingsConfig.drawingsURI}/document`, { documentId: convertId, estimateId, scaleId: '' });
    
    return this.auth.userId$.pipe(
      tap(()=>console.log('auth id emitted')),
      switchMap(start),
      tap((response) => console.dir(response, `response`)),
      switchMapTo(interval(1000).pipe(
        tap(()=>console.log(`querying with convert id ${convertId}`)),
        concatMap(() => query$), filter((data) => data.completed === true || data.failed === true))),
      take(1),
      switchMap((data) => data.failed === true ? throwError(new Error('drawing conversion failed')) : of(data)),
      switchMapTo(createDocument$));
  }


  deleteDrawing(drawingId: string) {
    return this.httpClient.delete
      (`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`);
  }

  updateDrawingName(drawingId: string, newName: string) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/name', value: newName }]);
  }

  updateDrawingOrder(drawingId: string, newOrder: number) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/takeoff/drawing/${drawingId}`,
      [{ op: 'replace', path: '/order', value: newOrder }]);
  }

  updateDrawingScale(drawingId: string, newScale: any) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/scale', value: newScale }]);
  }
}
