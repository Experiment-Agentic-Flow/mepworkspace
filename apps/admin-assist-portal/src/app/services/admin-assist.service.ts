import { Inject, Injectable } from '@angular/core';
import { ADMIN_ASSIST_BASE_URI } from './token';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserProfile } from '../models/admin-assist-service/responses/user-profile.model';
import { DistributorSummary } from '../models/admin-assist-service/responses/distributor-summary.model';
import { SearchDistributorBranches } from '../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanySummary } from '../models/admin-assist-service/responses/company-summary.model';
import { CompanySearchResults } from '../models/admin-assist-service/responses/company-search-results.model';
import { CompanyDetail } from '../models/admin-assist-service/responses/company-detail.model';
import { ReportResults } from '../models/admin-assist-service/responses/report-results.model';
import { ExtractReport } from '../models/admin-assist-service/requests/extract-report.model';

@Injectable({
  providedIn: 'root',
})
export class AdminAssistService {
  constructor(
    @Inject(ADMIN_ASSIST_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getInternalMe(): Observable<UserProfile> {
    return this.httpClient.get<UserProfile>(`${this.baseUri}/Users/Internal/Me`);
  }

  getCompanyDetail(companyId: string): Observable<CompanyDetail> {
    return this.httpClient.get<CompanyDetail>(`${this.baseUri}/Companies/${companyId}`);
  }

  getDistributorSummary(): Observable<DistributorSummary> {
    return this.httpClient.get<DistributorSummary>(`${this.baseUri}/Distributors/Summary`);
  }

  extractReport(request: ExtractReport): Observable<ReportResults> {
    const body = {
      ExtractType: request.extractType.toString(),
      PageNumber: request.pageNumber.toString(),
      PageSize: request.pageSize.toString(),
    };

    return this.httpClient.post<ReportResults>(`${this.baseUri}/Reports/Extract`, body);
  }

  searchDistributorBranches(request: SearchDistributorBranches) {
    const queryParams = new URLSearchParams({
      'Pagination.PageNumber': request.pagination?.pageNumber.toString(),
      'Pagination.PageSize': request.pagination?.pageSize.toString(),
      'SortBy.Property': request.sortBy?.property,
      'SortBy.Direction': request.sortBy?.direction,
    });
    const url = `${this.baseUri}/Companies/Searches?${queryParams.toString()}`;

    return this.httpClient.post<CompanySearchResults<CompanySummary>>(url, request);
  }
}
