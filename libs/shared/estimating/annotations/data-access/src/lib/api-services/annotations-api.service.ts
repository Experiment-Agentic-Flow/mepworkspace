import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AnnotationCommands,
  AnnotationGroupPersistenceData,
  AnnotationsApi,
} from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  DescriptionByTakeoffIds,
  OrderDirection,
} from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map } from 'rxjs';
import * as AnnotationActions from '../+state/annotations.actions';
import { AnnotationsFacade } from '../+state/annotations.facade';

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
  constructor(
    private actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private store: Store
  ) {}

  readonly annotationQtyOrLinkChanged$ = this.annotationsFacade.annotationQtyOrLinkChanged$;

  readonly annotationGroups = this.annotationsFacade.annotationGroups;

  readonly annotationGroups$ = this.annotationsFacade.annotationGroups$;

  readonly annotationLoadData = this.annotationsFacade.annotationLoadData;

  readonly filterableAnnotationGroups$ = this.annotationsFacade.filterableAnnotationGroups$;

  readonly filteredAnnotationGroups$ = this.annotationsFacade.filteredAnnotationGroups$;

  readonly currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;

  readonly currentAdderOrElevationValue = this.annotationsFacade.currentAdderOrElevationValue;

  readonly selectedAnnotationGroups$ = this.annotationsFacade.selectedAnnotationGroups$;
  readonly selectedAnnotationGroups = this.annotationsFacade.selectedAnnotationGroups;

  readonly selectedAnnotationIds = this.annotationsFacade.selectedAnnotationIds;

  readonly currentAnnotation$ = this.annotationsFacade.currentAnnotation$;

  readonly isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;

  readonly linkedAnnotationGroupsPersistenceRequiresHandling$ = this.actions$.pipe(
    ofType(AnnotationActions.linkedAnnotationGroupsPersistenceRequiresHandling),
    map((action) => action.data)
  );

  readonly linkedAnnotationGroupsDeletionRequiresHandling$ = this.actions$.pipe(
    ofType(AnnotationActions.linkedAnnotationGroupsDeletionRequiresHandling),
    map((action) => action.data)
  );

  readonly updateHelper = this.annotationsFacade.updateHelper;

  readonly pendingAnnotationGroups = toSignal(this.annotationsFacade.pendingAnnotationGroupsById$);

  loadAnnotationsForDrawing(drawingId: string) {
    this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  }

  reloadAnnotationGroups(): void {
    this.store.dispatch(AnnotationCommands.reloadAnnotationGroups());
  }

  handleGroupPersistence(data: AnnotationGroupPersistenceData) {
    this.annotationsFacade.handleGroupPersistence(data);
  }

  persistGroups(data: AnnotationGroupPersistenceData) {
    this.annotationsFacade.persistGroups(data);
  }

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
  }

  handleGroupDeletion(groupToDeleteId: string) {
    this.annotationsFacade.handleGroupDeletion(groupToDeleteId);
  }

  updateFilterTakeoffIds(takeoffIds: string[]) {
    this.annotationsFacade.updateFilterTakeoffIds(takeoffIds);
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

  clearSelectedAnnotations(): void {
    this.annotationsFacade.clearSelectedAnnotations();
  }

  setSelectedAnnotations(annotationIds: string[], isExternal: boolean): void {
    this.annotationsFacade.setSelectedAnnotations(annotationIds, isExternal);
  }

  toggleAnnotationDetailsPanel(): void {
    this.annotationsFacade.toggleAnnotationDetailsPanel();
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }

  scheduleAnnotationGroupUpdate(groupId: string, update: (group: AnnotationGroup) => void): void {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(groupId, update);
  }

  scheduleAnnotationGroupsUpdate(groups: AnnotationGroup[], update: (group: AnnotationGroup) => void): void {
    this.annotationsFacade.scheduleAnnotationGroupsUpdate(groups, update);
  }

  setPendingAnnotationGroups(groups: AnnotationGroup[]): void {
    groups.forEach((group) => {
      this.annotationsFacade.setPendingAnnotationGroup(group);
    });
  }

  commitPendingAnnotationGroupById(groupId: string): void {
    this.annotationsFacade.commitPendingAnnotationGroupById(groupId);
  }

  discardPendingAnnotationGroups(groupIds: string[]): void {
    groupIds.forEach((groupId) => {
      this.annotationsFacade.discardPendingAnnotationGroup(groupId);
    });
  }

  discardAnnotationGroupsBeingSaved(): void {
    this.annotationsFacade.discardAnnotationGroupsBeingSaved();
  }

  updateLinkedViewAnnotation(linkedViewAnnotationGroup: AnnotationGroup, viewport: TransformMatrix): void {
    this.annotationsFacade.updateLinkedViewAnnotation(linkedViewAnnotationGroup, viewport);
  }

  commitPendingAnnotationGroupsByMultiPageId(multiPageId: string): void {
    this.annotationsFacade.commitPendingAnnotationGroupsByMultiPageId(multiPageId);
  }

  discardPendingAnnotationGroupsByMultiPageId(multiPageId: string): void {
    this.annotationsFacade.discardPendingAnnotationGroupsByMultiPageId(multiPageId);
  }

  linkAnnotationGroup(groupId: string, takeoffId: string): void {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds: DescriptionByTakeoffIds[]): void {
    this.annotationsFacade.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds);
  }
}
