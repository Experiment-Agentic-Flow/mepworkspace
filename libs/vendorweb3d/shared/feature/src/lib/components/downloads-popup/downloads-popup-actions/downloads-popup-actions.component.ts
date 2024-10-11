import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DownloadsPopupContentType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-downloads-popup-actions',
  templateUrl: './downloads-popup-actions.component.html',
  styleUrl: './downloads-popup-actions.component.scss',
})
export class DownloadsPopupActionsComponent {
  @Input() downloadsPopupContentType: DownloadsPopupContentType;
  @Output() clear: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  @Output() download: EventEmitter<void> = new EventEmitter<void>();
  contentType = DownloadsPopupContentType;
  downloading = false;

  clearList(): void {
    this.clear.emit();
  }

  addToDownload(): void {
    this.add.emit();
  }

  downloadFiles(): void {
    this.download.emit();
  }

  // cancelDownloading() {
  //  TODO when API will be implemented
  // }
}
