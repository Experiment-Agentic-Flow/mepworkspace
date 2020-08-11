import { Component } from '@angular/core';
import { ISearchFilterPanelComponent } from '../../interfaces/filter-panel-component';

@Component({
  selector: 'mep-content-search-filter',
  templateUrl: './search-filter.component.html',
  styleUrls: ['./search-filter.component.scss']
})
export class SearchFilterComponent implements ISearchFilterPanelComponent {
  constructor() { }
}
