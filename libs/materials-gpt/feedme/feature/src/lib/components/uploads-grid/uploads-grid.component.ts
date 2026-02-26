import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import {
  getIsDownloading,
  getReloadFileUploadsGrid,
  MaterialsGptUploadsFacade,
} from '@hcworkspace/materials-gpt/feedme/data-access';
import { DocumentTypeHeaderFilter, UploadStatus } from '@hcworkspace/materials-gpt/feedme/model';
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
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';
import { PdfPreviewPopupComponent } from '../pdf-preview-popup/pdf-preview-popup.component';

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
    PdfPreviewPopupComponent,
  ],
})
export class UploadsGridComponent implements OnInit {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;

  uploadStatus = UploadStatus;
  dataSource: CustomStore;
  totalResultCount: number;
  showConfirmationPopup = false;
  selectedFileName: string;
  selectedFileId: number;
  searchEnabled: boolean = false;
  searchText: string = '';
  DocumentType = DocumentType;
  showPdfPreviewPopup: boolean = false;
  pdfBytes: ArrayBuffer | null = null;
  isDownloading: boolean = false;
  previewFileName: string | null = null;
  documentTypeHeaderFilter = DocumentTypeHeaderFilter;

  constructor(
    private uploadsFacade: MaterialsGptUploadsFacade,
    private store: Store,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
    this.subscribeToToggleSearch();
    this.subscribeToDownload();
    this.subscribeToFilePreview();
    this.dataSource = this.uploadsFacade.getGridDataSource(
      (count) => {
        this.totalResultCount = count;
        this.totalResultCountChange.emit(count);
      },
      undefined,
      () => this.extractDocumentTypeFilter()
    );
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
    this.selectedFileId = event.data.id;
    this.selectedFileName = event.data.fileName;
  }

  closeConfirmationPopup(): void {
    this.showConfirmationPopup = false;
  }

  deleteFile(): void {
    this.uploadsFacade.deleteFile(this.selectedFileId, this.selectedFileName);
    this.showConfirmationPopup = false;
  }

  searchTextChange(searchText: string): void {
    this.searchText = searchText;
    this.dataSource = this.uploadsFacade.getGridDataSource(undefined, searchText);
  }

  preview(event: RowClickEvent): void {
    this.showPdfPreviewPopup = true;
    this.uploadsFacade.previewFile(event.data.id);
    this.previewFileName = event.data.fileName;
  }

  download(event: RowClickEvent): void {
    this.uploadsFacade.downloadFile(event.data.id, event.data.fileName);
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

  private subscribeToDownload(): void {
    this.store
      .select(getIsDownloading)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isDownloading) => {
        this.isDownloading = isDownloading;
      });
  }

  private subscribeToFilePreview(): void {
    this.uploadsFacade.previewFile$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((previewFile) => {
      if (previewFile) {
        this.pdfBytes = previewFile;
      }
    });
  }

  extractDocumentTypeFilter(): string | undefined {
    const excluded = this.dataGrid?.instance?.columnOption('documentType', 'filterValues') as
      | string[]
      | null
      | undefined;
      
    if (!excluded?.length) {
      return;
    }

    const included = DocumentTypeHeaderFilter.filter((filter) => !excluded.includes(filter.value));
    if (!included.length) {
      return;
    }

    return included.map((filter) => `documentTypes=${encodeURIComponent(filter.value)}`).join('&');
  }

  closePdfPreviewPopup(): void {
    this.showPdfPreviewPopup = false;
    this.pdfBytes = null;
    this.previewFileName = null;
    this.uploadsFacade.clearPreviewFile();
  }
}
