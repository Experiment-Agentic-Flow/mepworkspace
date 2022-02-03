import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationGroup, Annotation, AnnotationGroupSaveObject } from '@hcworkspace/shared/annotations/model';

@Injectable({
  providedIn: 'root'
})
export class AnnotationsService {

  headers = { headers: { 'No-Toast-On-Error' : 'true' }} ;

  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private logsFacade: LogsFacade,
    private httpClient: HttpClient
  )
  {}
  
  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations', annotationGroup);
  }

  saveNonTakeoffAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations/nontakeoffannotations', annotationGroup);
  }

  saveAnnotationGroups(annotationGroupSaveObjects: AnnotationGroupSaveObject[]) {
    const headers = { headers: { 'No-Toast-On-Error': 'true' } };
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations/annotationgroups', annotationGroupSaveObjects, headers);
  }

  loadAnnotationsForDrawing(drawingId: string) {
    return this.httpClient.get(this.annotationsConfig.annotationsURI + '/annotations/drawing/' + drawingId);
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    const formData = new FormData();
    const httpOptions = {
      headers: new HttpHeaders({ 'No-Toast-On-Error': 'true' }),
      body: formData,
    };
    return this.httpClient.delete(this.annotationsConfig.annotationsURI + '/annotations/line-item/' + estimateLineItemId, httpOptions);
  }

  deleteAnnotationGroupById(id: string) {
    return this.httpClient.delete(this.annotationsConfig.annotationsURI + '/annotations/' + id);
  }

  updateAnnotationsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post( `${this.annotationsConfig.annotationsURI}/annotations/change-scale/${drawingId}`, scaleMultiplierRatio);
  }

}
