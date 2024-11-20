import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupSaveObjectRequest,
  AnnotationGroupType,
  DescriptionByTakeoffIds,
  TakeOffIdsByDrawingId,
  TakeOffIdsByDrawingIdAndMultiPageId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { firstValueFrom, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AnnotationsService {
  constructor(
    @Inject(ANNOTATIONS_BASE_URI) private annotationsBaseUri,
    private httpClient: HttpClient
  ) {}

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    return this.httpClient.post(this.annotationsBaseUri + '/annotations', annotationGroup);
  }

  updateLinkedViewAnnotation(
    annotationGroup: AnnotationGroup,
    viewport: TransformMatrix
  ): Observable<AnnotationGroup[]> {
    return this.httpClient.post<AnnotationGroup[]>(this.annotationsBaseUri + '/annotations/linkedviews/update', {
      annotationGroup,
      viewport,
    });
  }

  saveNonTakeoffAnnotationGroup(annotationGroup: AnnotationGroup) {
    return this.httpClient.post(this.annotationsBaseUri + '/annotations/nontakeoffannotations', annotationGroup);
  }

  saveAnnotationGroups(annotationGroupSaveObjectRequests: AnnotationGroupSaveObjectRequest[]) {
    return this.httpClient.post(
      this.annotationsBaseUri + '/annotations/annotationgroups',
      annotationGroupSaveObjectRequests
    );
  }

  loadAnnotationsForDrawing(drawingId: string) {
    return this.httpClient.get<AnnotationGroup[]>(this.annotationsBaseUri + '/annotations/drawing/' + drawingId).pipe(
      tap((groups) => {
        // Drawing id should be consistent for annotations in a group.
        // see HON-24127, HON-24130
        groups.forEach((group: AnnotationGroup) => {
          group.annotations.forEach((annotation) => {
            annotation.drawingId = group.drawingId;
          });
        });
      })
    );
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    const formData = new FormData();
    const httpOptions = {
      body: formData,
    };
    return this.httpClient.delete(
      this.annotationsBaseUri + '/annotations/line-item/' + estimateLineItemId,
      httpOptions
    );
  }

  deleteAnnotationGroupById(id: string) {
    return this.httpClient.delete(this.annotationsBaseUri + '/annotations/' + id);
  }

  updateAnnotationsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post(
      `${this.annotationsBaseUri}/annotations/change-scale/${drawingId}`,
      scaleMultiplierRatio
    );
  }

  setAnnotationsVisibilityByTakeoffId(
    takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[],
    isVisible: boolean
  ): Observable<TakeOffIdsByDrawingIdAndMultiPageId[]> {
    const body = {
      takeOffIdsByDrawingIds,
      isVisible,
    };
    return this.httpClient.post<TakeOffIdsByDrawingId[]>(
      `${this.annotationsBaseUri}/annotations/visibility-by-takeoffids`,
      body
    );
  }

  setAnnotationsVisibilityByGroupIds(groupIds: string[], isVisible: boolean): Observable<string[]> {
    const body = {
      groupIds,
      isVisible,
    };
    return this.httpClient.post<string[]>(`${this.annotationsBaseUri}/annotations/visibility-by-groupids`, body);
  }

  cloneAndUnlinkAnnotations(newDrawingId: string, oldDrawingId: string) {
    const body = { newDrawingId, oldDrawingId };
    return this.httpClient.post(`${this.annotationsBaseUri}/annotations/cloned-unlinked-annotations`, body);
  }

  unlinkTakeoffs(unlinkTakeoffs: UnlinkTakeoffId[]) {
    const body = { unlinkTakeoffs };
    return this.httpClient.post(`${this.annotationsBaseUri}/annotations/unlink-takeoffs`, body);
  }

  updateDescriptionByTakeoffIds(descriptionsByTakeoffIds: DescriptionByTakeoffIds[]) {
    const body = {
      descriptionByTakeoffIdsList: descriptionsByTakeoffIds,
    };

    return this.httpClient.post(`${this.annotationsBaseUri}/annotations/updatedescriptionsbytakeoffids`, body);
  }

  updateAnnotationStyles(jobId: string, stylesMap: any) {
    const body = {
      jobId: jobId,
      stylesMap: stylesMap,
    };

    return this.httpClient.post(`${this.annotationsBaseUri}/annotations/updateAnnotationsStyles`, body);
  }

  getWorkspacesByEstimateId(estimateId: string) {
    const groupTypes = [AnnotationGroupType.polygonWorkspace, AnnotationGroupType.rectangularWorkspace];
    return this.getAnnotationsByEstimateIdAndGroupTypes(estimateId, groupTypes);
  }

  getAnnotationsByEstimateIdAndGroupTypes(estimateId: string, groupTypes: string[]): Observable<AnnotationGroup[]> {
    let params = new HttpParams();

    groupTypes.forEach((groupType: string) => {
      params = params.append('GroupTypes', groupType);
    });

    return this.httpClient.get<AnnotationGroup[]>(`${this.annotationsBaseUri}/annotations/group-type/${estimateId}`, {
      params,
    });
  }

  deleteAnnotationGroupsByItemIds(itemIds: string[]) {
    return this.httpClient.delete(`${this.annotationsBaseUri}/annotations/line-items`, {
      body: itemIds,
    });
  }

  getDrawingIdsByTakeoffIds(takeoffIds: string[]): Promise<string[]> {
    return firstValueFrom(
      this.httpClient.post<string[]>(`${this.annotationsBaseUri}/annotations/drawingidsbytakeoffids`, takeoffIds)
    );
  }
}
