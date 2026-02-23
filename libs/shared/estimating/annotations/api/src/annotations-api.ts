import { Signal } from '@angular/core';
import {
  ActionType,
  AnnotationGroup,
  DescriptionByTakeoffIds,
  OrderDirection,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper } from '@hcworkspace/shared/estimating/annotations/util';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationToDeleteInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Observable } from 'rxjs';

export interface AnnotationGroupPersistenceData {
  groupsToSave: AnnotationGroup[];
  groupIdsToDelete: string[];
  annotationsToDeleteInfo: AnnotationToDeleteInfo[];
  actionType: ActionType;
}

/**
 * `AnnotationsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AnnotationsApi {
  /**
   * Emits when annotation groups are saved and quantities or linked/unlinked status changed.
   */
  readonly annotationQtyOrLinkChanged$: Observable<{ changedAnnotationGroupIds: string[] }>;

  /**
   * Annotations groups for the current drawing (the ones that are already saved and the ones that are in pending).
   *
   * Will emit an empty array if annotations have not been loaded yet. Use `loadedAnnotationGroupData` instead if you
   * need to differentiate between the case where annotations have not been loaded yet and the case where there are no
   * annotations.
   */
  readonly annotationGroups: Signal<AnnotationGroup[]>;

  /**
   * Emits the annotations groups for the current drawing (the ones that are already saved and the ones that are in pending).
   *
   * Will emit an empty array if annotations have not been loaded yet. Use `loadedAnnotationGroupData` instead if you
   * need to differentiate between the case where annotations have not been loaded yet and the case where there are no
   * annotations.
   */
  readonly annotationGroups$: Observable<AnnotationGroup[]>;

  /**
   * Returns an object with the id of the drawing for which annotations are loaded or currently loading. If already
   * loaded, it also includes the annotations groups (the ones that are already saved and the ones that are in pending).
   *
   * Use `annotationGroups` instead if you don't need to differentiate between the case where annotations have not been
   * loaded yet and the case where there are no annotations.
   */
  readonly annotationLoadData: Signal<
    { drawingId: string; loaded: false } | { drawingId: string; loaded: true; annotationGroups: AnnotationGroup[] }
  >;

  /**
   * Emits the annotations groups filterable
   */
  readonly filterableAnnotationGroups$: Observable<AnnotationGroup[]>;

  /** Emits the visible annotations groups filtered:
   * - by Users, Layers and Annotation Type from the UI;
   * - or alternatively, by takeoffIds set via the `updateFilterTakeoffIds` method.
   * - and by subJobId if is set or non-takeoffs annotations.
   */
  readonly filteredAnnotationGroups$: Observable<AnnotationGroup[]>;

  readonly selectedAnnotationGroups$: Observable<AnnotationGroup[]>;
  readonly selectedAnnotationGroups: Signal<AnnotationGroup[]>;

  readonly selectedAnnotationIds: Signal<string[]>;

  readonly currentAnnotation$: Observable<AnnotationGroup>;

  readonly isAnnotationGroupsUpdated$: Observable<boolean>;

  readonly isAnnotationGroupDeleted$: Observable<boolean>;

  /**
   * Emits annotation groups to save and/or delete if at least one of those groups is linked.
   *
   * `persistGroups` can be used to finalize this operations with the Annotation service.
   *
   * Known use case for how to linked groups are handled:
   * - Estimation MEP will save the annotation groups together with estimate line items in a single request
   * to the Takeoff Orchestrator service.
   * - LiveCount just saves the annotation groups via `persistGroups` and listens to `annotationQtyOrLinkChanged$` to
   * know when to notify Accubid/CM via SignalR.
   */
  readonly linkedAnnotationGroupsPersistenceRequiresHandling$: Observable<AnnotationGroupPersistenceData>;

  /**
   * Emits a linked annotation group to delete.
   *
   * `deleteAnnotationGroupById` can be used to finalize this operation with the Annotation service.
   *
   * Known use case for how to linked groups are handled:
   * - Estimation MEP prompt the user to confirm that they are deleting and then delete the annotation group together with the estimate line item.
   * - LiveCount does not allow deleting linked annotations (they can only be deleted from Accubid/CM) and it shows a warning to explain this to the user.
   */
  readonly linkedAnnotationGroupsDeletionRequiresHandling$: Observable<TakeoffAnnotationGroup>;

  /**
   * Emits the current adder or elevation value shown in the adder or elevation pane.
   */
  currentAdderOrElevationValue$: Observable<number>;

  /**
   * The current adder or elevation value shown in the adder or elevation pane.
   */
  currentAdderOrElevationValue: Signal<number>;

  pendingAnnotationGroups: Signal<{ [groupId: string]: AnnotationGroup }>;

  readonly updateHelper: AnnotationUpdateHelper;

  abstract loadAnnotationsForDrawing(drawingId: string);

  abstract reloadAnnotationGroups(): void;

  /**
   * Send annotation groups to save, update and/or delete.
   *
   * If any of the groups are linked, the linked groups need to handled by the applications by subscribing to
   * `linkedAnnotationGroupsPersistenceRequiresHandling$`. Otherwise, the Annotation service will handle saving,
   * updating and/or deleting all of the groups.
   *
   * Use `persistGroups` to handle all groups regardless of whether they are linked or not.
   */
  abstract handleGroupPersistence(data: AnnotationGroupPersistenceData): void;

  /**
   * Send annotation groups to save, update and/or delete.
   *
   * Unlike `handleGroupPersistence`, with this method the Annotation service will handle these operations regardless
   * of whether the groups are linked or not.
   */
  abstract persistGroups(data: AnnotationGroupPersistenceData): void;

  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number): void;

  /**
   * Send an annotation group to delete by its id.
   *
   * If the group is linked, the group needs to handled by the applications by subscribing to
   * `linkedAnnotationGroupsDeletionRequiresHandling$`. Otherwise, the Annotation service will handle the deletion the group.
   *
   * Use `deleteAnnotationGroupById` to delete the group regardless of whether it is linked or not.
   */
  abstract handleGroupDeletion(groupId: string): void;
  /**
   * Updates the takeoffIds to filter the annotations groups.
   * Send an empty array to clear the filter.
   */
  abstract updateFilterTakeoffIds(takeoffIds: string[]): void;

  /**
   * Deletes an annotation group by its id.
   */
  abstract deleteAnnotationGroupById(groupId: string): void;

  abstract setOrderAndSaveAnnotationGroups(groupIds: string[], orderDirection: OrderDirection): void;

  /**
   * Resets the current annotation group.
   */
  abstract resetCurrentAnnotationGroup(): void;

  abstract setCurrentAnnotationGroup(annotationGroup: AnnotationGroup): void;

  abstract clearSelectedAnnotations(): void;

  abstract setSelectedAnnotations(annotationIds: string[], isExternal: boolean): void;

  abstract updateLinkedViewAnnotation(linkedViewAnnotationGroup: AnnotationGroup, viewport: TransformMatrix): void;

  abstract toggleAnnotationDetailsPanel(): void;

  abstract updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number): void;

  /**
   * Optimistically updates the state and schedules the annotation group to be saved to the server after a fixed
   * 1 second debounce period. Calling this function multiple times for the same annotation group will reset the
   * debounce timer.
   */
  abstract scheduleAnnotationGroupUpdate(groupId: string, update: (group: AnnotationGroup) => void): void;

  /**
   * Optimistically updates the state and schedules the annotation groups to be saved to the server after a fixed
   * 1 second debounce period. Calling this function multiple times for the same annotation groups will reset the
   * debounce timer.
   */
  abstract scheduleAnnotationGroupsUpdate(groups: AnnotationGroup[], update: (group: AnnotationGroup) => void): void;

  abstract setPendingAnnotationGroups(groups: AnnotationGroup[]): void;
  abstract commitPendingAnnotationGroupById(groupId: string): void;
  abstract discardPendingAnnotationGroups(groupIds: string[]): void;

  abstract commitPendingAnnotationGroupsByMultiPageId(multiPageId: string): void;
  abstract discardPendingAnnotationGroupsByMultiPageId(multiPageId: string): void;

  abstract linkAnnotationGroup(groupId: string, takeoffId: string): void;
  abstract updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds: DescriptionByTakeoffIds[]): void;
}
