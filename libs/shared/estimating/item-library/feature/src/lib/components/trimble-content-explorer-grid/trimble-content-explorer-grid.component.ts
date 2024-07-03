import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import {
  ISearchResultsPanelComponent,
  PageChangeParams,
  ResultsComponentConfig,
  SharedContentUnifiedSearchUiModule,
} from '@hcworkspace/shared/content/unified-search/ui';
import { TrimbleContentExplorerFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import cloneDeep from 'lodash/cloneDeep';
import { BehaviorSubject, Observable, Observer, Subject, filter, first, map, raceWith, take, takeUntil } from 'rxjs';
import { TrimbleContentExplorerGridColumnDefinition } from '../../grid-config/trimble-content-explorer-grid-column-definition';

@Component({
  selector: 'mep-trimble-content-explorer-grid',
  standalone: true,
  imports: [
    CommonModule,
    SharedContentUnifiedSearchUiModule,
    SharedUserInterfaceMepGridModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  templateUrl: './trimble-content-explorer-grid.component.html',
  styleUrl: './trimble-content-explorer-grid.component.scss',
  providers: [TrimbleContentExplorerGridColumnDefinition],
})
export class TrimbleContentExplorerGridComponent implements ISearchResultsPanelComponent, OnInit {
  @ViewChild('mepGrid') resultsGrid: MEPGridComponent;

  @Input() config: ResultsComponentConfig;
  @Input() paginationMode: 'client' | 'server';
  @Input() pageSize: number;
  @Input() enableColumnFilter: boolean;
  @Input() showBeginYourSearchImage = true;
  @Input() showNothingToSearchForImage = false;
  @Input() showSelectedItemHasNoResultsImage = false;

  @Output() pageChanged: EventEmitter<PageChangeParams> = new EventEmitter();
  @Output() componentBusy: EventEmitter<boolean> = new EventEmitter();
  @Output() rowDblClicked: EventEmitter<void> = new EventEmitter();

  private results$ = new BehaviorSubject({ data: [], pageNumber: 0, totalCount: 0 });
  private gridDataSource: DataSource;
  private isPageLoading = false;
  private readonly UNIT_PRICE_COLUMN = 'unitPrice';
  private readonly LABOR_HOURS_COLUMN = 'laborHours';
  private readonly PRICE_QUANTITY_COLUMN = 'priceQuantity';
  private unsubscribe = new Subject<void>();
  selectedItemsChanged: EventEmitter<Array<{ id: string }>> = new EventEmitter();
  gridOptions: MEPGridOptions;
  enableMultiSelect = false;
  selectedItems = [];

  constructor(
    private translocoService: TranslocoService,
    private trimbleContentExplorerGridColumnDefinition: TrimbleContentExplorerGridColumnDefinition,
    private trimbleContentExplorerFacade: TrimbleContentExplorerFacade,
  ) { }

  ngOnInit(): void {
    this.gridOptions = cloneDeep(this.config.gridOptions);
    this.gridOptions.columns = this.addTrimbleContentExplorerGridColumns(this.gridOptions.columns);
    this.gridDataSource = new DataSource(
      new CustomStore({
        key: 'id',
        onLoading: () => {
          this.isPageLoading = true;
        },
        load: (options) => {
          const currentPage = this.results$.value.pageNumber;
          const pageToLoad = options.skip > 0 ? options.skip / options.take + 1 : 1;

          // emit page change when the page to load differs from the currently loaded page and we have a loaded datasource i.e not initializing
          if (currentPage !== pageToLoad && this.gridDataSource.isLoaded()) {
            this.pageChanged.emit({ pageNumber: pageToLoad, pageSize: options.take });
          }

          const data = this.loadResults(pageToLoad)
            .then((result) => {
              return {
                data: cloneDeep(result.data),
                totalCount: result.totalCount,
              };
            });
          return data;
        },
        onLoaded: () => {
          this.isPageLoading = false;
        },
        update: (key, values) => {
          console.log('key: ' + key)
          console.log('values: ' + values)
          this.trimbleContentExplorerFacade.saveCustomData(values);
          const success$ = this.trimbleContentExplorerFacade.customDataUpdatedSuccess$.pipe(take(1));
          const failure$ = this.trimbleContentExplorerFacade.customDataUpdatedFailure$.pipe(take(1));
          return this.convertToPromise(success$, failure$);
        },
      }),

    );

    this.gridOptions.noDataText = this.translocoService.translateObject(
      'itemLibrary.trimbleContentExplorer.searchResults.noResultsText'
    );
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.headerFilter = {
      allowSearch: true,
      visible: this.enableColumnFilter,
    };
    this.gridOptions.stateStoring = { enabled: false };
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.allowUpdating = true;
    this.gridOptions.dataSource = this.gridDataSource;
    this.gridOptions.loadPanel = { enabled: false };
    this.gridOptions.remoteOperations = this.paginationMode === 'server' ? { paging: true } : false;
    this.gridOptions.paging.pageSize = this.pageSize;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.pager = { visible: 'auto', showInfo: false, showNavigationButtons: false };
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = this.paginationMode === 'client' ? 'single' : 'none';
    this.gridOptions.onContentReady = (e) => this.gridContentReady(e);

    // this.trimbleContentExplorerFacade.customDataUpdatedSuccess$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
    //   this.refreshGrid();
    // });
  }

  setSearchResults(results: any[]) {
    this.setPagedSearchResults(results, 1, results.length);
  }

  setPagedSearchResults(results: any[], pageNumber: number, totalCount: number) {
    // After changing page we immediately get a call to this function with the current page data
    // followed by a subsequent call with the data for the page that was requested
    //
    // When a search is performed we receive two invocations of this method. The first has a totalCount but no data
    // the second has the data and the totalCount. The below is a workaround for that scenario.
    //
    // Both of the above issues should be fixed upstream.
    if ((results.length === 0 && totalCount > 0) || (results.length > 0 && totalCount === 0) || !this.gridDataSource) {
      return;
    }

    if (results.length > 0) {
      this.emitComponentBusy(true);
    }

    // Need to clear the current page index when receiving data for first page and we are not currently on the first page
    // e.g. a new search was performed or search was cleared
    if (pageNumber === 1 && this.gridDataSource.pageIndex() >= 1) {
      this.gridDataSource.pageIndex(0);
    }

    // Publish the latest page data, the datasource load function is awaiting it.
    this.results$.next({ data: [...results], pageNumber, totalCount });

    // When data is received due to actions from outside of the component i.e. not from having changed page,
    // we need to notify the grid to load the data into the store.
    if (!this.isPageLoading) {
      this.gridDataSource.reload();
    }
  }

  gridContentReady(_) {
    this.emitComponentBusy(false);
  }

  private emitComponentBusy(isBusy: boolean) {
    if (!this.showBeginYourSearchImage) {
      this.componentBusy.emit(isBusy);
    }
  }

  private addTrimbleContentExplorerGridColumns(columns: MEPColumnOptions[]): MEPColumnOptions[] {
    const trimbleContentExplorerGridColumns = this.trimbleContentExplorerGridColumnDefinition.getColumns();

    this.insertColumnAfterGivenIndex(
      columns,
      this.UNIT_PRICE_COLUMN,
      trimbleContentExplorerGridColumns.find(
        (column) => column.dataField === this.trimbleContentExplorerGridColumnDefinition.discountMultiplier.dataField
      )
    );
    this.insertColumnAfterGivenIndex(
      columns,
      this.trimbleContentExplorerGridColumnDefinition.discountMultiplier.dataField,
      trimbleContentExplorerGridColumns.find(
        (column) => column.dataField === this.trimbleContentExplorerGridColumnDefinition.netPrice.dataField
      )
    );
    this.insertColumnAfterGivenIndex(
      columns,
      this.LABOR_HOURS_COLUMN,
      trimbleContentExplorerGridColumns.find(
        (column) => column.dataField === this.trimbleContentExplorerGridColumnDefinition.customLabor.dataField
      )
    );
    this.insertColumnAfterGivenIndex(
      columns,
      this.PRICE_QUANTITY_COLUMN,
      trimbleContentExplorerGridColumns.find(
        (column) => column.dataField === this.trimbleContentExplorerGridColumnDefinition.laborUnit.dataField
      )
    );

    return columns;
  }

  private insertColumnAfterGivenIndex(columns: MEPColumnOptions[], dataField: string, column: MEPColumnOptions) {
    const index = columns.findIndex((column) => column.dataField === dataField);
    if (index !== -1 && column) {
      columns.splice(index + 1, 0, column);
    }
  }

  private loadResults(pageToLoad: number): Promise<any> {
    return new Promise((resolve, reject) => {
      this.results$.pipe(first()).subscribe((result) => {
        // always propagate data when dealing with full dataset i.e client side paging
        this.paginationMode === 'client' ||
          // wait for latest page data to have been published before propagating, unless this is the first page, in which case propagate immediately
          result.pageNumber === pageToLoad || pageToLoad === 1

        if (!result.data?.length) {
          return resolve({
            data: [],
            totalCount: 0,
          });
        }

        this.setCustomProperties(result.data).then((data) => {
          return resolve({
            data: data,
            totalCount: result.totalCount,
          });
        });

      })
    });
  }

  setCustomProperties(topazData: any[]): Promise<any> {
    const ids = topazData.map((item) => item.id);

    this.trimbleContentExplorerFacade.loadCustomData(ids);

    this.trimbleContentExplorerFacade.customDataFailure$.pipe(take(1)).subscribe((_) => {
      return topazData;
    });

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerFacade.customData$.pipe(takeUntil(this.unsubscribe)).subscribe((customData) => {

        const contentListItemsMap = this.createMapOfCustomItems(customData);

        const data = topazData.map((item) => {
          const foundExtendedAttributesItem = contentListItemsMap.get(item.id);

          return {
            ...item,
            discountMultiplier: foundExtendedAttributesItem?.discountMultiplier ?? 1,
            netPrice: foundExtendedAttributesItem?.netPrice ?? item.unitPrice,
            customLabor: foundExtendedAttributesItem?.customLabor ?? item.laborHours
          };
        });

        return resolve(data);
      })
    })
  }

  private createMapOfCustomItems(items): Map<string, any> {
    const map = new Map<string, any>();
    items.forEach((item) => {
      map.set(item.topazId, item);
    });
    return map;
  }

  private convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
      const observer: Observer<any> = {
        next: (item: T) => resolve(item),
        error: (e) => reject(e),
        complete: () => { },
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), take(1)).subscribe(observer);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private refreshGrid() {
    this.resultsGrid?.dxGrid?.instance.refresh();
  }
}
