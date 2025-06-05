import { Component, EventEmitter, Output, Input, OnInit, OnDestroy } from '@angular/core';
import { folderPopupDescription, SkeletonImageLoaderTypesEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-route-folder-popup-title',
  templateUrl: './route-folder-popup-title.component.html',
  styleUrl: './route-folder-popup-title.component.scss',
  standalone: false,
})
export class RouteFolderPopupTitleComponent implements OnInit, OnDestroy {
  @Input() screenType: string;
  @Input() fileType: string;
  @Output() closePopup = new EventEmitter<void>();

  isStructureImageLoaded = false;
  skeletonImageLoaderTypesEnum = SkeletonImageLoaderTypesEnum;
  imageSource: string;

  protected readonly folderPopupDescription = folderPopupDescription;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private downloadFilesService: DownloadFilesService,
      private searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit(): void {
    this.searchFacade.getIsBasicTreeViewStucture$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(isBasicActive => {
        const mode = isBasicActive ? 'basic' : 'advanced';
        
        let rfa = '';
        if(this.fileType && this.fileType.toLowerCase() === 'rfa') {
          rfa = '-rfa';
        }

        this.imageSource = `/assets/images/structure-files-${mode}${rfa}.svg`;
      });
  }

  close() {
    this.downloadFilesService.downloadFilesInit.next({
      screenType: this.screenType,
      initDownload: true,
    });
    this.closePopup.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
