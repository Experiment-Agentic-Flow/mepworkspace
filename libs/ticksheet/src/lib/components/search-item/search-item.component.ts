import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxButtonComponent, DxFormComponent } from 'devextreme-angular';
import { TicksheetService,  SearchResultsViewModel, FittingDataFilter } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { DomSanitizer } from '@angular/platform-browser';
import { LuckinscallsService } from '@hcworkspace/luckinsmodule';

//import { flatMap } from 'rxjs/operators';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  @Output() createJobItem: EventEmitter<string> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<string> = new EventEmitter();
  @Output() cancelNewItem: EventEmitter<any> = new EventEmitter();
  @ViewChild("btnSelectItem") btnSelectItem: DxButtonComponent;
  @ViewChild('searchForm') searchForm: DxFormComponent;
  searchItem = { unitsOriginID: true, searchTerm: null, manufacturerID: null };
  showSearchResults = false;
  createItemText: string;
  manufacturers = [];
  searchResults: SearchResultsViewModel[];
  currentKey = -1;
  fittingEntryId: string;
  searchTerm$: Observable<string>;

  constructor(private ticksheetService: TicksheetService, public sanitizer: DomSanitizer, private luckinsCalls: LuckinscallsService) { }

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
    this.resetForm();
    this.cancelNewItem.emit();
  }

  onSelectItem() {
    this.addNewBDItem.emit(this.fittingEntryId);
  }
  rowClicked(event) {

    this.fittingEntryId = event.data.fittingEntryID
    this.btnSelectItem.disabled = false;

    //consider a confirm dialog and consider checking for dups first in grid
  }

  onCreateJobItem() {
    this.createJobItem.emit(this.searchItem.searchTerm);
  }

  onSearch() {
    const catalogBody: FittingDataFilter = {
      searchWords: this.searchItem.searchTerm,
      startRecordIndex: 0,
      recordCount: 1000,
      unitsOriginID:  this.searchItem.unitsOriginID ? 1: null,
      manufacturerID: this.searchItem.manufacturerID,
      productDisciplineID: 2
    }

    // this.ticksheetService.searchBuildingData(catalogBody).subscribe(results => {
    //   results.forEach(x=>{
    //     x.base64Image = 'data:image/png;base64,'+x.base64Image;
    //   });
    //   this.searchResults = results;
    // });

    this.luckinsCalls.getContentData(catalogBody).subscribe(results => {
      results.forEach(x=>{
        x.base64Image = 'data:image/png;base64,'+x.base64Image;
      });
      this.searchResults = results;
    });

    this.showSearchResults = true;

  }

  resetForm(){
    this.searchForm.instance.resetValues();
     //todo: figure out how to set the checkbox back to checked = true as it's the default value
  }
}
