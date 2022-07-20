import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationFilterState } from '@hcworkspace/shared/annotations/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, withLatestFrom, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationFiltersService } from '../../services/annotation-filters.service';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss'],
})
export class AnnotationFiltersPanelComponent implements OnInit, OnDestroy {
  filterState: AnnotationFilterState;  
  annotationTypes: { name: any; key: string }[];
  isUnlinkedEnabled: boolean;
  isLayersEnabled: boolean;
  readonly unsubscribe = new Subject();

  constructor(
    private annotationFiltersService: AnnotationFiltersService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stateService.enableUnlinkedFeature$
      .pipe(take(1), withLatestFrom(this.stateService.featureLayers$))
      .subscribe(([enableUnlinkedFeature, enableLayersFeature]) => {
        this.isUnlinkedEnabled = enableUnlinkedFeature;
        this.isLayersEnabled = enableLayersFeature;
      });
  }
  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
    this.annotationTypes = [
      { name: this.translocoService.translate('sharedAnnotations.filters.nonTakeoff'), key: 'showNonTakeoff' },
      { name: this.translocoService.translate('sharedAnnotations.filters.linked'), key: 'showLinked' },
    ];

    if (this.isUnlinkedEnabled) {
      this.annotationTypes.push({
        name: this.translocoService.translate('sharedAnnotations.filters.unlinked'),
        key: 'showUnlinked',
      });
    }

    this.annotationFiltersService.baseFilters$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationBaseFilters) => {
      this.filterState = annotationBaseFilters;
    });
  }

  onCheckboxChange(e) {
    this.annotationFiltersService.updateAnnotationBaseFilters(this.filterState);
  }
}
