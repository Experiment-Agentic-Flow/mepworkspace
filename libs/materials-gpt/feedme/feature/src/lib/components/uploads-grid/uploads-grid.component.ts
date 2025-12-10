import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { getReloadFileUploadsGrid, MaterialsGptUploadsFacade } from '@hcworkspace/materials-gpt/feedme/data-access';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { DxDataGridComponent, DxTooltipModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { DocumentTypeIconPipe } from '../../pipes/document-type-icon.pipe';
import { UploadStatusTooltipPipe } from '../../pipes/upload-status-tooltip.pipe';
import { UploadStatusClassPipe } from '../../pipes/upload-status-class.pipe';
import { UploadStatusIconPipe } from '../../pipes/upload-status-icon.pipe';
import CustomStore from 'devextreme/data/custom_store';
import { UploadsGridSearchComponent } from '../uploads-grid-search/uploads-grid-search.component';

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
    UploadsGridSearchComponent,
  ],
})
export class UploadsGridComponent implements OnInit {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;

  uploadStatus = UploadStatus;
  dataSource: CustomStore;
  totalResultCount: number;
  showConfirmationPopup = false;
  deleteFileName: string;
  deleteFileId: number;
  searchEnabled: boolean = false;
  searchText: string = '';

  constructor(
    private uploadsFacade: MaterialsGptUploadsFacade,
    private store: Store,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
    this.subscribeToToggleSearch();
    this.dataSource = this.uploadsFacade.getGridDataSource((count) => {
      this.totalResultCount = count;
      this.totalResultCountChange.emit(count);
    });
  }

  onGridContentReady() {
    // DevExtreme DataGrid may not have fully rendered columns after async data load when onContentReady fires.
    // setTimeout ensures updateDimensions runs after the grid is painted, so column widths are calculated correctly.
    setTimeout(() => {
      this.dataGrid.instance?.updateDimensions();
    }, 0);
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

  searchTextChange(searchText: string): void {
    this.searchText = searchText;
    this.dataSource = this.uploadsFacade.getGridDataSource(undefined, searchText);
  }

  private subscribeToReloadUploads(): void {
    this.store
      .select(getReloadFileUploadsGrid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reloadUploads) => {
        if (reloadUploads) {
          this.uploadsFacade.clearFileUploads();
          this.dataGrid.instance.clearSorting();
          this.dataGrid.instance.columnOption('uploadedAt', 'sortOrder', 'desc');
          this.dataGrid.instance.pageIndex(0);
          this.dataGrid.instance.refresh();
          this.uploadsFacade.resetReloadFileUploads();
        }
      });
  }

  private subscribeToToggleSearch(): void {
    this.uploadsFacade.toggleUploadsGridSearch$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((toggleUploadsGridSearch) => {
        this.searchEnabled = toggleUploadsGridSearch;
      });
  }
}
