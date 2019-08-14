import { Component, OnInit, ViewChild } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { SearchResultsViewModel } from '../../models/search-view.model';
import { ContentDataService } from '../../services/content-data.service';
import { FittingDataFilter } from '../../models/fitting-data-filter.model';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  @ViewChild('searchForm', { static: true }) searchForm: DxFormComponent;
  searchItem ={ unitsOriginID: true, searchTerm: null, manufacturerID: null };
  createItemText: string;
  searchResults: SearchResultsViewModel[];
  showSearchResults = false;


  constructor(private contentDataService: ContentDataService, private facade: ContentDataFacade) {}

  ngOnInit() {
    this.initSearchTerm();

  }

  initSearchTerm() {
    this.contentDataService.onItemToSearch.subscribe(message => {
      this.searchItem.searchTerm = message;
      this.createItemText = this.searchItem.searchTerm;
    });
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
    this.facade.loadAll(catalogBody);

    // this.contentDataService.getContentData(catalogBody).subscribe(results => {
    //   results.forEach(x=>{
    //     x.base64Image = 'data:image/png;base64,'+x.base64Image;
    //   });
    //   this.searchResults = results;
    //   console.log(results[0].manufacturerName);
    // });


    // this.showSearchResults = true;
  }
  resetForm() {
    this.searchForm.instance.resetValues();
  }

}
