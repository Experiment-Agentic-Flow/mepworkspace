import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { ColumnService } from '../../services/column-service';
import { ResultsComponent } from '../../components/results/results.component';
import { LuckinsSearchResultsViewModel } from '../../models/luckins-search-view.model';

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

    //!!!TODO : DROP...
    this.resultsComponent.searchResults$ = this.generateSampleResult();
  }

  //!!!TODO: DROP...
  generateSampleResult(): Observable<LuckinsSearchResultsViewModel[]> {
    const results: LuckinsSearchResultsViewModel[] = [
      { tsiItemCode: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      { tsiItemCode: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      { tsiItemCode: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },

      // { tsiItemCode: '4', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '5', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '6', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
      // { tsiItemCode: '7', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '8', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '9', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
      // { tsiItemCode: '10', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '11', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '12', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
      // { tsiItemCode: '13', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '14', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '15', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
    ];
    return of(results);
  }
}
