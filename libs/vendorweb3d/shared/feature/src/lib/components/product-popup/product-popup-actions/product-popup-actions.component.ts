import { Component, Output, EventEmitter, Input } from '@angular/core';
import { DownloadOptions } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup-actions',
  templateUrl: './product-popup-actions.component.html',
  styleUrl: './product-popup-actions.component.scss',
  standalone: false,
})
export class ProductPopupActionsComponent {
  @Input() hasExtendedAccess: boolean;
  @Input() isDownloading: boolean;
  @Input() downloadProgressPercent: number;
  @Input() isDownloadingSingleFile: boolean;
  @Output() add = new EventEmitter<DownloadOptions>();
  @Output() download = new EventEmitter<{ downloadOptions: DownloadOptions; fileId?: number }>();

  isAddDownloadsExpanded: boolean = false;
  isDownloadExpanded: boolean = false;

  addToDownloadList(event: DownloadOptions): void {
    this.isAddDownloadsExpanded = false;
    this.add.emit(event);
  }

  downloadFiles(event: DownloadOptions): void {
    this.isDownloadExpanded = false;
    this.download.emit({ downloadOptions: event, fileId: null });
  }

  get downloadStatusMessage(): string {
    if (this.isDownloadingSingleFile) {
      return 'Downloading File...';
    }

    if (this.downloadProgressPercent > 0) {
      return `Downloading Files... (${this.downloadProgressPercent.toFixed(2)}%)`;
    }

    return 'Downloading Files...';
  }
}
