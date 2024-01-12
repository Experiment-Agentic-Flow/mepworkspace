import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { Observable, Subject } from 'rxjs';
import { PriceFileProcessingListGridColumnDefinition } from './configuration/price-file-processing-list-grid-column-definition';
import { PriceFileProcessingListGridConfig } from './configuration/price-file-processing-list-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent, MEPGridOptions, defaultMEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ManageContractorsFacade } from "@hcworkspace/sxui/manage-contractors/data-access";
import { takeUntil } from "rxjs/operators";
import { MetricsResponseModel } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-price-file-processing-list-grid',
  templateUrl: './price-file-processing-list-grid.component.html',
  styleUrls: ['./price-file-processing-list-grid.component.scss'],
  providers: [PriceFileProcessingListGridConfig, PriceFileProcessingListGridColumnDefinition],
})
export class PriceFileProcessingListGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  isPriceFileUploadPopupVisible$: Observable<boolean>;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  private countPriceFile: MEPToolbarItem = {
    text: 'Price File',
    location: 'before',
    cssClass: 'countPriceFile',
  };
  private readonly unsubscribe$ = new Subject<void>();
  isBusy = false;

  constructor(
    private priceFileProcessingFacade: PriceFileProcessingFacade,
    private gridConfig: PriceFileProcessingListGridConfig,
    private translocoService: TranslocoService,
    private manageContractorsFacade: ManageContractorsFacade,
  ) {}

  ngOnInit() {
    this.isPriceFileUploadPopupVisible$ = this.priceFileProcessingFacade.isPriceFileUploadPopupVisible$;
    this.setupGridOptions();
    this.loadPriceFileProcessingList().then((metrics) => {
      this.gridOptions.dataSource = metrics;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  async loadPriceFileProcessingList(): Promise<MetricsResponseModel[]> {
    this.isBusy = true;
    let metrics: MetricsResponseModel[] = [];

    const response = await this.loadPriceFileProcessingListByPageNumber();
    metrics = [...response.metrics];

    for (let index = 2; index <= response.totalPages; index++) {
      this.isBusy = true;
      const nextPageResponse = await this.loadPriceFileProcessingListByPageNumber(index);
      metrics = metrics.concat(nextPageResponse.metrics);
    }

    return metrics;
  }

  async loadPriceFileProcessingListByPageNumber(
      pageNumber = 1,
      pageSize = 100
  ): Promise<{ metrics: MetricsResponseModel[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.manageContractorsFacade.getMetrics(pageNumber, pageSize);
      this.manageContractorsFacade.getMetricsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response && response.items) {
          resolve({ metrics: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.remoteOperations = false;
    this.gridOptions.allowColumnResizing = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.rowAlternationEnabled = false;
    this.gridOptions.showBorders = true;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.columnAutoWidth = true;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.columnRenderingMode = 'standard';
    this.gridOptions.scrolling.mode = 'standard';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.paging.enabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.headerFilter = {
      visible: true,
      texts: { ok: `${this.translocoService.translate('priceFileProcessing.priceFileProcessingListGrid.apply')}` },
    };
    this.gridOptions.noDataText = `${this.translocoService.translate(
      'priceFileProcessing.priceFileProcessingListGrid.noData'
    )}`;
    this.gridOptions.onContentReady = (e) => {
      this.countPriceFile.text = `${e.component.getDataSource().items().length} Price File`;
      this.gridOptions.toolbarOptions.items = [this.countPriceFile];
    };
  }

  ngAfterViewInit() {
    if (this.mepGrid?.dxGrid?.instance) {
      this.mepGrid.dxGrid.instance.clearFilter();
    }
  }
}
