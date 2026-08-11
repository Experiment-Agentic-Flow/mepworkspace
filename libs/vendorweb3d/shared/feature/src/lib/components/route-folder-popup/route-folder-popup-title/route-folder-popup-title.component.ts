import { Component, EventEmitter, Output, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { folderPopupDescription, SkeletonImageLoaderTypesEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';

@Component({
  selector: 'mep-route-folder-popup-title',
  templateUrl: './route-folder-popup-title.component.html',
  styleUrl: './route-folder-popup-title.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RouteFolderPopupTitleComponent implements OnInit {
  @Input() screenType: string;
  @Input() isBasicTreeStructure: boolean;
  @Output() closePopup = new EventEmitter<void>();

  isStructureImageLoaded = false;
  skeletonImageLoaderTypesEnum = SkeletonImageLoaderTypesEnum;
  imageSource: string;
  width: string;
  height: string;

  protected readonly folderPopupDescription = folderPopupDescription;

  constructor(private readonly downloadFilesService: DownloadFilesService) {}

  ngOnInit(): void {
    this.setImageSource();
  }

  setImageSource() {
    const mode = this.isBasicTreeStructure ? 'basic' : 'advanced';
    if (mode === 'basic') {
      this.width = '404px';
      this.height = '114px';
    } else {
      this.width = '404px';
      this.height = '210px';
    }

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
