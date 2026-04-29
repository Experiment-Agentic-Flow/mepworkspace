import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ComparisonService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUri = inject(CONTENT_BASE_URI);

  confirmComparison(fileId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/ComparisonResults/Confirm`, { fileId });
  }
}
