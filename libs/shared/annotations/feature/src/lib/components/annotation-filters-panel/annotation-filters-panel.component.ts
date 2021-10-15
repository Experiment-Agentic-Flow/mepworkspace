import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgModel } from '@angular/forms';
import { Annotation, AnnotationFilterChangeEvent, AnnotationFilterState, AnnotationUser } from '@hcworkspace/shared/annotations/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss']
})
export class AnnotationFiltersPanelComponent implements OnInit {

  @Output() annotationFilterChange: EventEmitter<AnnotationFilterChangeEvent> = new EventEmitter();

  @Input() filterState: AnnotationFilterState;
  @Input() users: AnnotationUser[] = [];
  annotationTypes: { name: any; value: string; }[];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {

    this.annotationTypes = [
      { name: this.translocoService.translate('sharedAnnotations.filters.nonTakeoff'), value: '' },
      { name: this.translocoService.translate('sharedAnnotations.filters.linked'), value: '' },
      { name: this.translocoService.translate('sharedAnnotations.filters.unlinked'), value: '' }
    ]
  }

  onCheckboxChange(e, category) {
    const filterChangeEvent: AnnotationFilterChangeEvent = {
      state: this.filterState,
      category: category
    }
    this.annotationFilterChange.emit(filterChangeEvent);
  }

}
