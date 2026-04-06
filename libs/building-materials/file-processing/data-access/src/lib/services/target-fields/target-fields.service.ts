import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { SuggestedTargetField, TargetField } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TargetFieldsService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  getTargetFields(): Observable<TargetField[]> {
    return this.httpClient.get<TargetField[]>(`${this.baseUri}/TargetFields`);
  }

  getSuggestedTargetFields(): Observable<SuggestedTargetField[]> {
    //mocked until the API is ready, currently returns the same target fields as getTargetFields
    return of([
      { name: 'ProductName', confidence: 0.95 },
      { name: 'Manufacturer', confidence: 0.87 },
    ]);
  }
}
