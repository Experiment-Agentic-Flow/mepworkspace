import { Injectable } from '@angular/core';
import { HttpClient, JsonpClientBackend } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { Drawing } from '../+state/drawings.reducer';
<<<<<<< HEAD
import { tap, map, withLatestFrom, switchMap, switchMapTo, expand, mapTo, scan, last, take, delay } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/estimates';
import { of, empty } from 'rxjs';
import { AuthFacade } from '@hcworkspace/authenticate';
=======
import { Observable } from 'rxjs';
>>>>>>> 837720762268fbf04a74a866521fc89b9d3fbfb1

@Injectable()
export class DrawingsService {

  constructor(
    private config: DrawingsConfig,
    private httpClient: HttpClient,
    private estmates: EstimatesFacade,
    private auth: AuthFacade) { }

<<<<<<< HEAD
  getDrawingByJob(jobId: string) {
    return this.httpClient.get<{ data: Drawing[] }>(this.config.drawingsURI + '/takeoff/drawing/job/' + jobId)
=======
  getDrawingByJob(jobId: string) : Observable<Drawing[]> {
    return this.httpClient.get<{ data: Drawing[] }>(this.config.drawingsURI + "/takeoff/drawing/job/" + jobId)
>>>>>>> 837720762268fbf04a74a866521fc89b9d3fbfb1
                          .map(response => response.data);
  }

  convertDrawing(drawingId: string, filename: string) {
    return this.httpClient
      .post(this.config.drawingsURI + '/takeoff/convert', { drawingId, drawingType: 0 })
      .pipe(
        switchMapTo(this.estmates.selectedEstimates$.pipe(withLatestFrom(this.auth.userId$))),
        take(1),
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
          .pipe(mapTo({ jobId: selectedEstimate.id, jobFinished: false }))
        ),
        take(1),
        expand(jobStatus => jobStatus.jobFinished ?
          empty() :
          of(jobStatus).pipe(
            delay(1000),
            switchMapTo(
              this.httpClient
                .post<any[]>(
                  this.config.drawingsURI + '/conversion/convert/query/job',
                  { includeOnlyPending: true, jobId: jobStatus.jobId })
                .pipe(
                  take(1),
                  map(reponse => ({ ...jobStatus, jobFinished: reponse.length == 0 })
                )
              )
            )
          )
        ),
        last()
      );
  }
}

interface ResponseWithJobId {
  jobId: string;
}