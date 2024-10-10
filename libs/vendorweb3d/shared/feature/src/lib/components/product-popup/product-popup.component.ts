import { Component, OnDestroy, OnInit } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType, ProductCore, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, Subject, takeUntil } from 'rxjs';
import { files } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-product-popup',
  templateUrl: './product-popup.component.html',
  styleUrl: './product-popup.component.scss',
})
export class ProductPopupComponent implements OnInit {
  showPopup$: Observable<boolean>;
  product$: Observable<ProductCore>;
  files: ProductFile[] = files;
  selectedFiles: ProductFile[] = [];
  addedFiles: ProductFile[] = [];
  isVisibleToast: boolean = false;

  constructor(
    private popupControlService: PopupControlService,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit(): void {
    this.initPopup();
    this.initProduct();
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

  setSelectedFiles(event: ProductFile[]): void {
    this.selectedFiles = event;
  }

  addToDownloadList(): void {
    this.isVisibleToast = true;
    this.addedFiles = this.selectedFiles;
    this.searchFacade.addDownloads(this.selectedFiles);
    this.selectedFiles = [];
  }

  reviewDownloadList(): void {
    this.popupControlService.switchPopup(false, PopupType.Product);
    this.popupControlService.setData(null);
    this.popupControlService.switchPopup(true, PopupType.Downloads);
    this.resetPopupData();
  }

  resetPopupData(): void {
    this.selectedFiles = [];
    this.isVisibleToast = false;
  }
}
