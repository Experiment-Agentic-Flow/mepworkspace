import { Component, EventEmitter, Output, Input } from '@angular/core';
import { folderPopupDescription, SkeletonImageLoaderTypesEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';

@Component({
  selector: 'mep-route-folder-popup-title',
  templateUrl: './route-folder-popup-title.component.html',
  styleUrl: './route-folder-popup-title.component.scss',
  standalone: false,
})
export class RouteFolderPopupTitleComponent {
  @Input() screenType: string;
  @Output() closePopup = new EventEmitter<void>();

  isStructureImageLoaded = false;
  skeletonImageLoaderTypesEnum = SkeletonImageLoaderTypesEnum;
  protected readonly folderPopupDescription = folderPopupDescription;

  constructor(private downloadFilesService: DownloadFilesService) {}

  close() {
    this.downloadFilesService.downloadFilesInit.next({
      screenType: this.screenType,
      initDownload: true,
    });
    this.closePopup.emit();
  }
}
