import { Component, OnDestroy, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DownloadsPopupContentType, historyFiles, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, Subject, take, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-downloads-popup',
  templateUrl: './downloads-popup.component.html',
  styleUrl: './downloads-popup.component.scss',
})
export class DownloadsPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  showPopup$: Observable<boolean>;
  selectedFiles: ProductFile[] = [];
  addedFiles: ProductFile[] = [];
  files: ProductFile[];
  historyFiles: ProductFile[] = historyFiles;
  isVisibleToast: boolean = false;
  clearFilesSelection: boolean = false;
  downloadsPopupContentType: DownloadsPopupContentType = DownloadsPopupContentType.DownloadList;
  contentType = DownloadsPopupContentType;
  popupConfig = {
    class: 'popup',
    width: '700px',
    height: '',
    popupPosition: {
      my: 'right top',
      at: 'right top',
      offset: '0 65',
    },
    titleClass: '',
    contentClass: '',
  };

  tabs = [
    {
      id: DownloadsPopupContentType.DownloadList,
      text: 'Download List',
      icon: '/assets/images/icons/downloadable-list-icon.svg',
    },
    {
      id: DownloadsPopupContentType.DownloadHistory,
      text: 'History',
      icon: '/assets/images/icons/download-history-icon.svg',
    },
  ];
  selectedIndex = 0;

  constructor(
    private popupControlService: PopupControlService,
    private searchFacade: Vendorweb3dSearchFacade,
    private downloadFilesService: DownloadFilesService
  ) {}

  ngOnInit(): void {
    this.showPopup$ = this.popupControlService.showDownloadsPopup;
    this.searchFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe((files) => {
      this.files = files;
    });
  }

  deleteFiles(fileId: number): void {
    this.searchFacade.removeDownload(fileId);
  }

  clearDownloadsList(): void {
    this.searchFacade.clearDownloadsList();
  }

  onTabClick(event) {
    this.downloadsPopupContentType =
      event.itemIndex === 0 ? DownloadsPopupContentType.DownloadList : DownloadsPopupContentType.DownloadHistory;
    this.resetPopupData();
  }

  handlePopupHiding(): void {
    this.popupControlService.switchPopup(false, PopupType.Downloads);
    this.selectedIndex = 0;
    this.downloadsPopupContentType = DownloadsPopupContentType.DownloadList;
    this.resetPopupData();
  }

  setSelectedFiles(event: ProductFile[]) {
    this.selectedFiles = event;
  }

  addToDownloadList(): void {
    if (this.selectedFiles.length) {
      this.showToast();
      this.addedFiles = this.selectedFiles;
      this.searchFacade.addDownloads(this.selectedFiles);
      this.selectedFiles = [];
      this.clearFilesSelection = true;
    }
  }

  findAndAddToDownloadList(id: number): void {
    this.showToast();
    this.addedFiles = this.historyFiles.filter((file) => file.id === id);
    this.searchFacade.addDownloads(this.addedFiles);
  }

  reviewDownloadList(): void {
    this.selectedIndex = 0;
    this.downloadsPopupContentType = DownloadsPopupContentType.DownloadList;
    this.resetPopupData();
  }

  resetPopupData(): void {
    this.selectedFiles = [];
    this.isVisibleToast = false;
  }

  initDownload(): void {
    this.downloadFilesService.downloadFilesInit.next(false);
    this.downloadFilesService.downloadFilesInit.subscribe((initDownload) => {
      if (initDownload) {
        this.downloadFilesService.initDownloadFiles();
      }
    });
  }

  showToast(): void {
    this.isVisibleToast = true;
    setTimeout(() => {
      this.isVisibleToast = false;
    }, 6000);
  }

  handleDownloadFiles(): void {
    this.searchFacade.getHideRouteFolderPopup$.pipe(take(1)).subscribe((hidePopup) => {
      if (!hidePopup) {
        this.popupControlService.switchPopup(true, PopupType.RouteFolder);
      } else {
        this.downloadFilesService.initDownloadFiles();
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
