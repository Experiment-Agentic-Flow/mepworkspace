import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService, SearchResultsViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-searchfilter-item',
  templateUrl: './searchfilter-item.component.html',
  styleUrls: ['./searchfilter-item.component.scss']
})
export class SearchfilterItemComponent implements OnInit {
  @Output() addNewBDFilterItem: EventEmitter<string> = new EventEmitter();
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();

  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild(DxFormComponent) searchForm: DxFormComponent;

  searchFilterResults: SearchResultsViewModel[];
  currentKey = -1;
  fittingEntryId: string;
  showSearchResults = false;
   
  constructor(private ticksheetService: TicksheetService) { }

  ngOnInit() {
    this.btnSelectItem.disabled = true;
  }
  onCancel() {
    this.cancelNewItem.emit();
  }

  onSelectItem() {
    this.addNewBDFilterItem.emit(this.fittingEntryId);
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

  // onCreateNewItem() {
  //   this.createNewItem.emit(this.searchItem.searchTerm);
  // }

  onSearch() {
    this.ticksheetService.searchBuildingData('90 copper elbow').subscribe(results => {
      this.searchFilterResults = results.data;
    });

    this.showSearchResults = true;
  
  }
}
