import { Component, OnDestroy, OnInit } from '@angular/core';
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
  isLayersEnabled: boolean;
  readonly unsubscribe = new Subject();

  constructor(private annotationFiltersService: AnnotationFiltersService, private stateService: StateService) {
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
  }

  onCheckboxChange() {
    this.annotationFiltersService.updateAnnotationBaseFilters(this.filterState);
  }
}
