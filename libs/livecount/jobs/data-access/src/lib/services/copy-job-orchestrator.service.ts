import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LivecountJobsConfig } from '../config/jobs.config';
import { Observable } from 'rxjs';
import { CopyJobRequest } from '../models/copy-job-request';
@Injectable({
  providedIn: 'root',
})
export class CopyJobOrchestratorService {
  constructor(private jobsConfig: LivecountJobsConfig, private httpClient: HttpClient) {}

  copyJob(copyJobRequest: CopyJobRequest): Observable<any> {  
    return this.httpClient.post<any>(`${this.jobsConfig.copyJobOrchestratorURI}/copyJob`,copyJobRequest);
  }

 
}
