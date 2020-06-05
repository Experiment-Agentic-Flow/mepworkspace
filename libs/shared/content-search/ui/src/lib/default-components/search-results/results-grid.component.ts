import { Component, OnInit, Input } from '@angular/core';
import { Observable, of } from 'rxjs';
import { GridColumn } from './grid-column';
import { SearchResultsViewModel } from 'libs/shared/content-providers/src/lib/models/search-view.model';
import { ISearchResultsPanelComponent } from '../../interfaces/results-panel-component';
import { ResultsComponentParams } from './results-component-params';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss']
})
export class ResultsGridComponent implements ISearchResultsPanelComponent {

  @Input() config: ResultsComponentParams
  @Input() searchResults$: Observable<SearchResultsViewModel[]> = of([]);

  constructor() {}
  
}
