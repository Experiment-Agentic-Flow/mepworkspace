import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { Drawing } from '../+state/drawings.reducer';
import { map, withLatestFrom, switchMap, switchMapTo, mapTo, last, takeWhile } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/persist';
import { AuthFacade } from '@hcworkspace/authenticate';
import { Observable, interval } from 'rxjs';


@Injectable()
export class DrawingsService {

  constructor(
    private config: DrawingsConfig,
    private httpClient: HttpClient,
    private estimates: EstimatesFacade,
    private auth: AuthFacade) { }

  getDrawingsForEstimate(estimateId: string) : Observable<Drawing[]> {
    return this.httpClient.get<{ data: Drawing[] }>(this.config.drawingsURI + "/takeoff/drawing/job/" + estimateId)
                          .pipe(map(response => response.data));
  }

  convertDrawing(drawingId: string, filename: string) {
    return this.httpClient
      .post(this.config.drawingsURI + '/takeoff/convert', { drawingId, drawingType: 0 })
      .pipe(
        switchMapTo(this.estimates.selectedEstimates$.pipe(withLatestFrom(this.auth.userId$))),
        switchMap(([selectedEstimate, userId]) => this.httpClient
          .post(
            this.config.drawingsURI + '/conversion/convert/begin',
            {
              drawingId,
              jobId: selectedEstimate.id,
              userId,
              fileName: filename,
              colorize: true,
              dpi: 150,
              incomingFormat: "pdf",
              outputFormat: "png",
              pageToConvert: null
            }
          )
          .pipe(mapTo(selectedEstimate.id))
        ),
        switchMap(jobId => interval(1000).pipe(
          switchMapTo(this.httpClient
            .post<{ id: string }[]>(
              this.config.drawingsURI + '/conversion/convert/query/job',
              { includeOnlyPending: true, jobId }
            )
          ),
          map(queryResponse => ({ jobId, finished: !queryResponse.some(v => v.id === drawingId) }))
        )),
        takeWhile(v => !v.finished),
        last(),
        map(v => v.jobId)
      );
  }

  updateDrawingName(drawingId: string, newName: string) {
    return this.httpClient.patch(
      `${this.config.drawingsURI}/takeoff/drawing/${drawingId}`,
      [{ op: 'replace', path: '/name', value: newName }]);
  }

  updateDrawingScale(drawingId: string, newScale: any) {
    return this.httpClient.patch(
      `${this.config.drawingsURI}/takeoff/drawing/${drawingId}`,
      [{ op: 'replace', path: '/scale', value: newScale }]);
  }
}
