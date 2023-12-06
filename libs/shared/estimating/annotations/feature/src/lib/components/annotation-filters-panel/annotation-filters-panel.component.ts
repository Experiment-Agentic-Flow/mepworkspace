import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AnnotationFiltersService } from '../../services/annotation-filters.service';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss'],
})
export class AnnotationFiltersPanelComponent implements OnInit, OnDestroy {
  filterState: AnnotationFilterState;
  isEstimatingFilteringToggled: boolean;
  readonly unsubscribe = new Subject<void>();

  constructor(
    private annotationFiltersService: AnnotationFiltersService,
    private annotationsFacade: AnnotationsFacade
  ) {}
  
  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
    this.annotationFiltersService.baseFilters$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationBaseFilters) => {
      this.filterState = annotationBaseFilters;
    });
    this.annotationsFacade.isEstimatingFilteringEnabled$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isEstimationFilteringToggled) => {
        this.isEstimatingFilteringToggled = isEstimationFilteringToggled;
      });
  }

  onCheckboxChange() {
    this.annotationFiltersService.updateAnnotationBaseFilters(this.filterState);
  }

  toggleEstimationFilters(enableEstimatingFiltersToggle) {
    this.annotationsFacade.toggleEstimatingFilters(enableEstimatingFiltersToggle.value);
    this.annotationFiltersService.updateAnnotationBaseFilters(this.filterState);
  }
}
