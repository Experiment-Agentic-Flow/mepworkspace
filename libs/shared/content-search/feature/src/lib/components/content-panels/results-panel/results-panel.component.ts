import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { ResultsComponent } from '../../components/results/results.component';
import { ColumnService } from '../../services/column-service';
import { SearchResultsViewModel } from 'libs/shared/content-providers/src/lib/models/search-view.model';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss']
})
export class ResultsPanelComponent implements AfterViewInit {

  @ViewChild(ResultsComponent, { static: false }) resultsComponent;

  constructor(private columnService: ColumnService, public sanitizer: DomSanitizer) { }

  ngAfterViewInit(): void {
    this.resultsComponent.gridColumns$ = this.columnService.getGridColumns();

    //!!!TODO : Drop once real data hooked-up...
    this.resultsComponent.searchResults$ = this.generateSampleResult();
  }

  // Drop once real data hooked-up...
  generateSampleResult(): Observable<SearchResultsViewModel[]> {
    const results: SearchResultsViewModel[] = [
      { id: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      { id: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      { id: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
    ];
    return of(results);
  }
}
