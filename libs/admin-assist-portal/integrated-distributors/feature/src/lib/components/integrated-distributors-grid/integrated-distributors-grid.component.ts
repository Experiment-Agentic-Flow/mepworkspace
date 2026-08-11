import { Component, EventEmitter, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { IntegratedDistributorsGridConfig } from './configuration/integrated-distributors-grid-config';
import { IntegratedDistributorsGridColumnDefinition } from './configuration/integrated-distributors-grid-column-definition';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ColumnChooserConfigModel, SectionModel } from '@hcworkspace/admin-assist-portal/shared/model';
import { Subject, takeUntil } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { IntegratedDistributorsTranslocoLoadService } from '../../services/integrated-distributors-transloco-load.service';
import { IntegratedDistributor } from '@hcworkspace/admin-assist-portal/app';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@jsverse/transloco';
import saveAs from 'file-saver';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { formatDate } from '@angular/common';
type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

@Component({
  selector: 'mep-integrated-distributors-grid',
  templateUrl: './integrated-distributors-grid.component.html',
  styleUrls: ['./integrated-distributors-grid.component.scss'],
  providers: [IntegratedDistributorsGridConfig, IntegratedDistributorsGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class IntegratedDistributorsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  openColumnChooserEvent: EventEmitter<{ columnChooserConfig: ColumnChooserConfigModel }> = new EventEmitter();

  private readonly translationBaseSelector = 'integratedDistributors.grid';
  private unsubscribe$ = new Subject<void>();

  allIntegratedDistributors: IntegratedDistributor[] = [];
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  totalPages: number = 0;
  totalItems: number = 0;
  currentPage: number = 1;
  currentPageSize: number = 25;
  fileSaver: fileSaverType = { saveAs };
  excelExporter: excelExporterType = { exportDataGrid };

  get paginatedDataSource(): IntegratedDistributor[] {
    const startIndex = (this.currentPage - 1) * this.currentPageSize;
    return this.allIntegratedDistributors.slice(startIndex, startIndex + this.currentPageSize);
  }

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private gridConfig: IntegratedDistributorsGridConfig,
    private integratedDistributorsTranslocoLoadService: IntegratedDistributorsTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.integratedDistributorsTranslocoLoadService.isTranslationLoaded$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.setupGridOptions();
        this.setupDataSource();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
  }

  setupDataSource() {
    this.stateService.integratedDistributorsResults$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data: IntegratedDistributor[]) => {
        this.allIntegratedDistributors = data;
        this.totalItems = data.length;
        this.currentPage = 1;
        this.totalPages = Math.ceil(this.totalItems / this.currentPageSize);
        this.updateGridDataSource();
      });
  }

  updateGridDataSource() {
    this.gridOptions.dataSource = this.paginatedDataSource;
  }

  onPaginationChangeEvent(event: { currentPage: number; currentPageSize: number }) {
    this.currentPage = event.currentPage;
    if (this.currentPageSize !== event.currentPageSize) {
      this.currentPageSize = event.currentPageSize;
      this.currentPage = 1;
    }
    this.totalPages = Math.ceil(this.totalItems / this.currentPageSize);
    this.updateGridDataSource();
  }

  openColumnChooser() {
    let storeKey = this.gridOptions.stateStoring.storageKey;
    const stateStore = JSON.parse(localStorage.getItem(storeKey));

    if (stateStore) {
      const columns = this.mepGrid.gridOptions.columns
        .map((gridColumn: dxDataGridColumn) => {
          const stateColumn = stateStore.columns?.find(
            (stateColumn: dxDataGridColumn) => stateColumn.name === gridColumn.name && !stateColumn.fixed
          );

          return {
            ...gridColumn,
            visible: stateColumn?.visible,
            visibleIndex: stateColumn?.visibleIndex,
          };
        })
        .filter((column) => !!column) as dxDataGridColumn[];

      const sectionTitle = this.translocoService.translate(`${this.translationBaseSelector}.columnChooserSectionTitle`);
      const sections = [{ id: '1', title: sectionTitle }] as SectionModel[];

      const columnChooserConfig = {
        mepGrid: this.mepGrid,
        sections: sections,
        columns: columns,
      } as ColumnChooserConfigModel;

      this.openColumnChooserEvent.emit({ columnChooserConfig: columnChooserConfig });
    }
  }

  exportToExcel() {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();

    const visibleColumns = this.mepGrid.dxGrid.instance.getVisibleColumns();
    worksheet.addRow(visibleColumns.map((col) => col.caption));

    this.allIntegratedDistributors.forEach((dataItem) => {
      const rowValues = visibleColumns.map((col) => {
        const fakeGridCell = {
          value: dataItem[col.dataField],
          data: dataItem,
          column: col,
        };

        return this.gridConfig.getCustomCellDisplayValue(fakeGridCell);
      });

      const addedRow = worksheet.addRow(rowValues);

      visibleColumns.forEach((col, index) => {
        const excelCell = addedRow.getCell(index + 1);
        const cellValue = dataItem[col.dataField];

        if (col.cellTemplate === 'urlCellTemplate' && cellValue) {
          excelCell.value = {
            text: cellValue,
            hyperlink: cellValue,
            tooltip: cellValue,
          };
        }
      });
    });

    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    worksheet.columns.forEach((column, i) => {
      const headerText = visibleColumns[i].caption || '';
      column.width = headerText.length;
    });

    this.saveFile(workbook);
  }

  saveFile(workbook: any) {
    const title = this.translocoService.translate(`${this.translationBaseSelector}.excelFileTitle`);
    const dateStr = formatDate(new Date(), 'MM-dd-yyyy-HH-mm', 'en');
    const fileName = `${title} ${dateStr}.xlsx`;

    workbook.xlsx.writeBuffer().then((buffer) => {
      this.fileSaver.saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);
    });
  }
}
