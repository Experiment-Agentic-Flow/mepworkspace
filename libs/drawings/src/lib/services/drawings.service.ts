import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { map, withLatestFrom, switchMap, switchMapTo, mapTo, last, takeWhile, take, concatMap, filter, tap } from 'rxjs/operators';
import { Observable, interval } from 'rxjs';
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
      concatMap(selectedEstimateId => this.httpClient.get<{ data: Drawing[] }>(`${this.drawingsConfig.drawingsURI}/list/${selectedEstimateId}`)),
      map(response => response.data.filter(drawing => !(Boolean(drawing.deleted))))
    )
  };

  convertDrawingX(convertId: string, fileName: string) {
    return this.auth.userId$.pipe(
      switchMap(userId => this.httpClient
        .post(this.drawingsConfig.drawingsConvertURI , <Conversion>{ convertId, fileName, userId })));
    
      // .pipe(
      //   switchMap((convertId) => this.httpClient
      //     .post(
      //       this.drawingsConfig.drawingsURI + '/conversion/convert/begin',
      //       {
      //         drawingId,
      //         jobId: selectedEstimateId,
      //         userId,
      //         fileName: filename,
      //         colorize: true,
      //         dpi: 150,
      //         incomingFormat: "pdf",
      //         outputFormat: "png",
      //         pageToConvert: null
      //       }
      //     )
      //     .pipe(mapTo(selectedEstimateId))
      //   ),
      //   switchMap(jobId => interval(1000).pipe(
      //     switchMapTo(this.httpClient
      //       .post<{ id: string }[]>(
      //         this.drawingsConfig.drawingsURI + '/conversion/convert/query/job',
      //         { includeOnlyPending: true, jobId }
      //       )
      //     ),
      //     map(queryResponse => ({ jobId, finished: !queryResponse.some(v => v.id === drawingId) }))
      //   )),
      //   takeWhile(v => !v.finished),
      //   last(),
      //   map(v => v.jobId)
      // );

  convertDrawing(drawingId: string, filename: string) {
    return this.httpClient
      .post(this.drawingsConfig.drawingsURI + '/takeoff/convert', { drawingId, drawingType: 0 })
      .pipe(
        switchMapTo(this.store.select(this.drawingsConfig.getSelectedEstimateId).pipe(take(1), withLatestFrom(this.auth.userId$))),
        switchMap(([selectedEstimateId, userId]) => this.httpClient
          .post(
            this.drawingsConfig.drawingsURI + '/conversion/convert/begin',
            {
              drawingId,
              jobId: selectedEstimateId,
              userId,
              fileName: filename,
              colorize: true,
              dpi: 150,
              incomingFormat: "pdf",
              outputFormat: "png",
              pageToConvert: null
            }
          )
          .pipe(mapTo(selectedEstimateId))
        ),
        switchMap(jobId => interval(1000)
          .pipe(
            switchMapTo(this.httpClient.post<{ id: string }[]>(this.drawingsConfig.drawingsURI + '/conversion/convert/query/job', { includeOnlyPending: true, jobId })),
            map(queryResponse => ({ jobId, finished: !queryResponse.some(v => v.id === drawingId) }))
          )
        ),
        takeWhile(v => !v.finished),
        last(),
        map(v => v.jobId)
      );
  }

  deleteDrawing(drawingId: string) {
    return this.httpClient.delete
      (`${this.drawingsConfig.drawingsURI}/takeoff/drawing/${drawingId}`);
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
