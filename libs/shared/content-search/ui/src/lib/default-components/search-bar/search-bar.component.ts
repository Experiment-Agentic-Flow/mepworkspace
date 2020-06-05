import { Component, OnInit, EventEmitter } from '@angular/core';
import { ContentSearchBarComponent } from './content-search-bar-component';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent implements OnInit, ContentSearchBarComponent {
  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  onSearch = () => {
    this.searchTermChange.emit(this.searchText);
  }
}
