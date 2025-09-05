import { Component, EventEmitter, Output, Input, OnInit } from '@angular/core';
import { folderPopupDescription, SkeletonImageLoaderTypesEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';

@Component({
  selector: 'mep-route-folder-popup-title',
  templateUrl: './route-folder-popup-title.component.html',
  styleUrl: './route-folder-popup-title.component.scss',
  standalone: false,
})
export class RouteFolderPopupTitleComponent implements OnInit {
  @Input() screenType: string;
  @Input() isBasicTreeStructure: boolean;
  @Output() closePopup = new EventEmitter<void>();

  isStructureImageLoaded = false;
  skeletonImageLoaderTypesEnum = SkeletonImageLoaderTypesEnum;
  imageSource: string;

  protected readonly folderPopupDescription = folderPopupDescription;

  constructor(private downloadFilesService: DownloadFilesService
  ) {}

  ngOnInit(): void {
    this.setImageSource();
  }

  setImageSource() {
    const mode = this.isBasicTreeStructure ? 'basic' : 'advanced';
    this.imageSource = `/assets/images/structure-files-${mode}.svg`;
  }

  close() {
    this.downloadFilesService.downloadFilesInit.next({
      screenType: this.screenType,
      initDownload: true,
    });
    this.closePopup.emit();
  }
}
