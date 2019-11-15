import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { map, switchMap, take } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ContentDataService } from '../../services/content-data.service';
import { DxDataGridComponent } from 'devextreme-angular';
import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsSearchResultsViewModel } from '../../models/luckins-search-view.model';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  @ViewChild('bdGridView', { static: true }) dataGrid: DxDataGridComponent;
  @Output() itemDetailsEvent = new EventEmitter<LuckinsFittingViewModel>();
  showGridSpinner$: Observable<boolean>;
  noDataGridText$: Observable<string>;
  selectedItemId: string;
  searchResults$ = this.contentDataFacade.allContentData$;
  gridColumns$ = this.contentDataFacade.gridColumns$;
  searchingGrid$: Observable<boolean>;
  itemDetails: LuckinsFittingViewModel;
  firstInit: boolean = true;
  searchResult: any[];
  isUkLicense = false;
  showRowAndColumLines: boolean;

  constructor(
    public sanitizer: DomSanitizer,
    private contentDataFacade: ContentDataFacade,
    private contentDataService: ContentDataService,
    private licenseFacade: LicenseFacade
  ) {}


  ngOnInit() {
    this.noDataGridText$ = this.contentDataService.noDataGridText$;
    this.showGridSpinner$ = this.contentDataService.showGridSpinner$;
    this.searchingGrid$ = this.contentDataService.isSearchingStatus$;

    this.licenseFacade.isUkLicenseFlag$.pipe(take(1)).subscribe(result => this.isUkLicense = result);

    this.searchResults$
      .pipe(
        map(results => {
          if(!this.firstInit) {
            if(results.length !== 0){
              this.searchResult = results;
              this.contentDataService.showGridSpinner(false);
              this.contentDataService.setIsSearchingStatus(false);

              this.showRowAndColumLines = true;
            }
          }

          if (results == null || results.length == 0) {
            if (this.firstInit) {
              this.firstInit = false;
            } else {
              this.contentDataService.showGridSpinner(false);
              this.contentDataService.setIsSearchingStatus(false);
              this.contentDataService.setNoDataGridText('No results found');
            }
            this.contentDataService.setError(null); //if any error occured previously, reset it
          }
        }),
        switchMap(() =>
          this.contentDataService.error$.pipe(
            map(error => {
              if (!(error == null)) {
                this.contentDataService.showGridSpinner(false);
                if (error.message) {
                  this.contentDataService.setIsSearchingStatus(false);
                  this.contentDataService.setNoDataGridText('An error occurred with your search, please try again.');
                }
              }
            })
          )
        )
      )
      .subscribe();

    this.contentDataFacade.itemDetails$
      .pipe(
        map(result => {
          if (!(result == null)) {
            this.itemDetails = result;
            this.itemDetailsEvent.emit(this.itemDetails);
            this.contentDataService.showItemDetails(true);
            this.contentDataService.showDetailsSpinner(false);
          } else {
            this.contentDataService.showDetailsSpinner(false);
            this.contentDataService.showItemDetails(false);
          }
          this.contentDataService.setError(null); //if any error occured previously, reset it
        }),
        switchMap(() =>
          this.contentDataService.error$.pipe(
            map(error => {
              if (!(error == null)) {
                this.contentDataService.showDetailsSpinner(false);
              }
            })
          )
        )
      )
      .subscribe();
  }

  rowClicked(event) {
    this.selectedItemId = event.data.fittingEntryID || event.data.tsiItemCode;
    this.contentDataFacade.selectRowItem(this.selectedItemId);
    if (event.data.tsiItemCode) {
      this.contentDataService.showDetailsSpinner(true);
      this.contentDataService.showItemDetails(false);
    }
  }


  onOptionChanged(event) {
    if(this.isUkLicense){
      if (event.fullName === "paging.pageIndex") {
        console.log("page: " + event.value);

        let skip = 5*event.value;

        if(this.checkForItemsToLoad(this.searchResult, {skip, take: 5})){
          return;
        }

        this.showRowAndColumLines = false;

        this.contentDataService.showGridSpinner(true);
        this.contentDataService.setIsSearchingStatus(true);

        this.contentDataFacade.cancelLoadPaging();

        let params = '?';
        params += 'skip=' + skip;
        params += '&take=' + 5;
        this.contentDataFacade.loadDataSourceItems(this.searchResult, params);
      }
    }
  }

  checkForItemsToLoad(listOfItems: LuckinsSearchResultsViewModel[], params: any): boolean{
    let isLoaded = true;
    let itemsOnPage = listOfItems.slice(params.skip, params.skip + params.take);
    itemsOnPage.forEach(item => {
      if(item.catalogueNumber === null || undefined){
        isLoaded = false;
        return;
      }
    });
    return isLoaded;
  }
}
