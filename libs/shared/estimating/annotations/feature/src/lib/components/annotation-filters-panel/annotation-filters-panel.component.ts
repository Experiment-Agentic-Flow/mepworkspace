import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationFiltersService } from '../../services/annotation-filters.service';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss'],
})
export class AnnotationFiltersPanelComponent implements OnInit, OnDestroy {
  filterState: AnnotationFilterState;
  isEstimatingFilteringToggled: boolean;
  isLayersEnabled: boolean;
  readonly unsubscribe = new Subject();

  constructor(
    private annotationFiltersService: AnnotationFiltersService,
    private stateService: StateService,
    private annotationsFacade: AnnotationsFacade
  ) {
    this.stateService.featureLayers$.pipe(take(1)).subscribe((enableLayersFeature) => {
      this.isLayersEnabled = enableLayersFeature;
    });
  }
  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
    this.annotationFiltersService.baseFilters$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationBaseFilters) => {
      this.filterState = annotationBaseFilters;
    });
    this.annotationsFacade.isEstimatingFilteringEnabled$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isEstimationFilteringToggled ) => {
        this.isEstimatingFilteringToggled = isEstimationFilteringToggled;
      });
  }

  onCheckboxChange() {
    this.annotationFiltersService.updateAnnotationBaseFilters(this.filterState);
  }

  toggleEstimationFilters(enableEstimatingFiltersToggleValue: boolean) {
    this.annotationsFacade.toggleEstimatingFilters(enableEstimatingFiltersToggleValue);
    this.annotationFiltersService.updateAnnotationBaseFilters(this.filterState);
  }
}
