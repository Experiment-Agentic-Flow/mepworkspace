import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { Drawing } from '../+state/drawings.reducer';
import { tap, map, withLatestFrom, switchMap, switchMapTo } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { of } from 'rxjs';

@Injectable()
export class DrawingsService {

  constructor(
    private config: DrawingsConfig,
    private httpClient: HttpClient,
    private estmates: EstimatesFacade) { }

  // I can't see where I can select the userId from so for now
  // I'm just using a mock.
  private userid$ = of('some-user-id');

  getDrawingByJob(jobId: string) {
    return this.httpClient.get<{ data: Drawing[] }>(this.config.drawingsURI + '/takeoff/drawing/job/' + jobId)
                          .map(response => response.data);
  }

  convertDrawing(drawingId: string) {
    return this.httpClient
      .post(this.config.drawingsURI + '/takeoff/convert', { drawingId, drawingType: 0 })
      .pipe(
        switchMapTo(this.estmates.selectedEstimates$.pipe(withLatestFrom(this.userid$))),
        switchMap(([selectedEstimate, userId]) => this.httpClient.post(
          this.config.drawingsURI + '/conversion/convert/begin',
          {
            drawingId,
            jobId: selectedEstimate.id,
            userId
          })
        )
      );
    
  }
}