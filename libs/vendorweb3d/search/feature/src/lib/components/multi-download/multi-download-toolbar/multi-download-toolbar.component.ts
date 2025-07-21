import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Vendorweb3dDownloadFilesFacade, ChallengeService } from '@hcworkspace/vendorweb3d/shared/data-access';
import {
  DownloadFilesService,
  PopupControlService,
  AltchaVerificationService,
} from '@hcworkspace/vendorweb3d/shared/feature';
import {
  AltchaState,
  AltchaStatusConfig,
  DownloadOptions,
  DownloadScreenType,
  DownloadState,
  MAX_SELECTION_LIMIT_MESSAGE,
  MultiDownloadOptions,
  PopupResponse,
  PopupType,
  ProductDetails,
  ProductDetailsFile,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
import { filter, map, Observable, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-multi-download-toolbar',
  templateUrl: './multi-download-toolbar.component.html',
  styleUrl: './multi-download-toolbar.component.scss',
  standalone: false,
})
export class MultiDownloadToolbarComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild('altchaWidget') altchaWidget: ElementRef;
  @Input() selectedProducts: ProductDetails[];
  @Input() totalResultCount: number;
  @Input() isMaxSelectionReached: boolean;
  @Input() isBasicTreeStucture: boolean;
  @Output() addedToDownloads = new EventEmitter<void>();

  private unsubscribe$ = new Subject<void>();
  isDownloadExpanded: boolean = false;
  isAddDownloadsExpanded: boolean = false;
  multiDownloadOptions = MultiDownloadOptions;
  toastFilesCount: number = 0;
  showToastNotification: boolean = false;
  hideRoutePopup: boolean;
  downloadOption: string;
  applicationVersion?: number;
  isDownloading: boolean;
  downloadProgressPercent: number;
  isDownloadingSingleFile: boolean;
  isCancelingDownload: boolean;
  onlyITMOptionAvailable: boolean;
  onlyRFAOptionAvailable: boolean;
  isAllOptionAvailable: boolean;
  itmSelectedCount: number;
  rfaSelectedCount: number;
  selectionLimitWarning = MAX_SELECTION_LIMIT_MESSAGE;
  challengeUrl: string;
  isAltchaStatusVisible$: Observable<boolean>;
  altchaStatusConfig: AltchaStatusConfig = {
    top: '35px',
    left: '0',
    width: '165px',
    arrowPosition: 'top',
  };

  constructor(
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private popupControlService: PopupControlService,
    private fileDownloadService: DownloadFilesService,
    private challengeService: ChallengeService,
    private altchaVerificationService: AltchaVerificationService
  ) {}

  ngOnChanges({ selectedProducts }: SimpleChanges): void {
    this.updateFileTypeAvailability(selectedProducts.currentValue);
  }

  ngOnInit(): void {
    this.challengeUrl = this.challengeService.getChallengeUrl();
    this.isAltchaStatusVisible$ = this.altchaVerificationService.altchaStatusVisibility.pipe(
      filter(
        (altchaStatusVisibility) =>
          altchaStatusVisibility.screenType === DownloadScreenType.ProductView || !altchaStatusVisibility.screenType
      ),
      map((altchaStatusVisibility) => altchaStatusVisibility.isVisible)
    );

    this.initializeDownloadProcess();
    this.subscribeToHideRoutePopup();
    this.subscribeToRoutePopupDoNotShow();
    this.subscribeToDownloading();
  }

  async download(event: DownloadOptions): Promise<void> {
    const filesCount =
      event.downloadOption === MultiDownloadOptions.ITM ? this.itmSelectedCount : this.rfaSelectedCount;
    this.isDownloadExpanded = false;
    if (event.downloadOption !== MultiDownloadOptions.ALL && filesCount !== this.selectedProducts.length) {
      const userResponse = await this.showConfirmDownloadPopup(event.downloadOption, filesCount);
      if (userResponse === PopupResponse.Download) {
        this.handleDownloadOption(event.downloadOption, event.applicationVersion);
      }
    } else {
      this.handleDownloadOption(event.downloadOption, event.applicationVersion);
    }
  }

  addToDownloads(event: DownloadOptions): void {
    this.downloadOption = event.downloadOption;
    this.applicationVersion = event.applicationVersion;
    this.downloadFilesFacade.addDownloads(
      this.populateSelectedFilesList(this.selectedProducts, event.downloadOption, event.applicationVersion),
      DownloadScreenType.ProductView
    );
    this.isAddDownloadsExpanded = false;
    this.searchFacade.clearSelectedProductsWithFiles();
    this.addedToDownloads.emit();
  }

  cancelDownload(): void {
    this.isCancelingDownload = true;
    this.fileDownloadService.cancelDownload(DownloadScreenType.ProductView);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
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

  get downloadStatusMessage(): string {
    if (this.isCancelingDownload) {
      return 'Cancelling Download...';
    }

    if (this.isDownloadingSingleFile) {
      return 'Downloading File...';
    }

    if (this.downloadProgressPercent > 0) {
      return `Downloading Files... (${this.downloadProgressPercent.toFixed(2)}%)`;
    }

    return 'Downloading Files...';
  }

  private populateSelectedFilesList(
    products: ProductDetails[],
    downloadOption: string,
    applicationVersion?: number
  ): ProductDetailsFile[] {
    const selectedFileTypes = this.getSelectedFileTypes(downloadOption);

    const result: ProductDetailsFile[] = [];

    products.forEach((product) => {
      product.files.forEach((file) => {
        if (downloadOption === MultiDownloadOptions.ALL) {
          if (file.fileType === ProductFileTypeEnum.RFA) {
            result.push(this.createFileDetail(product, ProductFileTypeEnum.RFA, applicationVersion));
          }
          if (file.fileType === ProductFileTypeEnum.ITM) {
            result.push(this.createFileDetail(product, ProductFileTypeEnum.ITM));
          }
        } else {
          if (selectedFileTypes.has(file.fileType)) {
            result.push(
              this.createFileDetail(product, file.fileType, file.fileType === ProductFileTypeEnum.RFA ? applicationVersion : null)
            );
          }
        }
      });
    });

    return result;
  }

  private getSelectedFileTypes(downloadOption: string): Set<string> {
    const selectedFileTypes = new Set<string>();

    switch (downloadOption) {
      case MultiDownloadOptions.RFA:
        selectedFileTypes.add('rfa');
        break;
      case MultiDownloadOptions.ITM:
        selectedFileTypes.add('itm');
        break;
      case MultiDownloadOptions.ALL:
        break;
    }

    return selectedFileTypes;
  }

  private createFileDetail(
    product: ProductDetails,
    fileType: string,
    applicationVersion: number | null = null
  ): ProductDetailsFile {
    return {
      id: `${product.id}${fileType}${applicationVersion ?? ''}`,
      fileName: product.description,
      image: product.files.find(f => f.fileType === fileType).image,
      fileType,
      applicationVersion,
      productId: product.id,
    };
  }

  private subscribeToHideRoutePopup(): void {
    this.popupControlService.hideRoutePopup.pipe(takeUntil(this.unsubscribe$)).subscribe((hideRoutePopup) => {
      this.hideRoutePopup = hideRoutePopup;
    });
  }

  private subscribeToRoutePopupDoNotShow(): void {
    this.downloadFilesFacade.routePopupDoNotShow$.pipe(takeUntil(this.unsubscribe$)).subscribe((routePopupDoNotShow) => {
      this.hideRoutePopup = routePopupDoNotShow;
    });
  }

  private showRouteFolderPopup(): void {
    this.popupControlService.switchPopup(true, PopupType.RouteFolder, DownloadScreenType.ProductView);
  }

  private initializeDownloadProcess(): void {
    this.fileDownloadService.downloadFilesInit.next({
      screenType: DownloadScreenType.ProductView,
      initDownload: false,
    });
    this.fileDownloadService.downloadFilesInit
      .pipe(
        filter((downloadInitState) => downloadInitState.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadInitState) => {
        if (downloadInitState.initDownload) {
          this.fileDownloadService.initDownloadFiles(
            this.populateSelectedFilesList(this.selectedProducts, this.downloadOption, this.applicationVersion),
            DownloadScreenType.ProductView,
            this.altchaWidget,
            this.isBasicTreeStucture
          );
        }
      });
  }

  private subscribeToDownloading(): void {
    this.fileDownloadService.downloading
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadState: DownloadState) => {
        this.isDownloading = downloadState.isDownloading;
        this.isDownloadingSingleFile = downloadState.isDownloadingSingleFile;
        this.isCancelingDownload = downloadState.isCancelingDownload;
        this.downloadProgressPercent = downloadState.progressPercent;
      });
  }

  private updateFileTypeAvailability(selectedProducts: ProductDetails[]): void {
    const result = selectedProducts.reduce(
      (acc, product) => {
        product.files.forEach((file) => {
          if (file.fileType.includes(ProductFileTypeEnum.ITM)) {
            acc.itmCount++;
          }
          if (file.fileType.includes(ProductFileTypeEnum.RFA)) {
            acc.rfaCount++;
          }
        });
        return acc;
      },
      { itmCount: 0, rfaCount: 0 }
    );

    this.itmSelectedCount = result.itmCount;
    this.rfaSelectedCount = result.rfaCount;

    this.onlyITMOptionAvailable = result.itmCount === selectedProducts.length && result.rfaCount === 0;
    this.onlyRFAOptionAvailable = result.rfaCount === selectedProducts.length && result.itmCount === 0;
    this.isAllOptionAvailable = result.itmCount > 0 && result.rfaCount > 0;
  }

  private async showConfirmDownloadPopup(downloadOption: string, filesCount: number): Promise<PopupResponse> {
    this.popupControlService.setConfirmDownloadPopupDescription(
      downloadOption.toUpperCase(),
      filesCount,
      this.selectedProducts.length
    );
    this.popupControlService.switchPopup(true, PopupType.ConfirmDownload);

    return new Promise<PopupResponse>((resolve) => {
      this.popupControlService.popupResponse.subscribe((response) => {
        if (response) {
          resolve(response);
          this.popupControlService.resetPopupResponse();
        }
      });
    });
  }

  private handleDownloadOption(downloadOption: string, applicationVersion?: number): void {
    this.downloadOption = downloadOption;
    this.applicationVersion = applicationVersion;
    if (!this.hideRoutePopup) {
      this.showRouteFolderPopup();
    } else {
      this.triggerFileDownload();
    }
  }

  private triggerFileDownload(): void {
    this.fileDownloadService.downloadFilesInit.next({
      screenType: DownloadScreenType.ProductView,
      initDownload: true,
    });
  }
}
