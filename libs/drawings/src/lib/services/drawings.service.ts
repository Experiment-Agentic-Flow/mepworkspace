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

    // tslint:disable-next-line:interface-over-type-literal
    type beginConversion = { convertId: string, fileName: string, userId: string };
    // tslint:disable-next-line:interface-over-type-literal
    type queryConversion = { completed: boolean, failed: boolean };
    // tslint:disable-next-line:interface-over-type-literal
    type uploadDocument = { documentId: string, estimateId: string, scaleId: string };

    const start = (userId) => this.httpClient.post<beginConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert`, { convertId, fileName, userId }); 
    
    const query$ = this.httpClient.get<queryConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert/query/${convertId}`);
    
    const createDocument$ = this.httpClient.put<uploadDocument>(`${this.drawingsConfig.drawingsURI}/document`, { documentId: convertId, estimateId, scaleId: 'fake-scale-id' });
    
    return this.auth.userId$.pipe(
      switchMap(start),
      switchMapTo(interval(1000).pipe(
        concatMap(() => query$), filter((data) => data.completed !== null || data.failed === true))),
      take(1),
      switchMap((data) => data.failed === true ? throwError(new Error('drawing conversion failed')) : of(data)),
      tap((data)=>console.dir(data)),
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

  updateDrawingScale(drawingId: string, newScale: any) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/scale', value: newScale }]);
  }
}
