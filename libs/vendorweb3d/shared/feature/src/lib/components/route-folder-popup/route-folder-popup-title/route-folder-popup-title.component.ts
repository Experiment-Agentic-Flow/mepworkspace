import { Component, EventEmitter, Output } from '@angular/core';
import { folderPopupDescription } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-route-folder-popup-title',
  templateUrl: './route-folder-popup-title.component.html',
  styleUrl: './route-folder-popup-title.component.scss',
})
export class RouteFolderPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();
  protected readonly folderPopupDescription = folderPopupDescription;
  routeFolders = ['Imperial', 'Accessories', 'ABB', 'SS Pressure Transmitter Thrd', 'Stainless Steel', 'Pressure'];

  close() {
    this.closePopup.emit();
  }
}
