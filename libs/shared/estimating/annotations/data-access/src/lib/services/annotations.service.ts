import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Observable } from 'rxjs';
import { AnnotationsConfig } from '../config/annotations.config';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  MultiPageRunProperties,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
  TakeOffIdsByDrawingIdAndMultiPageId,
  DescriptionByTakeoffIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';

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

  updateLinkedViewAnnotation(annotationGroup: AnnotationGroup,viewport: TransformMatrix): Observable<AnnotationGroup[]> {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post<AnnotationGroup[]>(this.annotationsConfig.annotationsURI + '/annotations/linkedviews/update', {annotationGroup,viewport});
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

  setAnnotationsVisibilityByTakeoffId(
    takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[],
    isVisible: boolean
  ): Observable<TakeOffIdsByDrawingIdAndMultiPageId[]> {
    const dataModel = {
      takeOffIdsByDrawingIds: takeOffIdsByDrawingIds,
      isVisible: isVisible,
    };

    return this.httpClient.post<TakeOffIdsByDrawingId[]>(
      `${this.annotationsConfig.annotationsURI}/annotations/visibility-by-takeoffids`,
      dataModel
    );
  }

  setAnnotationsVisibilityByGroupIds(groupIds: string[], isVisible: boolean): Observable<string[]> {
    const dataModel = {
      groupIds,
      isVisible,
    };
    return this.httpClient.post<string[]>(
      `${this.annotationsConfig.annotationsURI}/annotations/visibility-by-groupids`,
      dataModel
    );
  }

  cloneAndUnlinkAnnotations(newDrawingId: string, oldDrawingId: string) {
    const body = { newDrawingId, oldDrawingId };
    return this.httpClient.post(
      `${this.annotationsConfig.annotationsURI}/annotations/cloned-unlinked-annotations`,
      body
    );
  }

  unlinkTakeoffs(unlinkTakeoffs: UnlinkTakeoffId[]) {
    const body = { unlinkTakeoffs };

    return this.httpClient.post(`${this.annotationsConfig.annotationsURI}/annotations/unlink-takeoffs`, body);
  }

  updateDescriptionByTakeoffIds(descriptionsByTakeoffIds: DescriptionByTakeoffIds[]) {
    const body = {
      descriptionByTakeoffIdsList: descriptionsByTakeoffIds,
    };

    return this.httpClient.post(
      `${this.annotationsConfig.annotationsURI}/annotations/updatedescriptionsbytakeoffids`,
      body
    );
  }
}
