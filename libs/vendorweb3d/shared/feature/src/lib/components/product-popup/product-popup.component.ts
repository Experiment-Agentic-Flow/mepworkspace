import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DownloadFilesService } from '../../services/download-files/download-files.service';
import { PopupControlService } from '../../services/popup/popup-control.service';
import {
  ActionType,
  AltchaState,
  DownloadFilesData,
  DownloadOptions,
  DownloadScreenType,
  DownloadState,
  MultiDownloadOptions,
  PopupType,
  ProductDetails,
  ProductDetailsFile,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import { combineLatest, filter, map, Observable, Subject, takeUntil } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ToastControlService } from '../../services/toast-control/toast-control.service';
import {
  Vendorweb3dDownloadFilesFacade,
  Vendorweb3dGuestTermsFacade,
  ChallengeService,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { GuestTermsService } from '../../services/guest-terms/guest-terms.service';
import { AltchaVerificationService } from '../../services/altcha-verification/altcha-verification.service';

@Component({
  selector: 'mep-product-popup',
  templateUrl: './product-popup.component.html',
  styleUrl: './product-popup.component.scss',
  standalone: false,
})
export class ProductPopupComponent implements OnInit, OnDestroy {
  @ViewChild('altchaWidget') altchaWidget: ElementRef;
  @Input() isBasicTreeStucture: boolean;
  private readonly unsubscribe$ = new Subject<void>();
  productDetails: ProductDetails;
  productFilesList: ProductDetailsFile[] = [];
  selectedFileId?: number;
  selectedDownloadOptions: DownloadOptions;
  showToastNotification: boolean = false;
  hasExtendedAccess: boolean;
  toastConfig: ToastConfig;
  isDownloading: boolean;
  downloadProgressPercent: number;
  isDownloadingSingleFile: boolean;
  hideRoutePopup: boolean;
  challengeUrl: string;
  isAltchaStatusVisible$: Observable<boolean>;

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
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private authenticateFacade: MepAuthenticateFacade,
    private toastControlService: ToastControlService,
    private guestTermsFacade: Vendorweb3dGuestTermsFacade,
    private guestTermsService: GuestTermsService,
    private licenseFacade: LicenseFacade,
    private challengeService: ChallengeService,
    private altchaVerificationService: AltchaVerificationService
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();
    this.initializeProductDetails();
    this.initializeDownloadProcess();
    this.subscribeToHideRoutePopup();
    this.subscribeToGuestTerms();
    this.subscribeToDownloading();
    this.subscribeToRoutePopupDoNotShow();
    this.challengeUrl = this.challengeService.getChallengeUrl();
    this.isAltchaStatusVisible$ = this.altchaVerificationService.altchaStatusVisibility.pipe(
      // eslint-disable-next-line max-len
      filter(
        (altchaStatusVisibility) =>
          altchaStatusVisibility.screenType === DownloadScreenType.ProductPopup || !altchaStatusVisibility.screenType
      ),
      map((altchaStatusVisibility) => altchaStatusVisibility.isVisible)
    );
  }

  closePopup(): void {
    this.popupService.switchPopup(false, PopupType.Product);
    this.popupService.setData(null);
  }

  addFilesToDownloadList(event: DownloadOptions): void {
    if (!this.hasExtendedAccess) {
      this.promptUserToAuthenticate();
      return;
    }
    this.selectedDownloadOptions = event;
    this.setupToastConfig(ActionType.AddToDownload);
    this.displayToastNotification();
    this.downloadFilesFacade.addDownloads(this.getFilesToDownload(), DownloadScreenType.ProductPopup);
  }

  initiateFileDownload(event: { downloadOptions: DownloadOptions; fileId?: number }): void {
    this.selectedDownloadOptions = event.downloadOptions;
    this.selectedFileId = event.fileId;
    this.guestTermsFacade.acceptedGuestTerms$.pipe(takeUntil(this.unsubscribe$)).subscribe((acceptedGuestTerms) => {
      if (!acceptedGuestTerms && !this.hasExtendedAccess) {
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

  openDownloadList(): void {
    this.switchPopups();
  }

  openDownloadHistory(): void {
    this.switchPopups();
    this.fileDownloadService.openHistoryTab.next(true);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

  onAltchaComplete(event: CustomEvent): void {
    this.altchaVerificationService.setStatus(event?.detail?.state);
    const eventState = event?.detail?.state;
    if (eventState === AltchaState.VERIFIED) {
      this.fileDownloadService.challenge.next(event.detail.payload);
    }

    if (eventState === AltchaState.VERIFIED || eventState === AltchaState.UNVERIFIED) {
      const element = this.altchaWidget.nativeElement;
      element.reset();
    }
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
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

  private subscribeToRoutePopupDoNotShow(): void {
    this.downloadFilesFacade.routePopupDoNotShow$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((routePopupDoNotShow) => {
        this.hideRoutePopup = routePopupDoNotShow;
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

  private promptUserToAuthenticate(): void {
    this.popupService.switchPopup(true, PopupType.SignIn);
  }

  private setupToastConfig(actionType: ActionType): void {
    const downloadCount = this.calculateDownloadFilesCount();
    this.toastConfig = this.toastControlService.getSuccessToastConfig(
      actionType,
      downloadCount,
      '560px',
      this.hasExtendedAccess
    );
  }

  private showRouteFolderPopup(): void {
    this.popupService.switchPopup(true, PopupType.RouteFolder, DownloadScreenType.ProductPopup);
  }

  private startFileDownload(): void {
    this.fileDownloadService.downloadFilesInit.next({
      screenType: DownloadScreenType.ProductPopup,
      initDownload: true,
    });
  }

  private switchPopups(): void {
    this.popupService.switchPopup(false, PopupType.Product);
    this.popupService.setData(null);
    this.popupService.switchPopup(true, PopupType.Downloads);
  }

  private calculateDownloadFilesCount(): number {
    return this.selectedFileId ? 1 : this.getFilesToDownload().length;
  }

  private getFilesToDownload(): ProductDetailsFile[] {
    if (!this.selectedDownloadOptions) {
      return this.productFilesList;
    }

    const { downloadOption, applicationVersion } = this.selectedDownloadOptions;

    switch (downloadOption) {
      case MultiDownloadOptions.ALL: {
        return this.productFilesList.map((file) => {
          if (file.fileType === MultiDownloadOptions.RFA) {
            return {
              ...file,
              id: `${file.id}${applicationVersion ?? ''}`,
              applicationVersion: applicationVersion ?? null,
            };
          }
          return file;
        });
      }
      case MultiDownloadOptions.ITM:
        return this.productFilesList.filter((file) => file.fileType === MultiDownloadOptions.ITM);
      case MultiDownloadOptions.RFA:
        // RFA files do not have applicationVersion in productFilesList, so add it to the returned objects
        return this.productFilesList
          .filter((file) => file.fileType === MultiDownloadOptions.RFA)
          .map((file) => ({
            ...file,
            id: `${file.id}${applicationVersion ?? ''}`,
            applicationVersion: applicationVersion ?? null,
          }));
      default:
        return [];
    }
  }

  private displayToastNotification(): void {
    this.showToastNotification = true;
  }

  private initializeDownloadProcess(): void {
    this.fileDownloadService.downloadFilesInit.next({
      screenType: DownloadScreenType.ProductPopup,
      initDownload: false,
    });
    this.fileDownloadService.downloadFilesInit
      .pipe(
        filter((downloadInitState) => downloadInitState.screenType === DownloadScreenType.ProductPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadInitState) => {
        if (downloadInitState.initDownload) {
          this.fileDownloadService.initDownloadFiles(
            this.getFilesToDownload(),
            DownloadScreenType.ProductPopup,
            this.altchaWidget,
            this.isBasicTreeStucture
          );
        }
      });

    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();
  }

  private handleDownloadSuccess(): void {
    this.fileDownloadService.downloadFilesSuccess
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.filesIds.length) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Download,
            downloadFilesData.filesIds.length,
            '560px',
            this.hasExtendedAccess
          );
          this.displayToastNotification();
        }
      });
  }

  private handleDownloadFailure(): void {
    this.fileDownloadService.downloadFilesFailed
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.filesIds.length) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(downloadFilesData.filesIds.length, '560px');
          this.displayToastNotification();
        }
      });
  }

  private handleBrowserNotSupportedError(): void {
    this.fileDownloadService.browserNotSupportError
      .pipe(
        filter((screen) => screen === DownloadScreenType.ProductPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('560px');
        this.displayToastNotification();
      });
  }

  private subscribeToDownloading(): void {
    this.fileDownloadService.downloading
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductPopup),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadState: DownloadState) => {
        this.isDownloading = downloadState.isDownloading;
        this.isDownloadingSingleFile = downloadState.isDownloadingSingleFile;
        this.downloadProgressPercent = downloadState.progressPercent;
      });
  }

  ngOnDestroy(): void {
    this.fileDownloadService.resetObservables();
    this.unsubscribe$.next();
  }
}
