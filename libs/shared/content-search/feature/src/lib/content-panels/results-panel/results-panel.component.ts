import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { GridColumn } from '../../models/grid-column.model';
import { ColumnService } from '../../services/column-service';
import { LuckinsSearchResultsViewModel } from '../../models/luckins-search-view.model';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss']
})
export class ResultsPanelComponent implements OnInit {

  gridColumns$: Observable<GridColumn[]>;
  searchResults$: Observable<LuckinsSearchResultsViewModel[]>;

  constructor(private columnService: ColumnService, public sanitizer: DomSanitizer) { }

  ngOnInit() {
    this.gridColumns$ = this.columnService.getGridColumns();

    //!!!DROP...
    this.searchResults$ = this.generateSampleResult();
  }

  //!!!DROP...
  generateSampleResult(): Observable<LuckinsSearchResultsViewModel[]> {
    const results: LuckinsSearchResultsViewModel[] = [
      { tsiItemCode: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      { tsiItemCode: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      { tsiItemCode: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },

      // { tsiItemCode: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
      // { tsiItemCode: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
      // { tsiItemCode: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
      // { tsiItemCode: '1', catalogueNumber: 'CAT1', description: 'Desc 1', size: '10', finish: 'Steel', price: '100.00', per: 'Each' },
      // { tsiItemCode: '2', catalogueNumber: 'CAT2', description: 'Desc 2', size: '20', finish: 'Steel', price: '200.00', per: 'Each' },
      // { tsiItemCode: '3', catalogueNumber: 'CAT3', description: 'Desc 3', size: '30', finish: 'Steel', price: '300.00', per: 'Each' },
    ];
    return of(results);
  }
}
