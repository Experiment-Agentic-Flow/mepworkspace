import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import {
  getReloadResultUploadsGrid,
  getSelectionCleared,
  QuickAddsAssistantUploadsFacade,
  UploadsService,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { ReportTypes, UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { filter, firstValueFrom, map, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-reports-grid',
  templateUrl: './reports-grid.component.html',
  styleUrl: './reports-grid.component.scss',
  standalone: false,
})
export class ReportsGridComponent {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;
  private readonly unsubscribe$ = new Subject<void>();

  uploadStatus = UploadStatus;
  dataSource: CustomStore;
  totalResultCount: number;
  showConfirmationPopup = false;
  showDownloadOptionsPopup = false;
  cancelResultName: string;
  cancelResultId: number;

  constructor(
    private uploadsService: UploadsService,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
    this.subscribeToClearSelection();
    this.uploadsFacade.clearResultUploads();
    this.dataSource = new CustomStore({
      key: 'id',
      load: (loadOptions) => {
        const page = Math.floor(loadOptions.skip / loadOptions.take) + 1;
        const pageSize = loadOptions.take;

        this.uploadsFacade.loadResultUploads(pageSize, page);

        return firstValueFrom(
          this.uploadsFacade.resultUploads$.pipe(
            filter((state) => state.pageSize === pageSize && state.pageNumber === page),
            map((state) => {
              this.totalResultCount = state.totalItems;
              this.totalResultCountChange.emit(state.totalItems);
              setTimeout(() => {
                this.dataGrid.instance?.updateDimensions();
              });
              return {
                data: state.items,
                totalCount: state.totalItems,
              };
            })
          )
        );
      },
    });
  }

  download(event: RowClickEvent): void {
    const accuracyReport = event.data.reports.find(
      (report: { type: ReportTypes }) => report.type === ReportTypes.Accuracy
    );
    this.uploadsService.downloadFile(accuracyReport.downloadUrl);
  }

  cancel(event: RowClickEvent): void {
    this.showConfirmationPopup = true;
    this.cancelResultId = event.data.id;
    this.cancelResultName = event.data.fileName;
  }

  cancelFileProcessing(): void {
    this.uploadsFacade.cancelResultUpload(this.cancelResultId, this.cancelResultName);
    this.showConfirmationPopup = false;
  }

  private subscribeToReloadUploads(): void {
    this.store
      .select(getReloadResultUploadsGrid)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((reloadUploads) => {
        if (reloadUploads) {
          this.uploadsFacade.clearResultUploads();
          this.dataGrid.instance.pageIndex(0);
          this.dataGrid.instance.refresh();
          this.dataGrid.instance.deselectAll();
          this.uploadsFacade.resetReloadResultUploads();
        }
      });
  }

  private subscribeToClearSelection(): void {
    this.store
      .select(getSelectionCleared)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((cleared) => {
        if (cleared) {
          this.dataGrid.instance.pageIndex(0);
          this.dataGrid.instance.clearSelection();
        }
      });
  }

  onSelectionChanged(event: { selectedRowKeys: string[]; element: HTMLElement; currentSelectedRowKeys: string }): void {
    const MAX_SELECTION = 5;
    type Row = { data: { id: string; status: UploadStatus } };
    const visibleRows = this.dataGrid.instance.getVisibleRows() as Row[];
    // Only allow selection of rows with status Completed across all selectedRowKeys
    let completedIds = event.selectedRowKeys.filter((id: string) => {
      let row = visibleRows.find((row) => row.data && row.data.id === id);
      if (!row) {
        return true;
      }
      return row.data.status === this.uploadStatus.Completed;
    });

    // Disable checkboxes for completed rows that cannot be selected due to the 5-item limit
    setTimeout(() => {
      visibleRows.forEach((row) => {
        if (row.data && row.data.status === this.uploadStatus.Completed) {
          const rowIndex = this.dataGrid.instance.getRowIndexByKey(row.data.id);
          const rowElements = this.dataGrid.instance.getRowElement(rowIndex);
          const rowElement = Array.isArray(rowElements) ? rowElements[0] : rowElements;
          if (rowElement) {
            const htmlRowElement = rowElement as HTMLElement;
            const checkbox = htmlRowElement.querySelector('.dx-select-checkbox');
            if (completedIds.length >= MAX_SELECTION && !completedIds.includes(row.data.id)) {
              htmlRowElement.style.pointerEvents = 'none';
              if (checkbox) {
                checkbox.classList.add('dx-state-disabled');
              }
            } else {
              htmlRowElement.style.pointerEvents = '';
              if (checkbox) {
                checkbox.classList.remove('dx-state-disabled');
              }
            }
          }
        }
      });
    });

    this.uploadsFacade.selectResultUploads(completedIds);
  }

  // Note: DevExtreme DataGrid instance methods are not typed on DxDataGridComponent, so 'any' is used for e.component
  onContentReady(e: { component: any; element: HTMLElement }): void {
    const visibleRows = e.component.getVisibleRows() as Array<{ data: { id: string; status: UploadStatus } }>;
    // Always disable checkboxes for non-completed rows
    visibleRows.forEach((row) => {
      if (row.data && row.data.status !== this.uploadStatus.Completed) {
        const rowIndex = e.component.getRowIndexByKey(row.data.id);
        const rowElements = e.component.getRowElement(rowIndex);
        const rowElement = Array.isArray(rowElements) ? rowElements[0] : rowElements;
        if (rowElement) {
          const htmlRowElement = rowElement as HTMLElement;
          const checkbox = htmlRowElement.querySelector('.dx-select-checkbox');
          htmlRowElement.style.pointerEvents = 'none';
          if (checkbox) {
            checkbox.classList.add('dx-state-disabled');
          }
        }
      }
    });
  }
}
