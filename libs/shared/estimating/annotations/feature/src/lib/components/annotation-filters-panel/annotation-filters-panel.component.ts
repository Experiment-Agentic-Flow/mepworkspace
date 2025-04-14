import { Component, computed, effect, OnDestroy, OnInit } from '@angular/core';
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
  layerNames: Record<string, string> = {};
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

        this.layerNames = {};
        for (let [layerId, layer] of Object.entries(baseFilters.layers)) {
          if (!layer.isVisible) {
            continue;
          }

          const layerName = layers.find((layerNode) => layerNode.id === layerId)?.nodeName;
          this.layerNames[layerId] = layerName;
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

  toggleEstimationFilters(enableEstimatingFiltersToggle) {
    this.annotationsFacade.toggleEstimatingFilters(enableEstimatingFiltersToggle.value);
  }
}
