import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AltchaStatusConfig, DownloadsPopupContentType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-downloads-popup-actions',
  templateUrl: './downloads-popup-actions.component.html',
  styleUrl: './downloads-popup-actions.component.scss',
  standalone: false,
})
export class DownloadsPopupActionsComponent {
  @Input() downloadsPopupContentType: DownloadsPopupContentType;
  @Input() isDownloading: boolean;
  @Input() downloadProgressPercent: number;
  @Input() isDownloadingSingleFile: boolean;
  @Input() isCancelingDownload: boolean;
  @Input() hasSelectedFiles: boolean;
  @Input() isAltchaStatusVisible: boolean;
  @Output() clear: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  @Output() download: EventEmitter<void> = new EventEmitter<void>();
  @Output() cancel: EventEmitter<void> = new EventEmitter<void>();
  contentType = DownloadsPopupContentType;

  altchaStatusConfig: AltchaStatusConfig = {
    top: '-50px',
    left: '0',
    width: '178px',
    arrowPosition: 'bottom'
  };

  clearList(): void {
    this.clear.emit();
  }

  addToDownload(): void {
    this.add.emit();
  }

  downloadFiles(): void {
    this.download.emit();
  }

  cancelDownloading(): void {
    this.isCancelingDownload = true;
    this.cancel.emit();
  }

  get downloadStatusMessage(): string {
    if (this.isCancelingDownload) {
      return 'Cancelling Download...';
    }

    if (this.isDownloadingSingleFile) {
      return 'Downloading File...';
    }

    if (this.downloadProgressPercent > 0) {
      return `Downloading Files... (${this.downloadProgressPercent.toFixed(2)}%)`;
    }

    return 'Downloading Files...';
  }
}
