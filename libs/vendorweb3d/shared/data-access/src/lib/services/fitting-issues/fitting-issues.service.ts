import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ReportFittingIssues } from '@hcworkspace/vendorweb3d/shared/model';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FittingIssuesService {
  constructor(
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string,
    private readonly httpClient: HttpClient
  ) {}

  reportFittingIssue(formData: FormData): Observable<FormData> {
    return this.httpClient.post<FormData>(`${this.baseUri}/issueReports`, formData);
  }

  getIssueReports(): Observable<ReportFittingIssues[]> {
    return this.httpClient.get<ReportFittingIssues[]>(`${this.baseUri}/issueReports`);
  }
}
