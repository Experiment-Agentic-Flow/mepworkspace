import { Component, Input, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ISearchResultsPanelComponent } from '../../interfaces/results-panel-component';
import { ResultsComponentConfig } from '../../interfaces/results-component-config';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResultsGridComponent implements ISearchResultsPanelComponent {
  private _config: ResultsComponentConfig;
  get config(): ResultsComponentConfig {
    return this._config;
  }
  @Input('config') set config(value: ResultsComponentConfig) {
    this._config = value;
    this.ref.detectChanges();
  }

  private _searchResults: any[] = [];
  get searchResults(): any[] {
    return this._searchResults;
  }
  @Input('searchResults') set searchResults(value: any[]) {
    if (value) {
      this._searchResults = value;
      this.ref.detectChanges();
    }
  }

  constructor(private ref: ChangeDetectorRef) {}
}
