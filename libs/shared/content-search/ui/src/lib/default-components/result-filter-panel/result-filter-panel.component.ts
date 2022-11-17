import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ResultFilterCategory } from '../../interfaces/result-filter-category';
import { IResultFilterPanelComponent } from '../../interfaces/result-filter-panel-component';

@Component({
  selector: 'mep-result-filter-panel',
  templateUrl: './result-filter-panel.component.html',
  styleUrls: ['./result-filter-panel.component.scss'],
})
export class ResultFilterPanelComponent implements IResultFilterPanelComponent {
  @Input() filterCategories: Array<ResultFilterCategory> = [];
  @Input() isLoading = false;
  @Output() close = new EventEmitter<any>();

  onPanelClose() {
    this.close.emit();
  }
}
