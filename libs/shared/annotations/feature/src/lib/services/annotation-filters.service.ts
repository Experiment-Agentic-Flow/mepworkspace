import { Injectable } from '@angular/core';
import {
  AnnotationBaseFilter,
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
export class AnnotationFiltersService {
  private filterTakeoffIds: string[] = null;
  public annotationFiltersInUse = false;

  private baseFiltersSubject = new BehaviorSubject<AnnotationFilterState>(new AnnotationFilterState());
  public baseFilters$ = this.baseFiltersSubject.asObservable();
  private get baseFilters() {
    return this.baseFiltersSubject.getValue();
  }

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
    this.baseFiltersSubject.next(this.baseFilters);
  }

  updateAnnotationFilterCategories(annotationGroups: AnnotationGroup[], layers: LayerNode[], drawingChanged: boolean) {
    if (annotationGroups) {
      const foundUsers: AnnotationUser[] = [];
      const foundLayers: LayerNode[] = [];
      const newStateUsers: AnnotationBaseFilter[] = [];
      const newStateLayers: AnnotationBaseFilter[] = [];
      annotationGroups.forEach((group) => {
        if (group.annotations.some((annotation) => annotation.hidden !== true)) {
          // if unknown user, i18n value for name will be set in filter panel component
          const tempUser = group.user ?? { id: UNKNOWN_USER, name: '' };
          const seenUser = foundUsers.some((user) => user.id === tempUser.id);
          if (!seenUser) {
            foundUsers.push(tempUser);
            const userFilter: AnnotationBaseFilter = { id: tempUser.id, name: tempUser.name, isChecked: true };
            newStateUsers.push(userFilter);
          }

          const tempLayer = group?.annotations?.[0]?.layerId ?? DEFAULT_LAYER;
          const seenLayer = foundLayers.some((layer) => layer?.id === tempLayer);
          if (!seenLayer && tempLayer && layers) {
            const layer = layers.find((l) => l?.id === tempLayer);
            foundLayers.push(layer);
            const layerFilter: AnnotationBaseFilter = { id: layer.id, name: layer.nodeName, isChecked: true };
            newStateLayers.push(layerFilter);
          }
        }
      });

      const annotationFilterState = drawingChanged ? new AnnotationFilterState() : this.baseFilters;
      annotationFilterState.users = [...newStateUsers, ...annotationFilterState.users];
      annotationFilterState.layers = [...newStateLayers, ...annotationFilterState.layers];

      this.baseFiltersSubject.next(annotationFilterState);
      this.annotationFiltersInUse = drawingChanged ? false : this.checkFiltersInUse();
    }
  }

  private checkFiltersInUse(): boolean {
    const state = this.baseFilters;
    const usersFiltered = Object.values(state.users).some((val) => !val);
    const layersFiltered = Object.values(state.layers).some((val) => !val);
    const othersFiltered = Object.values(state).some((val) => typeof val === 'boolean' && !val);

    return usersFiltered || layersFiltered || othersFiltered;
  }

  updateAnnotationBaseFilters(state: AnnotationFilterState) {
    this.baseFiltersSubject.next(state);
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
      let foundIndex = this.baseFilters.users.findIndex((item) => item.id === group.user?.id);
      const matchesSelectedUser = !!group.user && foundIndex > -1 && this.baseFilters.users[foundIndex].isChecked;
      foundIndex = this.baseFilters.users.findIndex((item) => item.id === UNKNOWN_USER);
      const matchesUnknownUser = !group.user && foundIndex > -1 && this.baseFilters.users[foundIndex].isChecked;

      if (!matchesSelectedUser && !matchesUnknownUser) {
        shouldInclude = false;
      }

      //Layers
      foundIndex = this.baseFilters.layers.findIndex((item) => item.id === group.annotations[0]?.layerId);
      const matchesSelectedLayer =
        !!group.annotations[0].layerId && foundIndex > -1 && this.baseFilters.layers[foundIndex].isChecked;
      foundIndex = this.baseFilters.layers.findIndex((item) => item.id === DEFAULT_LAYER);
      const matchesDefaultLayer =
        !group.annotations[0].layerId && foundIndex > -1 && this.baseFilters.layers[foundIndex].isChecked;

      if (!matchesSelectedLayer && !matchesDefaultLayer) {
        shouldInclude = false;
      }

      // Annotation Type
      const matchesNonTakeoff =
        (this.isNonTakeoff(group) || this.isWorkspace(group)) && !!this.baseFilters.showNonTakeoff;
      const matchesLinkedTakeoff = this.isLinked(group) && !!this.baseFilters.showLinked;
      const matchesUnlinkedTakeoff = this.isUnlinked(group) && !!this.baseFilters.showUnlinked;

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
