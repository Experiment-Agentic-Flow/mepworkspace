import { Component, OnInit, ViewChild, EventEmitter } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { ContentSearchBarComponent } from '../../../models/content-search-component';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent implements OnInit, ContentSearchBarComponent {

  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  onSearch() {
    this.searchTermChange.emit(this.searchText);
  }
}
