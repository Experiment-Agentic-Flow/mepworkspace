import { Injectable } from '@angular/core';
import { HttpClient, JsonpClientBackend } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { Drawing } from '../+state/drawings.reducer';

import { tap, map, withLatestFrom, switchMap, switchMapTo, expand, mapTo, scan, last, take, delay, takeWhile } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { of, empty, interval } from 'rxjs';
import { AuthFacade } from '@hcworkspace/authenticate';

import { Observable } from 'rxjs';


@Injectable()
export class DrawingsService {

  constructor(
    private config: DrawingsConfig,
    private httpClient: HttpClient,
    private estmates: EstimatesFacade,
    private auth: AuthFacade) { }


  getDrawingForEstimate(estimateId: string) : Observable<Drawing[]> {
    return this.httpClient.get<{ data: Drawing[] }>(this.config.drawingsURI + "/takeoff/drawing/job/" + estimateId)
                          .map(response => response.data);
  }

  convertDrawing(drawingId: string, filename: string) {
    return this.httpClient
      .post(this.config.drawingsURI + '/takeoff/convert', { drawingId, drawingType: 0 })
      .pipe(
        switchMapTo(this.estmates.selectedEstimates$.pipe(withLatestFrom(this.auth.userId$))),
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
            .post<any[]>(
              this.config.drawingsURI + '/conversion/convert/query/job',
              { includeOnlyPending: true, jobId }
            )
          ),
          map(queryResponse => ({ jobId, finished: queryResponse.length === 0 }))
        )),
        takeWhile(v => !v.finished),
        last(),
        map(v => v.jobId)
      );
  }
}

interface ResponseWithJobId {
  jobId: string;
}