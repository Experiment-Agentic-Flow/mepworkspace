import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import mockData from './../../assets/json/mockdata.json';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PriceFileProcessing, PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { Observable } from 'rxjs';
import { PriceFileProcessingListGridColumnDefinition } from './configuration/price-file-processing-list-grid-column-definition';
import { PriceFileProcessingListGridConfig } from './configuration/price-file-processing-list-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent, MEPGridOptions, defaultMEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { PriceFileProcessingTranslocoLoadService } from '../../price-file-processing-transloco-load.service';

@Component({
  selector: 'mep-price-file-processing-list-grid',
  templateUrl: './price-file-processing-list-grid.component.html',
  styleUrls: ['./price-file-processing-list-grid.component.scss'],
  providers: [PriceFileProcessingListGridConfig, PriceFileProcessingListGridColumnDefinition],
})
export class PriceFileProcessingListGridComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  priceFileProcessingListDataSource: DataSource;
  priceFileProcessingList:PriceFileProcessing[] = mockData.priceFileProcessingMockData;
  isPriceFileUploadPopupVisible$: Observable<boolean>;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  private countPriceFile: MEPToolbarItem = {
    text: 'Price File',
    location: 'before',
    cssClass: 'countPriceFile',
  };

  constructor(
    private priceFileProcessingFacade: PriceFileProcessingFacade,
    private gridConfig: PriceFileProcessingListGridConfig,
    private translocoService: TranslocoService,
    private priceFileProcessingTranslocoLoadService: PriceFileProcessingTranslocoLoadService
  ) {}

  ngOnInit() {
    this.priceFileProcessingTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.isPriceFileUploadPopupVisible$ = this.priceFileProcessingFacade.isPriceFileUploadPopupVisible$;
      this.priceFileProcessingListDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.priceFileProcessingList,
        }),
      });

      this.setupGridOptions();
      this.gridOptions.dataSource = this.priceFileProcessingListDataSource;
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

  onUploadClick() {
    const priceFileUploadPopupRequest: PriceFileUploadPopupRequest = {
      flag: true
    };
    this.priceFileProcessingFacade.openPriceFileUploadPopUp(priceFileUploadPopupRequest);
  }
}
