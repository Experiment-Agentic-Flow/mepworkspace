import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpRequest, HttpEvent } from '@angular/common/http';
import { LivecountJobsConfig } from '../config/jobs.config';
import { switchMap, switchMapTo, take, filter, concatMapTo } from 'rxjs/operators';
import { Observable, interval, of, throwError, forkJoin } from 'rxjs';
import {
  Drawing,
  TransformMatrix,
  UploadRequestResponse,
  UploadRequest,
  StatusType,
} from '@hcworkspace/shared/drawings/model';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { CopyJobRequest } from '../models/copy-job-request';
import { CopyJobResult } from '../models/copy-job-result';

export interface UploadDocument {
  documentId: string;
  estimateId: string;
  scaleId: string;
}

@Injectable({
  providedIn: 'root',
})
export class CopyJobOrchestratorService {
  constructor(private jobsConfig: LivecountJobsConfig, private httpClient: HttpClient) {}

  copyJob(copyJobRequest: CopyJobRequest): Observable<CopyJobResult> {
    return of({})
    //return this.httpClient.post<CopyJobResult>(`${this.jobsConfig.copyJobOrchestratorURI}/copyJob`,copyJobRequest);
  }

 
}
