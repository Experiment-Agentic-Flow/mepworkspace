import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService,  SearchResultsViewModel, FittingDataFilter } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { DomSanitizer } from '@angular/platform-browser';
 
//import { flatMap } from 'rxjs/operators';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {

  @Output() createNewItem: EventEmitter<string> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<string> = new EventEmitter();
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();

  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild('searchForm') searchForm: DxFormComponent;
  searchItem = { searchTerm: '' };
  showSearchResults = false;
  createItemText: string;

  searchResults: SearchResultsViewModel[];
  currentKey = -1;
  fittingEntryId: string;
  searchTerm$: Observable<string>;
  constructor(private ticksheetService: TicksheetService, public sanitizer: DomSanitizer) { }

  ngOnInit() {
    this.btnSelectItem.disabled = true;
    this.initSearchTerm();
  }

  initSearchTerm() {
    this.ticksheetService.onItemToSearch.subscribe(message => {
      this.searchItem.searchTerm = message;
      this.createItemText = this.searchItem.searchTerm; 
    });
  }
    
  onCancel() {
    this.cancelNewItem.emit();
  }

  onSelectItem() {
    this.addNewBDItem.emit(this.fittingEntryId);
  }
  rowClicked(event) {

    if (event.rowType !== "data")
      return;
    if (this.currentKey > -1 && this.currentKey !== event.key) {
      const prevIndex = event.component.getRowIndexByKey(this.currentKey);
      event.component.getRowElement(prevIndex).forEach(el => el.classList.remove("customColor"));

    }
    this.currentKey = event.key;
    setTimeout(() => {
      const index = event.component.getRowIndexByKey(this.currentKey);
      event.component.getRowElement(index).forEach(el => el.classList.add("customColor"));
    }, 0);

    this.fittingEntryId = event.data.fittingEntryID,
    this.btnSelectItem.disabled = false;

    //consider a confirm dialog and consider checking for dups first in grid
  }

  rowPreparedHandler(event) {
    if (event.rowType !== "data")
      return;

    setTimeout(() => {
      const isEditing = event.rowElement.querySelector(".dx-focused") != null;
      if (isEditing && !event.rowElement.classList.contains("customColor")) { // a new row is editing 
        const prevIndex = event.component.getRowIndexByKey(this.currentKey);
        event.component.getRowElement(prevIndex).forEach(el => el.classList.remove("customColor"));
        event.rowElement.classList.add("customColor");
        this.currentKey = event.key;
      }
    }, 50);
  }

  onCreateNewItem() {
    this.createNewItem.emit(this.searchItem.searchTerm);
  }

  onSearch() {
    const catalogBody: FittingDataFilter = {
      searchWords: this.searchItem.searchTerm,
      unitsName: "Imperial", //this.system.uom.indexOf("Imperial") === 0 ? "Imperial" : "Metric",
      startRecordIndex: 0,
      recordCount: 1000
    }

    this.ticksheetService.searchBuildingData(catalogBody).subscribe(results => {
      results.forEach(x=>{ 
        x.base64Image = 'data:image/png;base64,'+x.base64Image;
      });
      this.searchResults = results;
    });
    this.showSearchResults = true;
  
  }
}
