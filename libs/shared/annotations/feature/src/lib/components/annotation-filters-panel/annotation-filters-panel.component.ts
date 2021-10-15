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

  filterState: AnnotationFilterState;
  @Input() users: AnnotationUser[] = [];
  annotationTypes: { name: any; key: string; }[];

  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {

    this.filterState = {
      users: {},
      showNonTakeoff: true,
      showUnlinked: true,
      showLinked: true,
    }

    if (this.users?.length > 0) {
      this.users.forEach(user => {
        this.filterState.users[user.id] = true;
      })
    }

    this.annotationTypes = [
      { name: this.translocoService.translate('sharedAnnotations.filters.nonTakeoff'), key: 'showNonTakeoff' },
      { name: this.translocoService.translate('sharedAnnotations.filters.linked'), key: 'showLinked' },
      { name: this.translocoService.translate('sharedAnnotations.filters.unlinked'), key: 'showUnlinked' }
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
