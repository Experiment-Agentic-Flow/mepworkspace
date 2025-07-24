import { Component, Output, EventEmitter, Input } from '@angular/core';
import { AltchaStatusConfig, DownloadOptions } from '@hcworkspace/vendorweb3d/shared/model';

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
  @Input() isAltchaStatusVisible: boolean;
  @Output() add = new EventEmitter<DownloadOptions>();
  @Output() download = new EventEmitter<{ downloadOptions: DownloadOptions; fileId?: number }>();

  isAddDownloadsExpanded: boolean = false;
  isDownloadExpanded: boolean = false;
  altchaStatusConfig: AltchaStatusConfig = {
    top: '-50px',
    left: '0',
    width: '180px',
    arrowPosition: 'bottom',
  };

  addToDownloadList(event: DownloadOptions): void {
    this.isAddDownloadsExpanded = false;
    this.add.emit(event);
  }

  downloadFiles(event: DownloadOptions): void {
    this.isDownloadExpanded = false;
    this.download.emit({ downloadOptions: event, fileId: null });
  }
}
