import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-filters-and-views-panel',
  templateUrl: './filters-and-views-panel.component.html',
  styleUrls: ['./filters-and-views-panel.component.scss'],
})
export class FiltersAndViewsPanelComponent {
  @Input() activeDrawing: Drawing = null;
  @Input() filterAndViewsPanelTitleText: string;
  @Input() isFilterAndViewsPanelOpen = false;
  @Input() selectedEstimateId = null;
  @Input() showViews = false;
  @Input() showDrawings = false

  @Output() cancelTakeoff: EventEmitter<any> = new EventEmitter<{ id: string }>();
  @Output() onFilterAndViewsPanelClose: EventEmitter<any> = new EventEmitter<any>();

  constructor() {}

  onCancelCurrentTakeoff(id) {
    this.cancelTakeoff.emit(id);
  }

  filterAndViewsPanelClose() {
    this.isFilterAndViewsPanelOpen = false;
    this.onFilterAndViewsPanelClose.emit();
  }
}
