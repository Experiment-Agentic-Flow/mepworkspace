import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JobDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import mockData from './../../assets/json/mockdata.json';
import { TranslocoService } from '@ngneat/transloco';
import { DxDataGridComponent } from 'devextreme-angular';
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from "@hcworkspace/shared/user-interface/mep-grid";
import { PriceRequestListGridConfig } from "./configuration/price-request-list-grid.config";
import { PriceRequestListGridColumnDefinition } from "./configuration/price-request-list-grid-column-definition";
import { MEPToolbarItem } from "@hcworkspace/shared/user-interface/mep-toolbar";
import { TranslocoLocaleService } from "@ngneat/transloco-locale";

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
  providers: [PriceRequestListGridConfig, PriceRequestListGridColumnDefinition]
})
export class PriceRequestListGridComponent implements OnInit, AfterViewInit {

  readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';
  priceRequestListDataSource: DataSource;
  priceRequestList: JobDetails[] = mockData.jobAnalysisMockData;
  startDate: any;
  endDate: any;
  isBusy = true;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  countJobs: MEPToolbarItem = {
    text: 'Jobs',
    location: 'before',
    cssClass: 'countJobs',
  };
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('grid') dxGrid: DxDataGridComponent;

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private jobAnalysisFacade: JobAnalysisFacade,
    private gridConfig: PriceRequestListGridConfig,
    private priceRequestListGridColumnDefinition: PriceRequestListGridColumnDefinition,
  ) {}

  ngOnInit(): void {
    this.priceRequestListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.priceRequestList,
      }),
      requireTotalCount: true,
    });
    this.setupGridOptions();
    this.gridOptions.dataSource = this.priceRequestListDataSource;

    // todo: this is just for testing spinner, will remove setTimeout once we have real data on this page
    setTimeout(() => this.isBusy = false);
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
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.headerFilter = {
      visible: true,
      texts: { ok: `${this.translocoService.translate(`${this.translationBaseSelector}.apply`)}` },
    };
    this.gridOptions.noDataText = `${this.translocoService.translate(
      `${this.translationBaseSelector}.noData`
    )}`;

    this.gridOptions.onRowDblClick = this.onRowDoubleClick.bind(this);
    this.gridOptions.onContentReady = (e) => {
      this.countJobs.text = `${e.component.getDataSource().items().length} Jobs`;
    };

    this.gridOptions.summary = this.setupGridOptionsSummary();
  }

  private setupGridOptionsSummary() {
    return {
      totalItems: [
        {
          alignment: 'left' as any,
          cssClass: 'jobs-count',
          column: this.priceRequestListGridColumnDefinition.id.dataField,
          summaryType: 'count',
          displayFormat: '{0} Jobs',
        },
        {
          alignment: 'right' as any,
          cssClass: 'column-total-items items-field-count',
          column: this.priceRequestListGridColumnDefinition.items.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'decimal'),
        },
        {
          alignment: 'right' as any,
          cssClass: 'column-total-items mainItem-field-count',
          column: this.priceRequestListGridColumnDefinition.mainItem.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'decimal'),
        },
        {
          alignment: 'right' as any,
          cssClass: 'column-total-items altOnly-field-count',
          column: this.priceRequestListGridColumnDefinition.altOnly.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'decimal'),
        },
        {
          alignment: 'right' as any,
          cssClass: 'column-total-items noPrice-field-count',
          column: this.priceRequestListGridColumnDefinition.noPrice.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'decimal'),
        },
        {
          alignment: 'right' as any,
          cssClass: 'column-total-items noMatch-field-count',
          column: this.priceRequestListGridColumnDefinition.noMatch.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'decimal'),
        },
      ],
    };
  }

  ngAfterViewInit() {
    if (this.mepGrid?.dxGrid?.instance) {
      this.mepGrid.dxGrid.instance.clearFilter();
    }
  }

  getTranslation = (count: number) => {
    return count > 1 ? 'jobs' : 'job';
  };

  onRowDoubleClick = (e: CellClickEvent) => {
    this.jobAnalysisFacade.setSelectedPriceRequestId(e.data.id);
    const breadCrumbs = [
      {
        id:"jobAnalysisLink",
        name: this.translocoService?.translate(`${this.translationBaseSelector}.jobAnalysis`),
        path: '/jobAnalysis',
      },
      {
        id:"jobAnalysisId",
        name: e.data.id,
        path: '',
      },
    ]
    localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
    this.router.navigate(['/jobAnalysis/priceRequestDetails'], {
      state: {
        breadCrumbs: breadCrumbs,
      },
    });
  }

  onDateFilterPreparing(e) {
    if (e.parentType === "filterRow" && e.dataField === "requested") {
      if (e.placeholder === "Start") {
        e.editorOptions.onInitialized = (args) => {
          this.startDate = args.component;
        }

        const defaultHandler = e.editorOptions.onValueChanged;
        e.editorOptions.onValueChanged = (args) => {
          const min = args.component.option("value");
          this.endDate.option("min", min);

          defaultHandler(args);
        }
      } else if (e.placeholder === "End") {
        e.editorOptions.onInitialized = (args) => {
          this.endDate = args.component;
        }

        const defaultHandler = e.editorOptions.onValueChanged;
        e.editorOptions.onValueChanged = (args) => {
          const min = args.component.option("value");
          this.startDate.option("max", min);

          defaultHandler(args);
        }
      }
    }
  }

}
