import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationGroup, Annotation, AnnotationGroupSaveObject, MultiPageRunProperties, DrawingWithTakeOffIds, DrawingWithAnnotationGroupId } from '@hcworkspace/shared/annotations/model';

@Injectable({
  providedIn: 'root',
})
export class AnnotationsService {
  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private logsFacade: LogsFacade,
    private httpClient: HttpClient
  ) {}

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations', annotationGroup);
  }

  saveNonTakeoffAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(
      this.annotationsConfig.annotationsURI + '/annotations/nontakeoffannotations',
      annotationGroup
    );
  }

  saveAnnotationGroups(annotationGroupSaveObjects: AnnotationGroupSaveObject[]) {
    return this.httpClient.post(
      this.annotationsConfig.annotationsURI + '/annotations/annotationgroups',
      annotationGroupSaveObjects
    );
  }

  loadAnnotationsForDrawing(drawingId: string) {
    return this.httpClient.get(this.annotationsConfig.annotationsURI + '/annotations/drawing/' + drawingId);
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    const formData = new FormData();
    const httpOptions = {
      body: formData,
    };
    return this.httpClient.delete(
      this.annotationsConfig.annotationsURI + '/annotations/line-item/' + estimateLineItemId,
      httpOptions
    );
  }

  deleteAnnotationGroupById(id: string) {
    return this.httpClient.delete(this.annotationsConfig.annotationsURI + '/annotations/' + id);
  }

  updateAnnotationsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post(
      `${this.annotationsConfig.annotationsURI}/annotations/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  getMultiPageRunProperties(estimateId: string, multiPageId: string): Observable<MultiPageRunProperties> {
    return this.httpClient.get<MultiPageRunProperties>(
      `${this.annotationsConfig.annotationsURI}/annotations/multi-page-run-properties/${estimateId}/${multiPageId}`
    );
  }

  setAnnotationsVisibilityByTakeoffId(drawingWithTakeOffIds: DrawingWithTakeOffIds[], isVisible: boolean): Observable<DrawingWithAnnotationGroupId[]> {
    const dataModel = {
      Revisions: drawingWithTakeOffIds,
      IsVisible: isVisible,
    };

    //TODO: check if the route should be the same as in old service /annotations/visibility/multidrawings/
    return this.httpClient.post<DrawingWithAnnotationGroupId[]>(`${this.annotationsConfig.annotationsURI}/annotations/change-visibility/`, dataModel);
  }
}
