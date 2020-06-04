import { Component, OnInit, Input } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentSearchResults } from './content-search-results';
import { GridColumn } from './grid-column';
import { SearchResultsViewModel } from 'libs/shared/content-providers/src/lib/models/search-view.model';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss']
})
export class ResultsGridComponent implements ContentSearchResults, OnInit {

  @Input() gridColumns$: Observable<GridColumn[]> = of([]);
  @Input() searchResults$: Observable<SearchResultsViewModel[]> = of([]);

  constructor() {}

  ngOnInit() {
  }
}
