import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TransformationService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  confirmTransformation(fileId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/TransformationErrors/Confirm`, { fileId });
  }

  downloadTransformationErrorReport(fileId: string): Observable<HttpResponse<Blob>> {
    return this.httpClient.get(`${this.baseUri}/TransformationErrors`, {
      params: { fileId },
      responseType: 'blob',
      observe: 'response',
    });
  }
}
