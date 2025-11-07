import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import {
  getReloadFileUploadsGrid,
  MaterialsGptUploadsFacade
} from '@hcworkspace/materials-gpt/feedme/data-access';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { filter, firstValueFrom, map, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-uploads-grid',
  templateUrl: './uploads-grid.component.html',
  styleUrl: './uploads-grid.component.scss',
  standalone: false,
})
export class UploadsGridComponent {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;
  private readonly unsubscribe$ = new Subject<void>();

  uploadStatus = UploadStatus;
  dataSource: CustomStore;
  totalResultCount: number;
  showConfirmationPopup = false;
  deleteFileName: string;
  deleteFileId: number;

  constructor(
    private uploadsFacade: MaterialsGptUploadsFacade,
    private store: Store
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
      .pipe(takeUntil(this.unsubscribe$))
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
