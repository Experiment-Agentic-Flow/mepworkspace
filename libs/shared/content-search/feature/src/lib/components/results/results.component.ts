import { Component, OnInit, Input } from '@angular/core';
import { Observable, of } from 'rxjs';
import { GridColumn } from '../../models/grid-column.model';
import { LuckinsSearchResultsViewModel } from '../../models/luckins-search-view.model';
import { ContentSearchResults } from '../../models/content-search-results';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponent implements ContentSearchResults, OnInit {

  @Input() gridColumns$: Observable<GridColumn[]> = of([]);
  @Input() searchResults$: Observable<LuckinsSearchResultsViewModel[]> = of([]);

  constructor() {}

  ngOnInit() {
  }
}
