import { Component, Input } from '@angular/core';
import { ISearchResultsPanelComponent } from '../../interfaces/results-panel-component';
import { ResultsComponentConfig } from '../../interfaces/results-component-config';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss']
})
export class ResultsGridComponent implements ISearchResultsPanelComponent {

  @Input() config: ResultsComponentConfig;
  @Input() searchResults: any[] = [];

  constructor() { }
}
