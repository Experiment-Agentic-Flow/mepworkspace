import { Component, Output, EventEmitter, Input, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { DownloadOptions } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup-actions',
  templateUrl: './product-popup-actions.component.html',
  styleUrl: './product-popup-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProductPopupActionsComponent {
  @Input() hasBasicAccess: boolean;
  @Input() hasExtendedAccess: boolean;
  @Input() isDownloading: boolean;
  @Input() downloadProgressPercent: number;
  @Input() isDownloadingSingleFile: boolean;
  @Input() toastNotification: boolean;
  @Output() add = new EventEmitter<DownloadOptions>();
  @Output() download = new EventEmitter<{ downloadOptions: DownloadOptions; fileId?: number }>();

  isAddDownloadsExpanded: boolean = false;
  isDownloadExpanded: boolean = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['toastNotification']?.previousValue && changes['toastNotification'].currentValue === false) {
      if (this.isAddDownloadsExpanded) {
        this.isAddDownloadsExpanded = false;

        setTimeout(() => {
          this.isAddDownloadsExpanded = true;
        });
      }

      if (this.isDownloadExpanded) {
        this.isDownloadExpanded = false;

        setTimeout(() => {
          this.isDownloadExpanded = true;
        });
      }
    }
  }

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
