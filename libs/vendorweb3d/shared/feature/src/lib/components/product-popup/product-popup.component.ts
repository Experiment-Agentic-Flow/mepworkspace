import { Component, OnInit } from '@angular/core';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType, ProductDetails, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, take } from 'rxjs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-product-popup',
  templateUrl: './product-popup.component.html',
  styleUrl: './product-popup.component.scss',
})
export class ProductPopupComponent implements OnInit {
  showPopup$: Observable<boolean>;
  product$: Observable<ProductDetails>;
  files: ProductDetailsFile[] = [];
  selectedFiles: ProductDetailsFile[] = [];
  addedFiles: ProductDetailsFile[] = [];
  isVisibleToast: boolean = false;
  isAuth: boolean;
  popupConfig = {
    class: 'popup',
    width: '560px',
    height: '100vh',
    popupPosition: {
      my: 'right top',
      at: 'right top',
      offset: '0 65',
    },
    titleClass: '',
    contentClass: '',
  };

  constructor(
    private popupControlService: PopupControlService,
    private downloadFilesService: DownloadFilesService,
    private searchFacade: Vendorweb3dSearchFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.isAuthenticated$.pipe(take(1)).subscribe((isAuth: boolean) => {
      this.isAuth = isAuth;
    });

    this.initPopup();
    this.initProduct();
    this.initDownload();
  }

  private initPopup(): void {
    this.showPopup$ = this.popupControlService.showProductPopup;
  }

  private initProduct(): void {
    this.product$ = this.popupControlService.data;
  }

  handlePopupHiding(): void {
    this.popupControlService.switchPopup(false, PopupType.Product);
    this.popupControlService.setData(null);
    this.resetPopupData();
  }

  setSelectedFiles(event: ProductDetailsFile[]): void {
    this.selectedFiles = event;
  }

  addToDownloadList(): void {
    if (!this.isAuth) {
      this.popupControlService.switchPopup(true, PopupType.SignIn);
    } else {
      this.showToast();
      this.addedFiles = this.selectedFiles;
      // TODO: think about moving 'searchFacade' to shared module or create EventEmitter instead
      this.searchFacade.addDownloads(this.selectedFiles as any); //TODO: remove any after files download functionality will be implemented
      this.selectedFiles = [];
    }
  }

  reviewDownloadList(): void {
    this.popupControlService.switchPopup(false, PopupType.Product);
    this.popupControlService.setData(null);
    this.popupControlService.switchPopup(true, PopupType.Downloads);
    this.resetPopupData();
  }

  showToast(): void {
    this.isVisibleToast = true;
    setTimeout(() => {
      this.isVisibleToast = false;
    }, 6000);
  }

  resetPopupData(): void {
    this.selectedFiles = [];
    this.isVisibleToast = false;
  }

  initDownload() {
    this.downloadFilesService.downloadFilesInit.next(false);
    this.downloadFilesService.downloadFilesInit.subscribe((initDownload) => {
      if (initDownload) {
        this.downloadFilesService.initDownloadFiles();
      }
    });
  }

  handleDownloadFiles(): void {
    // TODO: think about moving 'searchFacade' to shared module or create EventEmitter instead
    this.searchFacade.getHideRouteFolderPopup$.pipe(take(1)).subscribe((hidePopup) => {
      if (!hidePopup) {
        this.popupControlService.switchPopup(true, PopupType.RouteFolder);
      } else {
        this.downloadFilesService.initDownloadFiles();
      }
    });
  }
}
