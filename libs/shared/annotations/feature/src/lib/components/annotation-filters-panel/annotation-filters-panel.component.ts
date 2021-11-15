import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AnnotationFilterChangeEvent, AnnotationFilterState, AnnotationUser } from '@hcworkspace/shared/annotations/model';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss']
})
export class AnnotationFiltersPanelComponent implements OnInit {

  @Output() annotationFilterChange: EventEmitter<AnnotationFilterChangeEvent> = new EventEmitter();

  @Input() filterState: AnnotationFilterState;
  @Input() users: AnnotationUser[] = [];
  annotationTypes: { name: any; key: string; }[];
  isUnlinkedEnabled: boolean;

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.enableUnlinkedFeature$.pipe(take(1)).subscribe(enableUnlinkedFeature => {
        this.isUnlinkedEnabled = enableUnlinkedFeature;
    });
  }

  ngOnInit(): void {

    this.annotationTypes = [
      { name: this.translocoService.translate('sharedAnnotations.filters.nonTakeoff'), key: 'showNonTakeoff' },
      { name: this.translocoService.translate('sharedAnnotations.filters.linked'), key: 'showLinked' }
    ];

    if(this.isUnlinkedEnabled) {
      this.annotationTypes.push({ name: this.translocoService.translate('sharedAnnotations.filters.unlinked'), key: 'showUnlinked' });
    }
  }

  onCheckboxChange(e, category) {
    const filterChangeEvent: AnnotationFilterChangeEvent = {
      state: this.filterState,
      category: category
    }
    this.annotationFilterChange.emit(filterChangeEvent);
  }

}
