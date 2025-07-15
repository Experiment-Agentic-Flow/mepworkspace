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
  @Input() downloading: boolean;
  @Input() downloadPercent: number;
  @Input() totalFilesCount: number;
  @Input() hasSelectedFiles: boolean;
  @Input() isAltchaStatusVisible: boolean;
  @Input() disabled: boolean;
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
    this.cancel.emit();
  }
}
