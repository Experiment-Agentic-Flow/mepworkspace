import { Injectable } from '@angular/core';
import {
  AnnotationBaseFilters,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationUser,
  DEFAULT_LAYER,
  UNKNOWN_USER,
} from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DrawingFiltersService {
  private filterTakeoffIds: string[] = null;
  public annotationFiltersInUse = false;

  constructor() {}

  private baseFiltersSubject = new BehaviorSubject<AnnotationBaseFilters>({
    annotationFilterState: new AnnotationFilterState(),
    annotationUsers: [],
    annotationLayers: [],
  });
  public baseFilters$ = this.baseFiltersSubject.asObservable();
  private get baseFilters() {
    return this.baseFiltersSubject.getValue();
  }

  private filtersChangedSubject = new BehaviorSubject<boolean>(false);
  public filtersChanged$ = this.filtersChangedSubject.asObservable();

  appendTakeoffIdsToFilter(takeoffIds: string[]): void {
    const filterTakeoffIds = this.getFilterTakeoffIds() || [];

    if (filterTakeoffIds.length > 0 && Array.isArray(takeoffIds) && takeoffIds.length > 0) {
      const newFilterTakeoffIds: string[] = Array.from(new Set(filterTakeoffIds.concat(takeoffIds)));

      this.setOrClearFilterTakeoffIds(newFilterTakeoffIds);
    }
  }

  clearFilterTakeoffIds(): void {
    this.filterTakeoffIds = null;
  }

  getFilterTakeoffIds(): string[] {
    return this.filterTakeoffIds;
  }

  setFilterTakeoffIds(takeoffIds: string[]): void {
    this.filterTakeoffIds = takeoffIds;
  }

  setOrClearFilterTakeoffIds(takeoffIds: string[]): void {
    const filterTakeoffIds = takeoffIds || [];
    const zeroTakeoffIds = filterTakeoffIds.length === 0;
    // handle Accubid no filter takeoffId or empty takeoffId
    const oneEmptyTakeoffId = filterTakeoffIds.length === 1 && filterTakeoffIds[0]?.trim().length === 0;

    if (zeroTakeoffIds || oneEmptyTakeoffId) {
      this.clearFilterTakeoffIds();
    } else {
      this.setFilterTakeoffIds(takeoffIds);
    }
    this.filtersChangedSubject.next(true);
  }

  updateAnnotationFilterCategories(annotationGroups: AnnotationGroup[], layers: LayerNode[], drawingChanged: boolean) {
    if (annotationGroups) {
      const foundUsers: AnnotationUser[] = [];
      const foundLayers: LayerNode[] = [];
      const newStateUsers = {};
      const newStateLayers = {};
      annotationGroups.forEach((group) => {
        if (group.annotations.some((annotation) => annotation.hidden !== true)) {
          // if unknown user, i18n value for name will be set in filter panel component
          const tempUser = group.user ?? { id: UNKNOWN_USER, name: '' };
          const seenUser = foundUsers.some((user) => user.id === tempUser.id);
          if (!seenUser) {
            foundUsers.push(tempUser);
            newStateUsers[tempUser.id] = true;
          }

          const tempLayer = group?.annotations?.[0]?.layerId ?? DEFAULT_LAYER;
          const seenLayer = foundLayers.some((layer) => layer?.id === tempLayer);
          if (!seenLayer && tempLayer && layers) {
            foundLayers.push(layers.find((l) => l?.id === tempLayer));
            newStateLayers[tempLayer] = true;
          }
        }
      });

      const annotationFilterState = drawingChanged
        ? new AnnotationFilterState()
        : this.baseFilters.annotationFilterState;
      annotationFilterState.users = {
        ...newStateUsers,
        ...annotationFilterState.users,
      };
      annotationFilterState.layers = { ...newStateLayers, ...annotationFilterState.layers };

      const annotationBaseFilters: AnnotationBaseFilters = {
        annotationFilterState,
        annotationUsers: foundUsers,
        annotationLayers: foundLayers,
      };

      this.annotationFiltersInUse = drawingChanged ? false : this.checkFiltersInUse();
      this.baseFiltersSubject.next(annotationBaseFilters);
      this.filtersChangedSubject.next(true);
    }
  }

  private checkFiltersInUse(): boolean {
    const state = this.baseFilters.annotationFilterState;
    const usersFiltered = Object.values(state.users).some((val) => !val);
    const layersFiltered = Object.values(state.layers).some((val) => !val);
    const othersFiltered = Object.values(state).some((val) => typeof val === 'boolean' && !val);

    return usersFiltered || layersFiltered || othersFiltered;
  }

  // setDefaultAnnotationFilterState() {
  //   const annotationFilterState = new AnnotationFilterState();
  //   if (this.baseFilters.annotationUsers?.length > 0) {
  //     this.baseFilters.annotationUsers.forEach((user) => {
  //       annotationFilterState.users[user.id] = true;
  //     });
  //   }
  //   if (this.baseFilters.annotationLayers?.length > 0) {
  //     this.baseFilters.annotationLayers.forEach((layer) => {
  //       if (layer) {
  //         annotationFilterState.layers[layer.id] = true;
  //       }
  //     });
  //   }

  //   this.baseFilters.annotationFilterState = annotationFilterState;

  //   this.baseFiltersSubject.next(this.baseFilters);
  //   this.filtersChangedSubject.next(true);
  // }

  updateAnnotationBaseFilters(state: AnnotationFilterState) {
    const annotationBaseFilters = this.baseFilters;
    annotationBaseFilters.annotationFilterState = state;

    this.baseFiltersSubject.next(annotationBaseFilters);
    this.filtersChangedSubject.next(true);
  }

  filterAnnotationGroups(
    annotationGroups: AnnotationGroup[],
    temporaryLinksForDrawing: AnnotationGroup[]
  ): AnnotationGroup[] {
    let filteredAnnotationGroups: AnnotationGroup[];
    
    if (this.filterTakeoffIds) {
      filteredAnnotationGroups = annotationGroups.filter((group) => {
        return !Boolean(group.estimateLineItemId) || this.filterTakeoffIds.includes(group.estimateLineItemId);
      });
    } else {
      filteredAnnotationGroups = this.doAnnotationFiltering(annotationGroups, temporaryLinksForDrawing);
    }

    return filteredAnnotationGroups;
  }

  private doAnnotationFiltering(
    annotationGroups: AnnotationGroup[],
    temporaryLinksForDrawing: AnnotationGroup[]
  ): AnnotationGroup[] {
    const filteredGroups = annotationGroups.filter((group) => {
      let shouldInclude = true;

      //Users
      // Check if this annotation group user matches a selected user or selected 'Unknown' user in the list of filter state users
      const matchesSelectedUser = !!group.user && !!this.baseFilters.annotationFilterState.users[group.user.id];
      const matchesUnknownUser = !group.user && !!this.baseFilters.annotationFilterState.users[UNKNOWN_USER];

      if (!matchesSelectedUser && !matchesUnknownUser) {
        shouldInclude = false;
      }

      //Layers
      const matchesSelectedLayer =
        !!group.annotations[0].layerId && !!this.baseFilters.annotationFilterState.layers[group.annotations[0].layerId];
      const matchesDefaultLayer =
        !group.annotations[0].layerId && !!this.baseFilters.annotationFilterState.layers[DEFAULT_LAYER];

      if (!matchesSelectedLayer && !matchesDefaultLayer) {
        shouldInclude = false;
      }

      // Annotation Type
      const matchesNonTakeoff =
        (this.isNonTakeoff(group) || this.isWorkspace(group)) &&
        !!this.baseFilters.annotationFilterState.showNonTakeoff;
      const matchesLinkedTakeoff = this.isLinked(group) && !!this.baseFilters.annotationFilterState.showLinked;
      const matchesUnlinkedTakeoff = this.isUnlinked(group) && !!this.baseFilters.annotationFilterState.showUnlinked;

      if (!matchesNonTakeoff && !matchesLinkedTakeoff && !matchesUnlinkedTakeoff) {
        shouldInclude = false;
      }

      return shouldInclude;
    });

    filteredGroups.push(...temporaryLinksForDrawing);

    return filteredGroups;
  }

  private isNonTakeoff(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) =>
        !AnnotationObjectInfo.isWorkspace(annotation) && !AnnotationObjectInfo.prototype.isTakeoffType(annotation)
    );
  }

  private isWorkspace(group: AnnotationGroup) {
    return group.annotations?.some((annotation) => AnnotationObjectInfo.isWorkspace(annotation));
  }

  private isLinked(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) => AnnotationObjectInfo.prototype.isTakeoffType(annotation) && !!annotation.takeoffId
    );
  }

  private isUnlinked(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) => AnnotationObjectInfo.prototype.isTakeoffType(annotation) && !annotation.takeoffId
    );
  }
}
