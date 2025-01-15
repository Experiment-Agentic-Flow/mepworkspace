import { Component, EventEmitter, Output } from '@angular/core';
import { folderPopupDescription, SkeletonImageLoaderTypesEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '@hcworkspace/vendorweb3d/shared/feature';

@Component({
  selector: 'mep-route-folder-popup-title',
  templateUrl: './route-folder-popup-title.component.html',
  styleUrl: './route-folder-popup-title.component.scss',
})
export class RouteFolderPopupTitleComponent {
  @Output() closePopup = new EventEmitter<void>();

  isStructureImageLoaded = false;
  skeletonImageLoaderTypesEnum = SkeletonImageLoaderTypesEnum;
  protected readonly folderPopupDescription = folderPopupDescription;

  constructor(private downloadFilesService: DownloadFilesService) {}

  close() {
    this.downloadFilesService.downloadFilesInit.next(true);
    this.closePopup.emit();
  }
}
