import { Component, Input } from '@angular/core';
import { ISearchFilterPanelComponent } from '../../interfaces/filter-panel-component';
import { FilterCategory } from '../../interfaces/filter-category';

@Component({
  selector: 'mep-content-search-filter',
  templateUrl: './search-filter.component.html',
  styleUrls: ['./search-filter.component.scss']
})
export class SearchFilterComponent implements ISearchFilterPanelComponent {
  @Input() filterCategories: FilterCategory[];

  constructor() { }
}
