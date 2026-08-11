import { Component, computed, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { cloneDeep } from 'lodash';
import { combineLatest, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationFiltersPanelComponent implements OnInit, OnDestroy {
  /** baseFilters used in 2-way binding checkbox inputs */
  baseFilters: AnnotationFilterState;
  readonly anyFilterTakeoffIds$ = this.annotationsFacade.anyFilterTakeoffIds$;
  readonly isEstimatingFilteringEnabled$ = this.annotationsFacade.isEstimatingFilteringEnabled$;
  readonly areBaseFiltersDisabled$ = combineLatest([
    this.annotationsFacade.anyFilterTakeoffIds$,
    this.annotationsFacade.isEstimatingFilteringEnabled$,
  ]).pipe(
    map(([anyFilterTakeoffIds, isEstimatingFilteringEnabled]) => {
      return anyFilterTakeoffIds && isEstimatingFilteringEnabled;
    })
  );
  userNames: Record<string, string> = {};
  readonly isTakeoffChecked = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    return baseFilters.isLinkedChecked && baseFilters.isUnlinkedChecked;
  });
  readonly isTakeoffPartiallyChecked = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    return baseFilters.isLinkedChecked !== baseFilters.isUnlinkedChecked;
  });
  readonly unsubscribe = new Subject<void>();

  readonly hasVisibleWorkspaces = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    return Object.values(baseFilters.workspaces).some((w) => w.isVisible);
  });

  readonly hasVisiblePathways = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    return Object.values(baseFilters.pathways).some((p) => p.isVisible);
  });

  readonly hasVisibleAvoidanceAreas = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    return Object.values(baseFilters.avoidanceAreas).some((a) => a.isVisible);
  });

  readonly isVisibleLayersFilter = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    return Object.values(baseFilters.layers).some((l) => l.isVisible);
  });

  readonly areAllLayersChecked = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    const visibleLayers = Object.values(baseFilters.layers).filter((l) => l.isVisible);
    return visibleLayers.every((l) => l.checked);
  });

  readonly areLayersPartiallyChecked = computed(() => {
    const baseFilters = this.annotationsFacade.baseFilters();
    const visibleLayers = Object.values(baseFilters.layers).filter((l) => l.isVisible);
    return visibleLayers.some((l) => l.checked) && visibleLayers.some((l) => !l.checked);
  });

  keyValueLayerNamesComparator = (
    a: { key: string; value: { checked: boolean; isVisible: boolean; name: string } },
    b: { key: string; value: { checked: boolean; isVisible: boolean; name: string } }
  ) => {
    const nameA = this.baseFilters.layers[a.key].name;
    const nameB = this.baseFilters.layers[b.key].name;
    return nameA?.localeCompare(nameB);
  };

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationLayersApi: AnnotationLayersApi
  ) {}

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
    combineLatest([
      this.annotationsFacade.baseFilters$,
      this.annotationsFacade.annotationGroups$,
      this.annotationLayersApi.layers$,
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([baseFilters, annotationGroups, layers]) => {
        this.baseFilters = cloneDeep(baseFilters);

        for (let [layerId, layer] of Object.entries(baseFilters.layers)) {
          if (!layer.isVisible) {
            continue;
          }

          const layerName = layers.find((layer) => layer.id === layerId)?.name;
          this.baseFilters.layers[layerId].name = layerName || layerId;
        }

        this.userNames = {};
        for (let [userId, user] of Object.entries(baseFilters.users)) {
          if (!user.isVisible) {
            continue;
          }

          const userName = annotationGroups.find((annotationGroup) => annotationGroup.user?.id === userId)?.user.name;
          this.userNames[userId] = userName;
        }
      });
  }

  onTakeoffCheckboxChange() {
    const isChecked = !this.isTakeoffChecked();
    this.annotationsFacade.updateAnnotationBaseFilters({
      ...this.annotationsFacade.baseFilters(),
      isLinkedChecked: isChecked,
      isUnlinkedChecked: isChecked,
    });
  }

  onCheckboxChange() {
    this.annotationsFacade.updateAnnotationBaseFilters(this.baseFilters);
  }

  onSelectAllLayersCheckboxChange(checked: boolean) {
    const baseFilters = this.annotationsFacade.baseFilters();
    const updatedLayers = Object.fromEntries(
      Object.entries(baseFilters.layers).map(([key, layer]) => [key, { ...layer, checked }])
    );
    this.annotationsFacade.updateAnnotationBaseFilters({
      ...baseFilters,
      layers: updatedLayers,
    });
  }

  toggleEstimationFilters(enableEstimatingFiltersToggle) {
    this.annotationsFacade.toggleEstimatingFilters(enableEstimatingFiltersToggle.value);
  }
}
