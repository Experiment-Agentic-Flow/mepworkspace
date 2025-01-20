import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationFilterState,
  AnnotationGroup,
  OrderDirection,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Actions, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import * as AnnotationActions from '../+state/annotations.actions';
import { AnnotationsFacade } from '../+state/annotations.facade';
import { AnnotationsService } from '../services/annotations.service';
/**
 * `AnnotationsApiService`
 * Implements the AnnotationsApi interface that provides access to annotations related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AnnotationsApi. It is not intended to be used directly.
 * Consumers should instead inject the AnnotationsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class AnnotationsApiService implements AnnotationsApi {
  readonly annotationQtyOrLinkChanged$ = this.annotationsFacade.annotationQtyOrLinkChanged$;
  readonly annotationGroups$ = this.annotationsFacade.annotationGroups$;
  readonly filterableAnnotationGroups$ = this.annotationsFacade.filterableAnnotationGroups$;
  readonly filteredAnnotationGroups$ = this.annotationsFacade.filteredAnnotationGroups$;
  readonly currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;
  readonly selectedAnnotationGroups$ = this.annotationsFacade.selectedAnnotationGroups$;
  readonly currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  readonly deleteLinkedGroupConfirmed$ = this.actions$.pipe(
    ofType(AnnotationActions.deleteLinkedGroupConfirmed),
    map((action) => action.annotationGroup)
  );   
  
  readonly isAnnotationGroupsDeleted$ = this.actions$.pipe(
    ofType(AnnotationActions.deleteAnnotationGroupsByIdsSuccess),
    map(() => true)
  );

  readonly isAnnotationGroupsError$ = this.actions$.pipe(
    ofType(AnnotationActions.deleteAnnotationGroupsByIdsError),
    map((action) => action.response)
  );

  constructor(
    private actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private annotationsService: AnnotationsService
  ) {}
  
  promptDeleteLinkedGroup(annotationGroupId: string): void {
    this.annotationsFacade.promptDeleteLinkedGroup(annotationGroupId);
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
  }

  updateFilterTakeoffIds(takeoffIds: string[]) {
    this.annotationsFacade.updateFilterTakeoffIds(takeoffIds);
  }

  updateAnnotationBaseFilters(baseFilters: AnnotationFilterState) {
    this.annotationsFacade.updateAnnotationBaseFilters(baseFilters);
  }

  deleteAnnotationGroupById(groupId: string): void {
    this.annotationsFacade.deleteAnnotationGroupById(groupId);
  }

  setOrderAndSaveAnnotationGroups(groupIds: string[], orderDirection: OrderDirection): void {
    this.annotationsFacade.setOrderAndSaveAnnotationGroups(groupIds, orderDirection);
  }

  resetCurrentAnnotationGroup(): void {
    this.annotationsFacade.resetCurrentAnnotationGroup();
  }

  setCurrentAnnotationGroup(annotationGroup: AnnotationGroup): void {
    this.annotationsFacade.setCurrentAnnotationGroup(annotationGroup);
  }

  getDrawingIdsByTakeoffIds(takeoffIds: string[]): Promise<string[]> {
    return this.annotationsService.getDrawingIdsByTakeoffIds(takeoffIds);
  }

  clearSelectedAnnotations(): void {
    this.annotationsFacade.clearSelectedAnnotations();
  }

  setSelectedAnnotations(annotationIds: string[], isExternal: boolean): void {
    this.annotationsFacade.setSelectedAnnotations(annotationIds, isExternal);
  }
}
