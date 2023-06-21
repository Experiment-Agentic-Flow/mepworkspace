import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationBaseFilter,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupUser,
  DEFAULT_LAYER,
  UNKNOWN_USER,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class AnnotationFiltersService {
  private filterTakeoffIds: string[] = null;
  private hasAnnotationFiltersInUse: boolean;
  private isUnlinkedEnabled: boolean;
  private isEstimatingFilteringEnabled: boolean;

  constructor(
    private translocoService: TranslocoService,
    private stateService: StateService,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsFacade: AnnotationsFacade
  ) {
    this.stateService.enableUnlinkedFeature$.pipe(take(1)).subscribe((enableUnlinkedFeature) => {
      this.isUnlinkedEnabled = enableUnlinkedFeature;
    });
    this.annotationsFacade.isEstimatingFilteringEnabled$.subscribe((isEstimationFilteringToggled) => {
      this.isEstimatingFilteringEnabled = isEstimationFilteringToggled;
    });
  }

  public get annotationFiltersInUse() {
    return this.hasAnnotationFiltersInUse;
  }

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
    const baseFilters = this.baseFilters;
    baseFilters.isDisabled = Boolean(this.filterTakeoffIds);
    this.baseFiltersSubject.next(baseFilters);
  }

  private defaultAnnotationFilterState(): AnnotationFilterState {
    const result = new AnnotationFilterState();
    result.annotationTypes = this.annotationTypesFilters();
    return result;
  }

  private annotationTypesFilters(): AnnotationBaseFilter[] {
    const annotationTypes: AnnotationBaseFilter[] = [];
    const showNonTakeoff: AnnotationBaseFilter = {
      id: 'showNonTakeoff',
      name: this.translocoService.translate('sharedAnnotations.filters.nonTakeoff'),
      isChecked: true,
    };
    annotationTypes.push(showNonTakeoff);

    if (this.isUnlinkedEnabled) {
      const showUnlinked: AnnotationBaseFilter = {
        id: 'showUnlinked',
        name: this.translocoService.translate('sharedAnnotations.filters.unlinked'),
        isChecked: true,
      };
      annotationTypes.push(showUnlinked);
    }

    const showLinked: AnnotationBaseFilter = {
      id: 'showLinked',
      name: this.translocoService.translate('sharedAnnotations.filters.linked'),
      isChecked: true,
    };
    annotationTypes.push(showLinked);
    return annotationTypes;
  }

  updateAnnotationFilterCategories(annotationGroups: AnnotationGroup[], layers: LayerNode[], reset: boolean) {
    if (annotationGroups) {
      const foundUsers: AnnotationGroupUser[] = [];
      const foundLayers: LayerNode[] = [];
      const newStateUsers: AnnotationBaseFilter[] = [];
      const newStateLayers: AnnotationBaseFilter[] = [];
      const annotationFilterState = reset ? this.defaultAnnotationFilterState() : this.baseFilters;
      annotationGroups.forEach((group) => {
        if (group.annotations.some((annotation) => annotation.hidden !== true)) {
          // if unknown user, i18n value for name will be set in filter panel component
          const tempUser = group.user ?? { id: UNKNOWN_USER, name: '' };
          const seenUser = foundUsers.some((user) => user.id === tempUser.id);
          if (!seenUser) {
            foundUsers.push(tempUser);
            const index = annotationFilterState.users.findIndex((item) => item.id === tempUser.id);
            const userFilter: AnnotationBaseFilter = {
              id: tempUser.id,
              name: tempUser.name,
              isChecked: index > -1 ? annotationFilterState.users[index].isChecked : true,
            };
            newStateUsers.push(userFilter);
          }

          const tempLayer = group.annotations[0].layerId ?? DEFAULT_LAYER;
          const seenLayer = foundLayers.some((layer) => layer?.id === tempLayer);
          if (!seenLayer && tempLayer && layers) {
            const layer = layers.find((l) => l?.id === tempLayer);
            if (layer) {
              foundLayers.push(layer);
              const index = annotationFilterState.layers.findIndex((item) => item.id === layer.id);
              const layerFilter: AnnotationBaseFilter = {
                id: layer.id,
                name: layer.nodeName,
                isChecked: index > -1 ? annotationFilterState.layers[index].isChecked : true,
              };
              newStateLayers.push(layerFilter);
            } else {
              foundLayers.push({ id: tempLayer, nodeName: tempLayer } as LayerNode);
              console.error('Annotation layer not found id: ' + tempLayer);
              newStateLayers.push({
                id: tempLayer,
                name: tempLayer,
                isChecked: true,
              });
            }
          }
        }
      });

      annotationFilterState.users = newStateUsers;
      annotationFilterState.layers = newStateLayers;

      this.baseFiltersSubject.next(annotationFilterState);
      this.hasAnnotationFiltersInUse = reset ? false : this.checkFiltersInUse();
    }
  }

  private checkFiltersInUse(): boolean {
    const state = this.baseFilters;
    const usersFiltered = state.users.some((val) => !val.isChecked);
    const layersFiltered = state.layers.some((val) => !val.isChecked);
    const othersFiltered = state.annotationTypes.some((val) => !val.isChecked);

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

    if (this.filterTakeoffIds && this.isEstimatingFilteringEnabled) {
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
      let annotationType = this.baseFilters.annotationTypes.find((item) => item.id === 'showNonTakeoff');
      const matchesNonTakeoff = (this.isNonTakeoff(group) || this.isWorkspace(group)) && annotationType.isChecked;
      annotationType = this.baseFilters.annotationTypes.find((item) => item.id === 'showLinked');
      const matchesLinkedTakeoff = this.isLinked(group) && annotationType.isChecked;
      annotationType = this.baseFilters.annotationTypes.find((item) => item.id === 'showUnlinked');
      const matchesUnlinkedTakeoff = this.isUnlinked(group) && (annotationType ? annotationType.isChecked : true);

      if (!matchesNonTakeoff && !matchesLinkedTakeoff && !matchesUnlinkedTakeoff) {
        shouldInclude = false;
      }

      return shouldInclude;
    });

    filteredGroups.push(...temporaryLinksForDrawing);

    return filteredGroups;
  }

  private isNonTakeoff(group: AnnotationGroup) {
    return group.annotations.some(
      (annotation) =>
        !this.annotationObjectInfo.isWorkspace(annotation) && !this.annotationObjectInfo.isTakeoffType(annotation)
    );
  }

  private isWorkspace(group: AnnotationGroup) {
    return group.annotations.some((annotation) => this.annotationObjectInfo.isWorkspace(annotation));
  }

  private isLinked(group: AnnotationGroup) {
    return group.annotations.some((annotation) => this.annotationObjectInfo.isLinked(annotation));
  }

  private isUnlinked(group: AnnotationGroup) {
    return group.annotations.some(
      (annotation) => this.annotationObjectInfo.isTakeoffType(annotation) && !annotation.takeoffId
    );
  }
}
