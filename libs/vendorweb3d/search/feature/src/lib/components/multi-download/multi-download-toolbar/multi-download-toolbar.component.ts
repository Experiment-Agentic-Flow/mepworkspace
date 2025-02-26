import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MultiDownloadOptions } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import {
  DownloadScreenType,
  DownloadState,
  PopupType,
  Product,
  ProductDetailsFile,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
import { filter, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-multi-download-toolbar',
  templateUrl: './multi-download-toolbar.component.html',
  styleUrl: './multi-download-toolbar.component.scss',
  standalone: false,
})
export class MultiDownloadToolbarComponent implements OnInit, OnDestroy, OnChanges {
  @Input() selectedProducts: Product[];
  @Input() totalResultCount: number;
  @Output() addedToDownloads = new EventEmitter<void>();

  private unsubscribe$ = new Subject<void>();
  isDownloadExpanded: boolean = false;
  isAddDownloadsExpanded: boolean = false;
  multiDownloadOptions = MultiDownloadOptions;
  toastFilesCount: number = 0;
  showToastNotification: boolean = false;
  hideRoutePopup: boolean;
  downloadOption: string;
  isDownloading: boolean;
  onlyITMOptionAvailable: boolean;
  onlyRFAOptionAvailable: boolean;
  isAllOptionAvailable: boolean;

  constructor(
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    private searchFacade: Vendorweb3dSearchFacade,
    private popupControlService: PopupControlService,
    private fileDownloadService: DownloadFilesService
  ) {}

  ngOnChanges({ selectedProducts }: SimpleChanges): void {
    this.updateFileTypeAvailability(selectedProducts.currentValue);
  }

  ngOnInit(): void {
    this.initializeDownloadProcess();
    this.subscribeToHideRoutePopup();
    this.subscribeToDownloading();
  }

  download(downloadOption: string): void {
    this.isDownloadExpanded = false;
    this.downloadOption = downloadOption;
    if (!this.hideRoutePopup) {
      this.showRouteFolderPopup();
    } else {
      this.fileDownloadService.downloadFilesInit.next({
        screenType: DownloadScreenType.ProductView,
        initDownload: true,
      });
    }
  }

  addToDownloads(downloadOption: string): void {
    this.downloadOption = downloadOption;
    this.downloadFilesFacade.addDownloads(
      this.populateSelectedFilesList(this.selectedProducts, downloadOption),
      DownloadScreenType.ProductView
    );
    this.isAddDownloadsExpanded = false;
    this.searchFacade.clearSelectedProductsWithFiles();
    this.addedToDownloads.emit();
  }

  cancelDownloading(): void {
    this.fileDownloadService.stopDownloading();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private populateSelectedFilesList(product: Product[], downloadOption: string): ProductDetailsFile[] {
    const selectedFileTypes = this.getSelectedFileTypes(downloadOption);

    const result: ProductDetailsFile[] = [];

    product.forEach((file) => {
      if (downloadOption === MultiDownloadOptions.ALL) {
        if (file.fileTypes.includes(ProductFileTypeEnum.RFA)) {
          result.push(this.createFileDetail(file, ProductFileTypeEnum.RFA));
        }
        if (file.fileTypes.includes(ProductFileTypeEnum.ITM)) {
          result.push(this.createFileDetail(file, ProductFileTypeEnum.ITM));
        }
      } else {
        file.fileTypes.forEach((fileType) => {
          if (selectedFileTypes.has(fileType)) {
            result.push(this.createFileDetail(file, fileType));
          }
        });
      }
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

  private createFileDetail(file: Product, fileType: string): ProductDetailsFile {
    return {
      id: `${file.id}${fileType}`,
      fileName: file.description,
      image: file.image,
      fileType,
      productId: file.id,
    };
  }

  private subscribeToHideRoutePopup(): void {
    this.popupControlService.hideRoutePopup.pipe(takeUntil(this.unsubscribe$)).subscribe((hideRoutePopup) => {
      this.hideRoutePopup = hideRoutePopup;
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
            this.populateSelectedFilesList(this.selectedProducts, this.downloadOption),
            DownloadScreenType.ProductView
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
      });
  }

  private updateFileTypeAvailability(selectedProducts: Product[]): void {
    const result = selectedProducts.reduce(
      (acc, product) => {
        if (!product.fileTypes.every((type) => type === ProductFileTypeEnum.ITM)) {
          acc.onlyITM = false;
        }
        if (!product.fileTypes.every((type) => type === ProductFileTypeEnum.RFA)) {
          acc.onlyRFA = false;
        }
        return acc;
      },
      { onlyITM: true, onlyRFA: true }
    );

    console.log('hey')

    this.onlyITMOptionAvailable = result.onlyITM;
    this.onlyRFAOptionAvailable = result.onlyRFA;
    this.isAllOptionAvailable = !result.onlyITM && !result.onlyRFA;
  }
}
