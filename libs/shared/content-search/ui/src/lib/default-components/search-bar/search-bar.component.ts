import { Component, OnInit, EventEmitter } from '@angular/core';
import { ISearchPanelComponent } from '../../interfaces/search-panel-component';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent implements ISearchPanelComponent {
  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();

  constructor() { }

  onSearch = () => {
    this.searchTermChange.emit(this.searchText);
  }
}
