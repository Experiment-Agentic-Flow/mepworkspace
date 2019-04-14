import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { switchMap, switchMapTo, take, concatMap, filter, tap, concatMapTo } from 'rxjs/operators';
import { Observable, interval, of, throwError, empty } from 'rxjs';
import { Store } from '@ngrx/store';
import { Drawing } from '../models/drawing-model';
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

    fileName = fileName.replace(/\.pdf$/i, '');

    // tslint:disable-next-line:interface-over-type-literal
    type beginConversion = { convertId: string, fileName: string, userId: string };
    // tslint:disable-next-line:interface-over-type-literal
    type queryConversion = { completed: boolean, failed: boolean };
    // tslint:disable-next-line:interface-over-type-literal
    type uploadDocument = { documentId: string, estimateId: string, scaleId: string };

    const createDocument$ = this.httpClient.put<uploadDocument>(`${this.drawingsConfig.drawingsURI}/document`, { documentId: convertId, estimateId, scaleId: 'Not Set' });

    const beginConvert = (userId) => this.httpClient.post<beginConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert`, { convertId, fileName, userId });

    const query$ = this.httpClient.get<queryConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert/query/${convertId}`);

    return createDocument$.pipe(
      switchMapTo(this.auth.userId$),
      switchMap(beginConvert),
      switchMapTo(interval(1000).pipe(
        concatMapTo(query$),
        filter((data) => data.completed !== null || data.failed === true)
      )),
      take(1),
      switchMap((data) => data.failed === true ? throwError(new Error('drawing conversion failed')) : of(true)))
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
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/order', value: newOrder }]);
  }

  updateDrawingScale(drawingId: string, newScale: any) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/scaleId', value: newScale }]);
  }

  updateDrawingRotation(drawingId: string, rotation: any) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/rotation', value: rotation }]);
  }
}
