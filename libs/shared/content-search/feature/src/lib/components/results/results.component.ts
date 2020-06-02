import { Component, OnInit, Input } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentSearchResults } from '../../models/content-search-results';
import { GridColumn } from '../../../../../../content-providers/src/lib/models/grid-column.model';
import { SearchResultsViewModel } from 'libs/shared/content-providers/src/lib/models/search-view.model';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponent implements ContentSearchResults, OnInit {

  @Input() gridColumns$: Observable<GridColumn[]> = of([]);
  @Input() searchResults$: Observable<SearchResultsViewModel[]> = of([]);

  constructor() {}

  ngOnInit() {
  }
}
