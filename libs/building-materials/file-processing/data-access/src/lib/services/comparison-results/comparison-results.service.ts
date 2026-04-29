import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GetComparisonResultsResponse } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { ComparisonResultsParams } from '@hcworkspace/building-materials/file-processing/model';

@Injectable({ providedIn: 'root' })
export class ComparisonResultsService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUri = inject(CONTENT_BASE_URI);

  getComparisonResults(params: ComparisonResultsParams): Observable<GetComparisonResultsResponse> {
    const { fileId, pageNumber, pageSize, status } = params;
    return this.httpClient.get<GetComparisonResultsResponse>(`${this.baseUri}/ComparisonResults`, {
      params: {
        fileId,
        pageNumber,
        pageSize,
        ...(status != null && { status }),
      },
    });
  }

  confirmComparison(fileId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/ComparisonResults/Confirm`, { fileId });
  }
}
