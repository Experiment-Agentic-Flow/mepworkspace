import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LivecountJobsConfig } from '../config/jobs.config';
import { Observable } from 'rxjs';
import { CopyJobRequest } from '../models/copy-job-request';
import { COPYJOB_ORCHESTRATOR_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

@Injectable({
  providedIn: 'root',
})
export class CopyJobOrchestratorService {
  constructor(
    @Inject(COPYJOB_ORCHESTRATOR_URI_BASE) private copyjobURI,
    private httpClient: HttpClient
  ) {}

  copyJob(copyJobRequest: CopyJobRequest): Observable<any> {  
    return this.httpClient.post<any>(`${this.copyjobURI}/copyJob`,copyJobRequest);
  }

 
}
