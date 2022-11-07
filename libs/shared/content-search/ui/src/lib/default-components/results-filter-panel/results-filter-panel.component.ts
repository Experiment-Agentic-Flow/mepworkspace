import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IResultsFilterPanelComponent } from '../../interfaces/results-filter-panel-component';

@Component({
  selector: 'mep-results-filter-panel',
  templateUrl: './results-filter-panel.component.html',
  styleUrls: ['./results-filter-panel.component.scss'],
})
export class ResultsFilterPanelComponent implements IResultsFilterPanelComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<any>();

  onPanelClose() {
    this.close.emit();
  }
}
