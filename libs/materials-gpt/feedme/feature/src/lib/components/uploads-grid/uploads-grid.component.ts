import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { getReloadFileUploadsGrid, MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { DxDataGridComponent, DxTooltipModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import CustomStore from 'devextreme/data/custom_store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { filter, firstValueFrom, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { DocumentTypeIconPipe } from '../../pipes/document-type-icon.pipe';
import { UploadStatusTooltipPipe } from '../../pipes/upload-status-tooltip.pipe';
import { UploadStatusClassPipe } from '../../pipes/upload-status-class.pipe';
import { UploadStatusIconPipe } from '../../pipes/upload-status-icon.pipe';
import { UploadsGridSortBy, UploadsGridSortDirection } from '@hcworkspace/materials-gpt/feedme/model';

@Component({
  selector: 'mep-uploads-grid',
  templateUrl: './uploads-grid.component.html',
  styleUrl: './uploads-grid.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    DxTooltipModule,
    ConfirmationPopupComponent,
    UploadStatusIconPipe,
    UploadStatusClassPipe,
    UploadStatusTooltipPipe,
    DocumentTypeIconPipe,
  ],
})
export class UploadsGridComponent {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;

  uploadStatus = UploadStatus;
  dataSource: CustomStore;
  totalResultCount: number;
  showConfirmationPopup = false;
  deleteFileName: string;
  deleteFileId: number;

  constructor(
    private uploadsFacade: MaterialsGptUploadsFacade,
    private store: Store,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
    this.dataSource = new CustomStore({
      key: 'id',
      load: (loadOptions) => {
        const page = Math.floor(loadOptions.skip / loadOptions.take) + 1;
        const pageSize = loadOptions.take;

        let sortBy: UploadsGridSortBy = null;
        let sortDirection: UploadsGridSortDirection = null;
        let sortDescriptor = loadOptions.sort[0];

        if (sortDescriptor) {
          sortBy = this.mapSortBy(sortDescriptor.selector);
          sortDirection = this.mapSortDirection(sortDescriptor.desc);
        }

        this.uploadsFacade.clearFileUploads();
        this.uploadsFacade.loadFileUploads(pageSize, page, sortBy, sortDirection);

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

  delete(event: RowClickEvent): void {
    this.showConfirmationPopup = true;
    this.deleteFileId = event.data.id;
    this.deleteFileName = event.data.fileName;
  }

  closeConfirmationPopup(): void {
    this.showConfirmationPopup = false;
  }

  deleteFile(): void {
    this.uploadsFacade.deleteFile(this.deleteFileId, this.deleteFileName);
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

  private mapSortBy(selector: string): UploadsGridSortBy {
    const sortByMap: Record<string, UploadsGridSortBy> = {
      fileName: UploadsGridSortBy.FileName,
      uploadedAt: UploadsGridSortBy.UploadedAt,
      dateUploaded: UploadsGridSortBy.UploadedAt,
      status: UploadsGridSortBy.Status,
      documentType: UploadsGridSortBy.DocumentType,
    };
    return sortByMap[selector] ?? null;
  }

  private mapSortDirection(desc: boolean): UploadsGridSortDirection {
    return desc ? UploadsGridSortDirection.Desc : UploadsGridSortDirection.Asc;
  }
}
