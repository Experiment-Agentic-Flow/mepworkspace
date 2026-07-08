import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CreateLayerRequest, Layer, PatchLayerRequest } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AnnotationLayersService {
  private readonly httpClient = inject(HttpClient);
  private readonly annotationsBaseUri = inject(ANNOTATIONS_BASE_URI);

  getByEstimateId(estimateId: string): Observable<Layer[]> {
    return this.httpClient.get<Layer[]>(`${this.annotationsBaseUri}/layers?estimateId=${estimateId}`);
  }

  create(request: CreateLayerRequest): Observable<Layer> {
    return this.httpClient.post<Layer>(`${this.annotationsBaseUri}/layers`, request);
  }

  patch(id: string, estimateId: string, request: PatchLayerRequest): Observable<Layer> {
    return this.httpClient.patch<Layer>(`${this.annotationsBaseUri}/layers/${id}?estimateId=${estimateId}`, request);
  }

  delete(id: string, estimateId: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.annotationsBaseUri}/layers/${id}?estimateId=${estimateId}`);
  }
}
