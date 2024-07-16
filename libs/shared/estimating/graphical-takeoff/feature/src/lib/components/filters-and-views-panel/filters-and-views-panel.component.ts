import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-filters-and-views-panel',
  templateUrl: './filters-and-views-panel.component.html',
  styleUrls: ['./filters-and-views-panel.component.scss'],
})
export class FiltersAndViewsPanelComponent {
  @Input() activeDrawing: Drawing = null;
  @Input() selectedEstimateId = null;
  @Input() showViews = false;
  @Input() showDrawings = false;

  @Output() pinnedViewSelected: EventEmitter<any> = new EventEmitter<{ id: string }>();

  onPinnedViewSelected(id) {
    this.pinnedViewSelected.emit(id);
  }
}
