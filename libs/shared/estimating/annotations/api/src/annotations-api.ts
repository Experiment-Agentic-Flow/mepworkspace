import { Signal } from '@angular/core';
import {
  AnnotationFilterState,
  AnnotationGroup,
  OrderDirection,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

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
   */
  readonly annotationGroups: Signal<AnnotationGroup[]>;

  /**
   * Emits the annotations groups for the current drawing (the ones that are already saved and the ones that are in pending).
   */
  readonly annotationGroups$: Observable<AnnotationGroup[]>;

  /**
   * Emits the annotations groups filterable
   */
  readonly filterableAnnotationGroups$: Observable<AnnotationGroup[]>;

  /**
   * Emits a value when the user confirms the deletion of a linked group from the delete linked annotation popup
   */
  readonly deleteLinkedGroupConfirmed$: Observable<AnnotationGroup>;

  /** Emits the annotations groups filtered:
   * - by Users, Layers and Annotation Type from the UI;
   * - or alternatively, by takeoffIds set via the `updateFilterTakeoffIds` method.
   * - and by subJobId if is set or non-takeoffs annotations.
   */
  readonly filteredAnnotationGroups$: Observable<AnnotationGroup[]>;

  readonly selectedAnnotationGroups$: Observable<AnnotationGroup[]>;

  readonly currentAnnotation$: Observable<AnnotationGroup>;

  /**
   * Emits the current adder or elevation value shown in the adder or elevation pane.
   */
  currentAdderOrElevationValue$: Observable<number>;

  /**
   * The current adder or elevation value shown in the adder or elevation pane.
   */
  currentAdderOrElevationValue: Signal<number>;

  abstract updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number): void;

  /**
   * Updates the takeoffIds to filter the annotations groups.
   * Send an empty array to clear the filter.
   */
  abstract updateFilterTakeoffIds(takeoffIds: string[]): void;

  /**
   * Updates the base filters to filter the annotations groups when user does not filter via desktop application.
   */
  abstract updateAnnotationBaseFilters(baseFilters: AnnotationFilterState): void;

  /**
   * Deletes an annotation group by its id.
   */
  abstract deleteAnnotationGroupById(groupId: string): void;

  abstract setOrderAndSaveAnnotationGroups(groupIds: string[], orderDirection: OrderDirection): void;

  /**
   * Called when the user requests a linked annotation deletion, to prompt to confirm or cancel the deletion.
   *
   * deleteLinkedGroupConfirmed$ emits on confirmation.
   */
  abstract promptDeleteLinkedGroup(annotationGroupId: string): void;

  /**
   * Resets the current annotation group.
   */
  abstract resetCurrentAnnotationGroup(): void;

  abstract setCurrentAnnotationGroup(annotationGroup: AnnotationGroup): void;

  abstract getDrawingIdsByTakeoffIds(takeoffIds: string[]): Promise<string[]>;

  abstract clearSelectedAnnotations(): void;

  abstract setSelectedAnnotations(annotationIds: string[], isExternal: boolean): void;
}
