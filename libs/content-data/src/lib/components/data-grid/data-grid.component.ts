import { Component, OnInit, Output, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { map, switchMap, take, takeWhile } from 'rxjs/operators';
import { Observable, combineLatest } from 'rxjs';
import { ContentDataService } from '../../services/content-data.service';
import { DxDataGridComponent } from 'devextreme-angular';
import { LuckinsSearchResultsViewModel } from '../../models/luckins-search-view.model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit, OnDestroy {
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
  isEUContent = false;
  showRowAndColumnLines: boolean;
  enableHeaderFilterAndSearch = true;
  sortingMode = 'single';
  readonly pageSize: number = 5;
  isAlive = true;
  isPageChanged = true;

  constructor(
    public sanitizer: DomSanitizer,
    private contentDataFacade: ContentDataFacade,
    private contentDataService: ContentDataService,
    private contentDataStateService: StateService
  ) {}

  ngOnInit() {
    this.noDataGridText$ = this.contentDataService.noDataGridText$;
    this.showGridSpinner$ = this.contentDataService.showGridSpinner$;
    this.searchingGrid$ = this.contentDataService.isSearchingStatus$;

    this.contentDataStateService.isEUContent$.pipe(take(1)).subscribe(result => {
      this.isEUContent = result;
      if (this.isEUContent) {
        this.sortingMode = 'none';
        this.enableHeaderFilterAndSearch = false;
      }
    });

    this.searchResults$
      .pipe(
        takeWhile(() => this.isAlive),
        map(results => {
          if (!this.firstInit) {
            this.contentDataService.showGridSpinner(false);
            this.contentDataService.setIsSearchingStatus(false);

            //show grid lines only when results are loaded
            this.showRowAndColumnLines = true;

            //used for UK paging
            this.searchResult = results;

            //used to execute onOptionChanged when the page is changed from UI pager
            this.isPageChanged = true;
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
        takeWhile(() => this.isAlive),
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

    combineLatest([this.contentDataService.isPageResetOnSearch$, this.contentDataStateService.isEUContent$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([isPageResetOnSearch, isEUContent]) => {
        if (isPageResetOnSearch && isEUContent) {
          //used to not execute onOptionChanged when the page is reset between searches
          this.isPageChanged = false;
          this.dataGrid.instance.pageIndex(0);
        }
      });
  }

  rowClicked(event) {
    this.selectedItemId = event.data.fittingEntryID || event.data.tsiItemCode;
    this.contentDataFacade.selectRowItem(this.selectedItemId);
    if (event.data.tsiItemCode) {
      this.contentDataService.showDetailsSpinner(true);
      this.contentDataService.showItemDetails(false);
      this.contentDataService.showNoItemDetails(false);
    }
  }

  onOptionChanged(event) {
    if (event.fullName === 'paging.pageIndex' && this.isPageChanged) {
      //deselect rows when switching pages
      const keys = this.dataGrid.instance.getSelectedRowKeys();
      this.dataGrid.instance.deselectRows(keys);

      if (this.isEUContent) {
        //cancel previous request
        this.contentDataFacade.cancelLoadPaging();

        //in case the item details are still loading, stop the request
        this.contentDataFacade.cancelLoadItemDetails();
        this.contentDataService.showDetailsSpinner(false);

        //disable use selected item button
        this.contentDataFacade.clearSelectedId();

        //skip and take handle the number of items per page
        const skip = this.pageSize * event.value;
        const take = this.pageSize;
        const itemsOnPage = this.searchResult.slice(skip, skip + take);

        //check if items are already loaded for this page
        if (this.itemsAreLoaded(itemsOnPage)) {
          //reset these in order to not show spinner and show datagrid lines when items are loaded
          this.showRowAndColumnLines = true;
          this.contentDataService.showGridSpinner(false);
          this.contentDataService.setIsSearchingStatus(false);
          return; //skip the cancelLoadPaging and loadDataSourceItems as there are already loaded results
        }

        //when a new page is loading, the grid lines should not be shown
        this.showRowAndColumnLines = false;
        this.contentDataService.showGridSpinner(true);
        this.contentDataService.setIsSearchingStatus(true);

        //load next page
        this.contentDataFacade.loadDataSourceItems(itemsOnPage);
      }
    }
  }

  itemsAreLoaded(itemsOnPage: LuckinsSearchResultsViewModel[]): boolean {
    let isLoaded = true;
    for (const item of itemsOnPage) {
      //check by catalogueNumber (should be set when item was previously loaded) if item is loaded
      if (item.catalogueNumber == null) {
        isLoaded = false;
        break;
      }
    }
    return isLoaded;
  }

  ngOnDestroy() {
    this.isAlive = false;
    this.contentDataService.resetPageOnSearch(false);
  }
}
