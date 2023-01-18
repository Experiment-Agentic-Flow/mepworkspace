import { Component, EventEmitter, Input } from '@angular/core';
import { ISearchPanelComponent } from '../../models/search-panel-component';
import { SearchComponentConfig } from '../../models/search-component-config';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent implements ISearchPanelComponent {
  @Input() config: SearchComponentConfig;
  @Input() isFilterIconVisible = false;
  @Input() isResultFilteringActive = false;
  @Input() isResultFilterApplied = false;
  @Input() isResultFilteringEnabled = false;

  isFilterTooltipVisible = false;
  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();
  clearSearch: EventEmitter<void> = new EventEmitter();
  searchProviderChanged: EventEmitter<string> = new EventEmitter();
  resultFilterClicked = new EventEmitter<void>();

  searchProviders = new Array<{ id: string; name: string }>();
  selectedSearchProviderId = '';

  constructor() {}

  onSearch() {
    this.searchTermChange.emit(this.searchText);
  }

  onSearchTextChange(searchText) {
    this.searchText = searchText;
  }

  onClear() {
    this.searchText = '';
    this.clearSearch.emit();
  }

  onContentSourceChange(searchProviderId) {
    this.searchProviderChanged.emit(searchProviderId);
  }

  onShowing(_: any) {
    //Do not remove, added so the tooltip text appears first time its hovered over
  }

  onFilterIconClick() {
    this.resultFilterClicked.emit();
  }

  toggleFilterTooltipVisibility() {
    this.isFilterTooltipVisible = !this.isFilterTooltipVisible;
  }
}
