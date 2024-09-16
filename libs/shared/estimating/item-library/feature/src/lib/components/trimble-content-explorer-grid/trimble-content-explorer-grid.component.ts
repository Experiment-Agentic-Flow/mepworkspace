import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import {
  ISearchResultsPanelComponent,
  PageChangeParams,
  ResultsComponentConfig,
  SharedContentUnifiedSearchUiModule,
} from '@hcworkspace/shared/content/unified-search/ui';
import { TrimbleContentExplorerFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
  TrimbleContentProps,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { cloneDeep } from 'lodash';
import isEqual from 'lodash/isEqual';
import { BehaviorSubject, Observable, filter, first, map, raceWith, take, withLatestFrom } from 'rxjs';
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
  @ViewChild('unableLoadDataTemplate') unableLoadDataTemplate: TemplateRef<any>;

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
  selectedItemsChanged: EventEmitter<Array<{ id: string }>> = new EventEmitter();
  gridOptions: MEPGridOptions;
  enableMultiSelect = false;
  selectedItems = [];
  extendedDataLoadedSuccessfully: boolean;
  private ids: string[];

  constructor(
    private translocoService: TranslocoService,
    private trimbleContentExplorerGridColumnDefinition: TrimbleContentExplorerGridColumnDefinition,
    private applicationSettingsApi: ApplicationSettingsApi,
    private trimbleContentExplorerFacade: TrimbleContentExplorerFacade,
    private regionService: RegionService,
    private trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService,
    private viewContainerRef: ViewContainerRef
  ) {
    this.trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.extendedDataLoadedSuccessfully = value;
    });
  }

  ngOnInit(): void {
    this.gridOptions = cloneDeep(this.config.gridOptions);
    this.gridOptions.extensionMethods = createExtensionMethods();
    this.gridOptions.currencySymbol = this.regionService.getCurrencySymbolBasedOnRegion(
      this.applicationSettingsApi.region()
    );

    this.gridOptions.columns = this.addTrimbleContentExplorerGridColumns(this.gridOptions.columns);
    this.gridOptions.columns = this.setTranslationForLaborColumn(this.gridOptions.columns, this.LABOR_HOURS_COLUMN);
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

          const data = this.loadResults(pageToLoad).then((result) => {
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
        update: (key, values: Partial<TrimbleContentProps>) => {
          //Check the value for update and stop the update if it is 'null' or 'undefined'
          //This happens when the value is cleared with the 'clear button' in the grid cell
          const updatePropertyValue = Object.values(values)[0];
          if (updatePropertyValue == null) {
            return;
          }

          const foundItem = this.gridDataSource.items().find((item) => item.id === key);

          const hasSameValuesAsTopaz = this.hasSameValuesAsTopaz(foundItem, values);
          const resultExtendedData = this.getUpdatedExtendedDataItem(foundItem, values);

          if (!foundItem.extendedDataId) {
            this.trimbleContentExplorerFacade.createExtendedDataItem({
              sourceIdentifier: key,
              description: foundItem.itemDescription,
              itemProps: resultExtendedData.updatedValues,
            });
          } else if (hasSameValuesAsTopaz) {
            this.trimbleContentExplorerFacade.deleteExtendedDataItem(foundItem.extendedDataId);
          } else {
            this.trimbleContentExplorerFacade.updateExtendedDataItem(
              foundItem.extendedDataId,
              resultExtendedData.updatedValues,
              resultExtendedData.deletedValues
            );
          }

          const success$ = this.trimbleContentExplorerFacade.createExtendedDataItemSuccess$.pipe(
            raceWith(
              this.trimbleContentExplorerFacade.deleteExtendedDataItemSuccess$,
              this.trimbleContentExplorerFacade.updateExtendedDataItemSuccess$
            )
          );
          const failure$ = this.trimbleContentExplorerFacade.createExtendedDataItemFailure$.pipe(
            raceWith(
              this.trimbleContentExplorerFacade.deleteExtendedDataItemFailure$,
              this.trimbleContentExplorerFacade.updateExtendedDataItemFailure$
            )
          );
          return this.convertToPromise(success$, failure$);
        },
        errorHandler: () => {
          this.isPageLoading = false;
        },
      })
    );
    this.gridOptions.errorRowEnabled = false;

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
    this.gridOptions.dataSource = this.gridDataSource;
    this.gridOptions.loadPanel = { enabled: false };
    this.gridOptions.remoteOperations = this.paginationMode === 'server' ? { paging: true } : false;
    this.gridOptions.paging.pageSize = this.pageSize;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.pager = { visible: 'auto', showInfo: false, showNavigationButtons: false };
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = this.paginationMode === 'client' ? 'single' : 'none';
    this.gridOptions.onContentReady = (e) => this.gridContentReady(e);
  }

  setSearchResults(results: DiscoveryItem[]) {
    this.setPagedSearchResults(results, 1, results.length);
  }

  setPagedSearchResults(results: DiscoveryItem[], pageNumber: number, totalCount: number) {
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
      this.trimbleContentExplorerFacade.resetLoadedExtendedDataSuccessfully();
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

  private displayUnableLoadDataWarning() {
    const component = this.resultsGrid.dxGrid.instance;
    const noDataSpan = $(component.element()).find('.dx-datagrid-nodata').empty();

    const view = this.viewContainerRef.createEmbeddedView(this.unableLoadDataTemplate);

    //Append the template content to the specified element
    view.rootNodes.forEach((node) => {
      noDataSpan[0].appendChild(node);
    });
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

  private setTranslationForLaborColumn(columns: MEPColumnOptions[], dataField: string): MEPColumnOptions[] {
    const index = columns.findIndex((column) => column.dataField === dataField);
    if (index !== -1) {
      columns[index].caption = this.translocoService.translateObject(
        'itemLibrary.trimbleContentExplorer.gridColumns.laborHours'
      );
    }
    return columns;
  }

  private loadResults(pageToLoad: number): Promise<{ data: ExtendedDiscoveryItem[]; totalCount: number }> {
    return new Promise((resolve, reject) => {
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
          first()
        )
        .subscribe((result) => {
          if (!result.data?.length) {
            return resolve({
              data: [],
              totalCount: 0,
            });
          }

          this.setCustomProperties(result.data)
            .then((data) => {
              return resolve({
                data,
                totalCount: result.totalCount,
              });
            })
            .catch(() => {
              reject();
            });
        });
    });
  }

  private setCustomProperties(topazData: DiscoveryItem[]): Promise<ExtendedDiscoveryItem[]> {
    const currentIds = topazData.map((item) => item.id);
    if (!isEqual(this.ids, currentIds) || !this.extendedDataLoadedSuccessfully) {
      this.ids = topazData.map((item) => item.id);
      this.trimbleContentExplorerFacade.getExtendedData(currentIds);
    }

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerFacade.extendedData$
        .pipe(
          withLatestFrom(this.trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$),
          filter(([extendedData, _]) => extendedData !== undefined),
          take(1),
          map(([extendedData, extendedDataLoadedSuccessfully]) => {
            if (!extendedDataLoadedSuccessfully) {
              this.displayUnableLoadDataWarning();
              throw new Error('Unable to load extended data');
            }
            return this.createMapOfCustomItems(extendedData);
          })
        )
        .subscribe({
          next: (contentListItemsMap) => {
            const data: ExtendedDiscoveryItem[] = topazData.map((item) => {
              const foundExtendedAttributesItem = contentListItemsMap.get(item.id);
              return this.trimbleContentExplorerHelperService.calculateCustomProperties(
                item,
                foundExtendedAttributesItem
              );
            });
            resolve(data);
          },
          error: () => reject(),
        });
    });
  }

  private createMapOfCustomItems(items: TrimbleContentListItem[]): Map<string, TrimbleContentListItem> {
    const map = new Map<string, TrimbleContentListItem>();
    items.forEach((item) => {
      map.set(item.sourceIdentifier, item);
    });
    return map;
  }

  private hasSameValuesAsTopaz(foundItem: ExtendedDiscoveryItem, values: Partial<TrimbleContentProps>): boolean {
    let hasNetPrice = values.netPrice != null ? true : false;
    let hasDiscountMultiplier = values.discountMultiplier != null ? true : false;
    let hasCustomLabor = values.customLabor != null ? true : false;
    let item;

    if (hasNetPrice) {
      item = {
        ...foundItem,
        netPrice: values.netPrice,
        discountMultiplier: values.netPrice / foundItem.unitPrice,
      };
    }

    if (hasDiscountMultiplier) {
      item = {
        ...foundItem,
        discountMultiplier: values.discountMultiplier,
        netPrice: values.discountMultiplier * foundItem.unitPrice,
      };
    }

    if (hasCustomLabor) {
      item = { ...foundItem, ...values };
    }

    const priceIsEqual = this.areNumbersEqual(item.netPrice, item.unitPrice);
    const laborIsEqual = this.areNumbersEqual(item.customLabor, item.laborHours);
    return priceIsEqual && item.discountMultiplier === 1 && laborIsEqual;
  }

  private areNumbersEqual(num1, num2): boolean {
    if (num1 === null || num1 === undefined) {
      return num2 === null || num2 === undefined;
    }
    if (num2 === null || num2 === undefined) {
      return num1 === null || num1 === undefined;
    }
    return Number(num1) === Number(num2);
  }

  private getUpdatedExtendedDataItem(foundItem: ExtendedDiscoveryItem, values: Partial<TrimbleContentProps>) {
    const item = { ...foundItem, ...values };

    const hasNetPrice = values.netPrice != null;
    const hasDiscountMultiplier = values.discountMultiplier != null;
    const hasCustomLabor = values.customLabor != null;
    let deletedValues: Partial<TrimbleContentProps> = {};

    if (hasNetPrice) {
      if (item.discountMultiplierManuallyChanged) {
        deletedValues = { discountMultiplier: item.discountMultiplier };
      }

      const netPriceIsEqual = this.areNumbersEqual(item.netPrice, item.unitPrice);
      if (netPriceIsEqual) {
        values = null;
        deletedValues = { ...deletedValues, netPrice: item.netPrice };
      }
    }

    if (hasDiscountMultiplier) {
      if (item.netPriceManuallyChanged) {
        deletedValues = { netPrice: item.netPrice };
      }

      const discountIsEqual = item.discountMultiplier === 1;
      if (discountIsEqual) {
        values = null;
        deletedValues = { ...deletedValues, discountMultiplier: item.discountMultiplier };
      }
    }

    if (hasCustomLabor) {
      const laborIsEqual = this.areNumbersEqual(item.customLabor, item.laborHours);
      if (laborIsEqual) {
        values = null;
        deletedValues = { ...deletedValues, customLabor: item.customLabor };
      }
    }

    return {
      deletedValues: deletedValues,
      updatedValues: values,
    };
  }

  private convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
      const observer = {
        next: (item: T) => resolve(item),
        error: (e) => reject(e),
        complete: () => {},
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), first()).subscribe(observer);
    });
  }
}
