import { Component, DestroyRef, EventEmitter, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import {
  getReloadFileUploadsGrid,
  QuickAddsAssistantUploadsFacade,
  UploadsService,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { filter, firstValueFrom, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-uploads-grid',
  templateUrl: './uploads-grid.component.html',
  styleUrl: './uploads-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UploadsGridComponent implements OnInit {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;

  uploadStatus = UploadStatus;
  dataSource: CustomStore;
  totalResultCount: number;
  showConfirmationPopup = false;
  selectedUploadName: string;
  selectedUploadId: number;

  constructor(
    private uploadsService: UploadsService,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private store: Store,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
    this.uploadsFacade.clearFileUploads();
    this.dataSource = new CustomStore({
      key: 'id',
      load: (loadOptions) => {
        const page = Math.floor(loadOptions.skip / loadOptions.take) + 1;
        const pageSize = loadOptions.take;

        this.uploadsFacade.loadFileUploads(pageSize, page);

        return firstValueFrom(
          this.uploadsFacade.fileUploads$.pipe(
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
    this.uploadsService.downloadFile(event.data.downloadUrl);
  }

  cancel(event: RowClickEvent): void {
    this.showConfirmationPopup = true;
    this.selectedUploadId = event.data.id;
    this.selectedUploadName = event.data.fileName;
  }

  pause(event: RowClickEvent): void {
    this.uploadsFacade.pauseFileUpload(event.data.id, event.data.fileName);
  }

  resume(event: RowClickEvent): void {
    this.uploadsFacade.resumeFileUpload(event.data.id);
  }

  closeConfirmationPopup(): void {
    this.showConfirmationPopup = false;
  }

  cancelFileProcessing(): void {
    this.uploadsFacade.cancelFileUpload(this.selectedUploadId, this.selectedUploadName);
    this.showConfirmationPopup = false;
  }

  private subscribeToReloadUploads(): void {
    this.store
      .select(getReloadFileUploadsGrid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reloadUploads) => {
        if (reloadUploads) {
          this.uploadsFacade.clearFileUploads();
          this.dataGrid.instance.pageIndex(0);
          this.dataGrid.instance.refresh();
          this.uploadsFacade.resetReloadFileUploads();
        }
      });
  }
}
