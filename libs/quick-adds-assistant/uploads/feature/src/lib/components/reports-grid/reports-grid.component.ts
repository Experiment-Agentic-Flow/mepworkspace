import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import {
  getReloadResultUploadsGrid,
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
  downloadResultId: number;

  constructor(
    private uploadsService: UploadsService,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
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
    const accuracyReport = event.data.reports.find((report: { type: ReportTypes }) => report.type === ReportTypes.Accuracy);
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

  // onSelectionChanged(event: any): void {
  //   // Only allow selection of rows with status Completed on the current page
  //   const visibleRows = this.dataGrid.instance.getVisibleRows();
  //   const completedIds = visibleRows
  //     .filter(
  //       (row: any) =>
  //         row.data && row.data.status === this.uploadStatus.Completed && event.selectedRowKeys.includes(row.data.id)
  //     )
  //     .map((row: any) => row.data.id);
  //   const allCompletedIds = visibleRows
  //     .filter((row: any) => row.data && row.data.status === this.uploadStatus.Completed)
  //     .map((row: any) => row.data.id);
  //   // Deselect any non-completed rows on the current page
  //   const nonCompletedIds = visibleRows
  //     .filter(
  //       (row: any) =>
  //         row.data && row.data.status !== this.uploadStatus.Completed && event.selectedRowKeys.includes(row.data.id)
  //     )
  //     .map((row: any) => row.data.id);
  //   if (nonCompletedIds.length > 0) {
  //     this.dataGrid.instance.deselectRows(nonCompletedIds);
  //   }

  //   // Check header checkbox state
  //   const headerCheckbox = event.element.querySelector('.dx-datagrid-headers .dx-select-checkbox') as HTMLElement;
  //   const isHeaderChecked = headerCheckbox?.classList.contains('dx-checkbox-checked');
  //   console.log(isHeaderChecked, allCompletedIds, event.selectedRowKeys, nonCompletedIds);
  //   if (completedIds.length > 0 && !isHeaderChecked) {
  //     console.log(completedIds);
  //     // Reselect completedIds to ensure selection state only if some are selected
  //     this.dataGrid.instance.selectRows(completedIds, true);
  //   }

  //   // Set the select-all checkbox state based on completed selection
  //   setTimeout(() => {
  //     const checkboxWrapper = event.element.querySelector('.dx-datagrid-headers .dx-select-checkbox') as HTMLElement;
  //     if (checkboxWrapper) {
  //       checkboxWrapper.classList.remove('dx-checkbox-checked', 'dx-checkbox-indeterminate');
  //       if (completedIds.length === 0) {
  //       } else if (completedIds.length === allCompletedIds.length && allCompletedIds.length > 0 && !isHeaderChecked) {
  //         checkboxWrapper.classList.add('dx-checkbox-checked');
  //       } else if (!isHeaderChecked) {
  //         checkboxWrapper.classList.add('dx-checkbox-indeterminate');
  //       }
  //     }
  //   });
  // }

  // onCellPrepared(e: any) {
  //   if (e.rowType === 'data' && e.column.command === 'select') {
  //     if (e.data.status !== this.uploadStatus.Completed) {
  //       const cellElement = e.cellElement as HTMLElement;
  //       const checkbox = cellElement.querySelector('.dx-select-checkbox');
  //       cellElement.style.pointerEvents = 'none';
  //       if (checkbox) {
  //         checkbox.classList.add('dx-state-disabled');
  //       }
  //     }
  //   }
  // }

  // onContentReady(e: any) {
  //   const visibleRows = e.component.getVisibleRows();
  //   const hasCompleted = visibleRows.some((row) => row.data?.status === this.uploadStatus.Completed);

  //   const headerCheckbox = e.element.querySelector('.dx-datagrid-checkbox-size') as HTMLElement;

  //   if (headerCheckbox && !hasCompleted) {
  //     headerCheckbox.classList.add('dx-state-disabled');
  //     const input = headerCheckbox.querySelector('input') as HTMLInputElement;
  //     if (input) {
  //       input.disabled = true;
  //     }
  //   }
  // }
}
