import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import {
  AnnotationFilterChangeEvent,
  AnnotationFilterState,
  AnnotationUser,
} from '@hcworkspace/shared/annotations/model';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, withLatestFrom, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingFiltersService } from '../../services/drawing-filters.service';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss'],
})
export class AnnotationFiltersPanelComponent implements OnInit, OnDestroy {
  @Output() annotationFilterChange: EventEmitter<AnnotationFilterChangeEvent> = new EventEmitter();

  filterState: AnnotationFilterState;
  users: AnnotationUser[] = [];
  layers: LayerNode[] = [];
  annotationTypes: { name: any; key: string }[];
  isUnlinkedEnabled: boolean;
  isLayersEnabled: boolean;
  readonly unsubscribe = new Subject();

  constructor(
    private drawingFiltersService: DrawingFiltersService,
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

    this.drawingFiltersService.baseFilters$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationBaseFilters) => {
      this.filterState = annotationBaseFilters.annotationFilterState;
      this.users = annotationBaseFilters.annotationUsers;
      this.layers = annotationBaseFilters.annotationLayers;
    });
  }

  onCheckboxChange(e, category) {
    // const filterChangeEvent: AnnotationFilterChangeEvent = {
    //   state: this.filterState,
    //   category: category,
    // };
    this.drawingFiltersService.updateAnnotationBaseFilters(this.filterState);
    //this.annotationFilterChange.emit(filterChangeEvent);
  }
}
