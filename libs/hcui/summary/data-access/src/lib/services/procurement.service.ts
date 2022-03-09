import { Observable, of, Subject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';
import { PublishItemsForContentProcurementPostModel } from '../models/publish-items-for-content-procurement-post.model';

@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  isPublishItemsForContentProcurementSuccess$ = new Subject<void>();
  isPublishItemsForContentProcurementFailure$ = new Subject<void>();

  constructor(private summaryConfig: SummaryDataAccessConfig, private httpClient: HttpClient) {}

  publishItemsForContentProcurement(
    projectId: string,
    estimateId: string,
    estimateName: string
  ): Observable<PublishItemsForContentProcurementResponse> {
    const publishItemsForContentProcurementObject: PublishItemsForContentProcurementPostModel =
      new PublishItemsForContentProcurementPostModel();
    publishItemsForContentProcurementObject.projectId = projectId;
    publishItemsForContentProcurementObject.estimateId = estimateId;
    publishItemsForContentProcurementObject.estimateName = estimateName;
    return this.httpClient
      .post<PublishItemsForContentProcurementResponse>(
        `${this.summaryConfig.contentProcurementManagerURI}/createbom`,
        publishItemsForContentProcurementObject
      )
      .pipe(
        tap((_) => {
          this.isPublishItemsForContentProcurementSuccess$.next();
        }),
        catchError(() => {
          this.isPublishItemsForContentProcurementFailure$.next();
          return of(<any>{});
        })
      );
  }
}
