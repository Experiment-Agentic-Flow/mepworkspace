import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TargetField } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MappingService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  getMappingTargetFields(): Observable<TargetField[]> {
    return this.httpClient.get<TargetField[]>(`${this.baseUri}/Mapping/TargetFields`);
  }
}
