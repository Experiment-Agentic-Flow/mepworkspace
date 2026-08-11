import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  Signal,
  signal,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  WritableSignal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import {
  createSelectionOptions,
  MEPGridComponent,
  MEPGridHelperService,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { cloneDeep } from 'lodash';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { ResultsComponentConfig } from '../../models/results-component-config';
import { ISearchResultsPanelComponent, PageChangeParams } from '../../models/results-panel-component';
import { SingleMultipleOrNone } from 'devextreme-angular/common';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ResultsGridComponent implements ISearchResultsPanelComponent, OnInit, OnDestroy {
  @ViewChild('mepGrid') resultsGrid: MEPGridComponent;
  @ViewChild('unableLoadDataTemplate') unableLoadDataTemplate: TemplateRef<any>;

  @Input() config: ResultsComponentConfig;
  @Input() paginationMode: 'client' | 'server';
  @Input() pageSize: number;
  @Input() enableColumnFilter: boolean;
  @Input() showBeginYourSearchImage = true;
  @Input() showNothingToSearchForImage = false;
  @Input() showSelectedItemHasNoResultsImage = false;
  @Input() enableMultiSelect = false;
  @Input() showDataLoadError = false;

  private _selectedItems: Array<{ id: string }>;
  filterKey: string = '';
  get selectedItems(): Array<{ id: string }> {
    return this._selectedItems;
  }
  @Input() set selectedItems(items: Array<{ id: string }>) {
    this._selectedItems = items;
    this.selectRows();
  }

  @Input() set sortingMode(value: SingleMultipleOrNone) {
    this.gridOptions.sorting = { ...this.gridOptions.sorting, mode: value };
    this.resultsGrid?.dxGrid?.instance?.clearSorting();
  }

  @Output() pageChanged: EventEmitter<PageChangeParams> = new EventEmitter();
  @Output() selectedItemsChanged: EventEmitter<Array<{ id: string }>> = new EventEmitter();
  @Output() componentBusyChange: EventEmitter<boolean> = new EventEmitter();
  @Output() rowDblClicked: EventEmitter<void> = new EventEmitter();
  @Output() resultFiltersApplied = new EventEmitter<Array<ResultFilterCategory>>();
  @Output() detailsExpanded = new EventEmitter<string>();

  private readonly unsubscribe$ = new Subject<void>();
  private filterCategoriesSubject = new BehaviorSubject<Array<ResultFilterCategory>>([]);
  enableCustomFilterPanel = false;
  private results$ = new BehaviorSubject({ data: [], pageNumber: 0, totalCount: 0 });
  private gridDataSource: DataSource;
  private isPageLoading = false;
  gridOptions: MEPGridOptions;
  detailsGridOptions: MEPGridOptions;
  private unableLoadDataSubject = new BehaviorSubject<boolean>(false);
  private unableLoadData$ = this.unableLoadDataSubject.asObservable();
  private contentReadySubject = new BehaviorSubject<boolean>(false);
  private contentReady$ = this.contentReadySubject.asObservable();
  private readonly noDataText: '';
  showFilterPanel = false;
  filterPanelPosition: any = null;
  _filterCategories: Array<ResultFilterCategory> = [];
  @Input() set filterCategories(value: Array<ResultFilterCategory>) {
    this.filterCategoriesSubject.next(value);
    this._filterCategories = value;
  }

  @Input() selectedFilterCategories: Array<ResultFilterCategory> = [];
  @Input() resultFilterCategoriesLoading: boolean = true;

  currentFilterCategory: ResultFilterCategory = null;
  rowDetailsCache = new Map<string, WritableSignal<any[]>>();
  hasResultChanged: Signal<any>;
  detailsSpinnerVisible: boolean = false;

  constructor(
    private translocoService: TranslocoService,
    private viewContainerRef: ViewContainerRef,
    private mepGridHelperService: MEPGridHelperService,
    private renderer: Renderer2
  ) {
    this.contentReady$
      .pipe(
        takeUntilDestroyed(),
        withLatestFrom(this.unableLoadData$),
        filter(([contentReady, unableLoadData]) => contentReady && unableLoadData)
      )
      .subscribe(() => {
        this.mepGridHelperService.replaceNoDataElement(
          this.resultsGrid.dxGrid.instance,
          this.viewContainerRef,
          this.unableLoadDataTemplate
        );
      });

    this.noDataText = this.translocoService.translateObject(
      'contentSearch.defaultComponents.searchResults.noResultsText'
    );
  }

  ngOnInit(): void {
    this.gridOptions = cloneDeep(this.config.gridOptions);
    this.detailsGridOptions = cloneDeep(this.config.detailsOptions);

    this.gridDataSource = new DataSource(
      new CustomStore({
        key: 'id',
        onLoading: () => {
          this.unableLoadDataSubject.next(false);
          this.contentReadySubject.next(false);
          this.isPageLoading = true;
        },
        load: (options) => {
          const currentPage = this.results$.value.pageNumber;
          const pageToLoad = options.skip > 0 ? options.skip / options.take + 1 : 1;

          // emit page change when the page to load differs from the currently loaded page and we have a loaded datasource i.e not initializing
          if (currentPage !== pageToLoad && this.gridDataSource.isLoaded()) {
            this.pageChanged.emit({ pageNumber: pageToLoad, pageSize: options.take });
          }

          const data = new Promise((resolve, reject) => {
            this.results$
              .pipe(
                filter(
                  (result) =>
                    // always propagate data when dealing with full dataset i.e client side paging
                    this.paginationMode === 'client' ||
                    // wait for latest page data to have been published before propagating, unless this is the first page, in which case propagate immediately
                    result.pageNumber === pageToLoad ||
                    pageToLoad === 1
                ),
                take(1),
                map((result) => {
                  if (this.showDataLoadError) {
                    throw new Error('Unable to load data');
                  }
                  return result;
                })
              )
              .subscribe({
                next: (result) => {
                  resolve(result);
                },
                error: () => reject(),
              });
          })
            .then((result: any) => {
              return {
                data: [...result.data],
                totalCount: result.totalCount,
              };
            })
            .catch((error) => {
              this.unableLoadDataSubject.next(true);
              return {
                data: [],
                totalCount: 0,
              };
            });
          return data;
        },
        onLoaded: () => {
          this.isPageLoading = false;
        },
      })
    );
    this.gridOptions.errorRowEnabled = false;

    this.gridOptions.noDataText = '';
    this.gridOptions.showContextMenu = true;

    this.gridOptions.showColumnLines = false;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.headerFilter = {
      allowSearch: true,
      visible: this.enableColumnFilter,
    };

    this.gridOptions.masterDetail = {
      enabled: true,
      template: 'expandedRowTemplate',
    };

    if (!this.gridOptions.stateStoring.customSave) this.gridOptions.stateStoring = { enabled: false };
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.dataSource = this.gridDataSource;
    this.gridOptions.loadPanel = { enabled: false };
    this.gridOptions.remoteOperations = this.paginationMode === 'server' ? { paging: true } : false;
    this.gridOptions.paging.pageSize = this.pageSize;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.pager = { visible: 'auto', showInfo: false, showNavigationButtons: false };
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.onContentReady = (e) => this.gridContentReady(e);
    this.gridOptions.onRowDblClick = (e) => this.onRowDblClicked(e);
    this.gridOptions.onSelectionChanged = (e) => this.selectedRowChanged(e);
    this.gridOptions.onOptionChanged = (e) => this.onOptionChanged(e);
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onRowPrepared = (e) => this.onRowPrepared(e);
    this.gridOptions.onRowExpanded = (e) => this.onRowExpanded(e);

    if (this.enableMultiSelect) {
      this.gridOptions.selection = createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always',
        selectAllMode: 'page',
      });
    }
  }

  onResultFiltersApplied(filterCategories: Array<ResultFilterCategory>) {
    this.resultFiltersApplied.emit(filterCategories);
  }

  addFilterIndicatorElement(filterIconParent, customFilterKey) {
    // Create a new element
    const indicatorElement = this.renderer.createElement('div');
    indicatorElement.classList.add('filter-indicator');

    indicatorElement.addEventListener('click', (event) => this.onFilterIconClicked(event, customFilterKey));

    // Append the new element to the parent element
    this.renderer.appendChild(filterIconParent, indicatorElement);
  }

  onCellPrepared(e) {
    if (e.rowType === 'header' && !!e.column.customFilterKey) {
      //Only use the custom filter component if the column has a custom filter key
      this.enableCustomFilterPanel = true;
      setTimeout(() => {
        let ele = e.cellElement.querySelector('.dx-header-filter');

        let old = ele;
        let newEl = old?.cloneNode(true);
        old?.parentNode.replaceChild(newEl, old);

        this.filterCategoriesSubject.pipe(takeUntil(this.unsubscribe$)).subscribe((filterCategories) => {
          const filterCategory = filterCategories.find(
            (filterCategory) => filterCategory.filterKey === e.column.customFilterKey
          );
          if (newEl?.parentNode) {
            // Remove the old filter indicator element if it exists
            const oldIndicator = newEl.parentNode.querySelector('.filter-indicator');
            if (oldIndicator) {
              oldIndicator.remove();
            }

            //check if the filter category is selected and add the filter indicator element accordingly
            if (filterCategory && filterCategory.filterItems.some((item) => item.isSelected)) {
              // Add the filter indicator element to the parent element
              this.addFilterIndicatorElement(newEl.parentNode, e.column.customFilterKey);
            }
          }
        });

        newEl?.addEventListener('click', (event) => this.onFilterIconClicked(event, e.column.customFilterKey));
      });
    }
  }

  onFilterIconClicked(e, customFilterKey) {
    e.stopPropagation();

    this.currentFilterCategory = this._filterCategories?.find(
      (filterCategory) => filterCategory.filterKey === customFilterKey
    );

    setTimeout(() => {
      this.showFilterPanel = !this.showFilterPanel;
      this.filterPanelPosition = {
        of: e.target,
        offset: { x: -110, y: 148 },
        collision: 'fit',
      };
      this.filterKey = customFilterKey;
    });
  }

  clearSearchResults() {
    if (this.gridDataSource) {
      this.resultsGrid.dxGrid.instance.option('noDataText', '');
      this.resultsGrid?.dxGrid?.instance?.clearFilter();
      this.gridDataSource.pageIndex(0);
      this.results$.next({ data: [], pageNumber: 0, totalCount: 0 });
      this.gridDataSource.reload();
    }
  }

  onRowDblClicked(e) {
    if (e.rowType === 'detail') {
      // no action on detail row
      return;
    }
    this.rowDblClicked.emit();
  }

  setSearchResults(results: any[]) {
    this.setPagedSearchResults(results, 1, results.length);
  }

  async setPagedSearchResults(results: any[], pageNumber: number, totalCount: number) {
    if (results.length > 0) {
      this.emitComponentBusy(true);
    } else {
      this.resultsGrid.dxGrid.instance.option('noDataText', this.noDataText);
    }

    // Need to clear the current page index when receiving data for first page and we are not currently on the first page
    // e.g. a new search was performed
    if (pageNumber === 1) {
      if (this.gridDataSource.pageIndex() >= 1) {
        this.gridDataSource.pageIndex(0);
      }
      this.resultsGrid?.dxGrid?.instance?.clearFilter();
    }

    // Publish the latest page data, the datasource load function is awaiting it.
    this.results$.next({ data: [...results], pageNumber, totalCount });

    // When data is received due to actions from outside of the component i.e. not from having changed page,
    // we need to notify the grid to load the data into the store.
    if (!this.isPageLoading) {
      await this.gridDataSource.reload();
    }
  }

  setDetails(allRowDetails: { id: string; items: any[] }[]) {
    // Everytime we expand a row we receive details data for ALL rows.
    // We only need to update the relevant signals in the cache e.g. the row that was just expanded
    allRowDetails.forEach((rowDetails) => {
      var cachedDetailItems = this.rowDetailsCache.get(rowDetails.id)!;
      // Update the signal for the relevant row only
      if (cachedDetailItems() !== rowDetails.items) {
        cachedDetailItems.set(rowDetails.items);
      }
    });
    this.detailsSpinnerVisible = false;
  }

  /**
   * Returns a static signal containing detail items for the given Id
   * This signal will be updated when setDetails() is called with new data for the given ID
   * The benefits of this are:
   *  1. Each grid is only notified of changes to its own data
   *  2. Avoid unnecessary re-renders of all detail grids when one changes e.g. is expanded
   *  3. We can re-populate with quick lookup when details grid must re-render e.g. switching results pages / sets
   */
  getDetailsForItem(itemId: any) {
    if (!this.rowDetailsCache.has(itemId)) {
      this.rowDetailsCache.set(itemId, signal<any[]>([]));
      this.detailsSpinnerVisible = true;
    }
    var details = this.rowDetailsCache.get(itemId)!;
    return details!;
  }

  private onRowExpanded(e: any) {
    this.detailsExpanded.emit(e.key);
  }

  selectedRowChanged(e: { selectedRowsData: any[] }) {
    this._selectedItems = e.selectedRowsData;
    this.selectedItemsChanged.emit(e.selectedRowsData);
  }

  // Clear the current selected item if multi select is disabled and the current page was changed
  onOptionChanged(e: any) {
    if (!this.enableMultiSelect && e.fullName === 'paging.pageIndex') {
      this.resultsGrid.dxGrid.instance.clearSelection();
    }
  }

  gridContentReady(_) {
    this.contentReadySubject.next(true);
    this.emitComponentBusy(false);
  }

  private selectRows() {
    if (this.resultsGrid) {
      if (this.selectedItems?.length > 0) {
        /*Server side pagination getting records for particular page only.
        For multiselect preserving previous page selection and if user select row on current page.
        Its triggering this method so its also try to select previous selected items as well.
        But previous selected items wont available on current page items.
        selectRows method can't find those previous selected items.
        Because of that custom store load function is triggering.
        Functionality inside load function redirecting page to 0th index.
        To solve issue restricting select rows for multi select only.
        NOTE: Not selecting any items outside of this component so selecting rows not needed here.*/
        if (!this.enableMultiSelect) {
          const selectedItemKeys = this.selectedItems.map((selectedItem) => selectedItem.id);
          this.resultsGrid.dxGrid.instance.selectRows(selectedItemKeys, false);
        }
      } else {
        this.resultsGrid.dxGrid.instance.clearSelection();
      }
    }
  }

  private emitComponentBusy(isBusy: boolean) {
    if (!this.showBeginYourSearchImage) {
      this.componentBusyChange.emit(isBusy);
    }
  }

  private onRowPrepared(e) {
    //To remove the expand/collapse icon for rows that are not expandable
    if (e.rowType === 'data' && !this.isExpandableRow(e.data)) {
      e.rowElement.querySelector('.dx-command-expand')?.firstChild?.classList.remove('dx-datagrid-group-closed');
      e.rowElement.querySelector('.dx-command-expand')?.classList?.remove('dx-datagrid-expand');
    }
  }

  private isExpandableRow(data: any) {
    return data.hasDetails === true;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
