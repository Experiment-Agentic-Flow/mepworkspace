import { Component, OnDestroy, OnInit } from '@angular/core';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {
  ActionType,
  PopupType,
  ProductDetails,
  ProductDetailsFile,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import { combineLatest, filter, Observable, Subject, take, takeUntil } from 'rxjs';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import { Vendorweb3dGuestTermsFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { GuestTermsService } from '../../services/guest-terms/guest-terms.service';

@Component({
  selector: 'mep-product-popup',
  templateUrl: './product-popup.component.html',
  styleUrl: './product-popup.component.scss',
})
export class ProductPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  productDetails: ProductDetails;
  productFilesList: ProductDetailsFile[] = [];
  selectedFileId: string | undefined;
  showToastNotification: boolean = false;
  isUserAuthenticated: boolean;
  toastConfig: ToastConfig;
  downloading$: Observable<boolean>;
  hideRoutePopup: boolean;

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
    private popupService: PopupControlService,
    private fileDownloadService: DownloadFilesService,
    private searchFacade: Vendorweb3dSearchFacade,
    private authService: MepAuthenticateFacade,
    private toastControlService: ToastControlService,
    private guestTermsFacade: Vendorweb3dGuestTermsFacade,
    private guestTermsService: GuestTermsService
  ) {}

  ngOnInit(): void {
    this.checkUserAuthentication();
    this.initializeProductDetails();
    this.initializeDownloadProcess();
    this.subscribeToHideRoutePopup();
    this.subscribeToGuestTerms();
    this.downloading$ = this.fileDownloadService.downloading;
  }

  private checkUserAuthentication(): void {
    this.authService.isAuthenticated$.pipe(take(1)).subscribe((isAuthenticated: boolean) => {
      this.isUserAuthenticated = isAuthenticated;
    });
  }

  private initializeProductDetails(): void {
    this.popupService.data
      .pipe(
        filter((product) => !!product),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((product) => {
        this.productDetails = product;
        this.populateProductFilesList(product);
      });
  }

  private subscribeToHideRoutePopup(): void {
    this.popupService.hideRoutePopup.pipe(takeUntil(this.unsubscribe$)).subscribe((hideRoutePopup) => {
      this.hideRoutePopup = hideRoutePopup;
    });
  }

  private subscribeToGuestTerms(): void {
    combineLatest([this.guestTermsService.guestTermsPopupType, this.guestTermsService.guestTermsComplete])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([termsPopupType, guestTermsComplete]) => {
        if (guestTermsComplete && termsPopupType === PopupType.Product) {
          this.hideRoutePopupResolver(this.hideRoutePopup);
        }
      });
  }

  private populateProductFilesList(product: ProductDetails): void {
    this.productFilesList = product.files.map((file) => ({
      ...file,
      id: product.id + file.fileType,
      productId: product.id,
      path: product.path,
    }));
  }

  closePopup(): void {
    this.popupService.switchPopup(false, PopupType.Product);
    this.popupService.setData(null);
  }

  addFilesToDownloadList(selectedFileId: string | undefined = undefined): void {
    if (!this.isUserAuthenticated) {
      this.promptUserToAuthenticate();
      return;
    }
    this.selectedFileId = selectedFileId;
    this.setupToastConfig(ActionType.AddToDownload);
    this.displayToastNotification();
    this.searchFacade.addDownloads(this.getFilesToDownload());
  }

  private promptUserToAuthenticate(): void {
    this.popupService.switchPopup(true, PopupType.SignIn);
  }

  private setupToastConfig(actionType: ActionType): void {
    const downloadCount = this.calculateDownloadFilesCount();
    this.toastConfig = this.toastControlService.getSuccessToastConfig(
      actionType,
      downloadCount,
      '560px',
      this.isUserAuthenticated
    );
  }

  initiateFileDownload(selectedFileId: string | undefined = undefined): void {
    this.selectedFileId = selectedFileId;
    this.guestTermsFacade.acceptedGuestTerms$.pipe(takeUntil(this.unsubscribe$)).subscribe((acceptedGuestTerms) => {
      if (!acceptedGuestTerms && !this.isUserAuthenticated) {
        this.guestTermsService.setTermsPopupType(PopupType.Product);
        this.popupService.switchPopup(true, PopupType.Guest);
      } else {
        this.hideRoutePopupResolver(this.hideRoutePopup);
      }
    });
  }

  hideRoutePopupResolver(hidePopup: boolean): void {
    if (!hidePopup) {
      this.showRouteFolderPopup();
    } else {
      this.startFileDownload();
    }
  }

  private showRouteFolderPopup(): void {
    this.popupService.switchPopup(true, PopupType.RouteFolder);
  }

  private startFileDownload(): void {
    this.fileDownloadService.downloadFilesInit.next(true);
  }

  openDownloadList(): void {
    this.switchPopups();
  }

  openDownloadHistory(): void {
    this.switchPopups();
    this.fileDownloadService.openHistoryTab.next(true);
  }

  private switchPopups(): void {
    this.popupService.switchPopup(false, PopupType.Product);
    this.popupService.setData(null);
    this.popupService.switchPopup(true, PopupType.Downloads);
  }

  private calculateDownloadFilesCount(): number {
    return this.selectedFileId ? 1 : this.productFilesList.length;
  }

  private getFilesToDownload(): ProductDetailsFile[] {
    return this.selectedFileId
      ? this.productFilesList.filter((file) => file.id === this.selectedFileId)
      : this.productFilesList;
  }

  private displayToastNotification(): void {
    this.showToastNotification = true;
    setTimeout(() => {
      this.showToastNotification = false;
    }, 6000);
  }

  private initializeDownloadProcess(): void {
    this.fileDownloadService.downloadFilesInit.next(false);
    this.fileDownloadService.downloadFilesInit.pipe(takeUntil(this.unsubscribe$)).subscribe((initDownload) => {
      if (initDownload) {
        this.fileDownloadService.initDownloadFiles(this.getFilesToDownload());
      }
    });

    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();
  }

  private handleDownloadSuccess(): void {
    this.fileDownloadService.downloadFilesSuccess
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((downloadedProductIds) => {
        if (downloadedProductIds.length) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Download,
            downloadedProductIds.length,
            '560px',
            this.isUserAuthenticated
          );
          this.displayToastNotification();
        }
      });
  }

  private handleDownloadFailure(): void {
    this.fileDownloadService.downloadFilesFailed
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((downloadedProductIds) => {
        if (downloadedProductIds.length) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(downloadedProductIds.length, '560px');
          this.displayToastNotification();
        }
      });
  }

  private handleBrowserNotSupportedError(): void {
    this.fileDownloadService.browserNotSupportError$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('560px');
      this.displayToastNotification();
    });
  }

  ngOnDestroy(): void {
    this.fileDownloadService.resetObservables();
    this.unsubscribe$.next();
  }
}
