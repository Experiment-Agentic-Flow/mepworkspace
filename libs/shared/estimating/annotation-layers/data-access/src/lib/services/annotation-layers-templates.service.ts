import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  CreateLayerTemplateRequest,
  Layer,
  LayerTemplate,
  PatchLayerTemplateRequest,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AnnotationLayersTemplatesService {
  private readonly httpClient = inject(HttpClient);
  private readonly annotationsBaseUri = inject(ANNOTATIONS_BASE_URI);

  getLayersTemplates(): Observable<LayerTemplate[]> {
    return this.httpClient.get<LayerTemplate[]>(`${this.annotationsBaseUri}/layerstemplates`);
  }

  getLayersForLayerTemplate(id: string): Observable<Layer[]> {
    return this.httpClient.get<Layer[]>(`${this.annotationsBaseUri}/layerstemplates/${id}`);
  }

  create(request: CreateLayerTemplateRequest): Observable<LayerTemplate> {
    return this.httpClient.post<LayerTemplate>(`${this.annotationsBaseUri}/layerstemplates`, request);
  }

  patch(id: string, request: PatchLayerTemplateRequest): Observable<LayerTemplate> {
    return this.httpClient.patch<LayerTemplate>(`${this.annotationsBaseUri}/layerstemplates/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.annotationsBaseUri}/layerstemplates/${id}`);
  }
}
