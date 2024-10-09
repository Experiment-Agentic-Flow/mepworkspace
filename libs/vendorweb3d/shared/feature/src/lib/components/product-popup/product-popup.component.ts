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
export class ProductPopupComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  showPopup: boolean;
  product$: Observable<ProductCore>;
  files: ProductFile[] = files;
  selectedFiles: ProductFile[] = [];
  addedFiles: ProductFile[] = [];
  isVisibleToast: boolean = false;
  calculatedHeight: string;

  constructor(
    private popupControlService: PopupControlService,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit() {
    this.initPopup();
    this.initProduct();
  }

  private initPopup() {
    this.popupControlService.showProductPopup.pipe(takeUntil(this.unsubscribe$)).subscribe((showPopup) => {
      this.showPopup = showPopup;
      this.calculateHeight();
    });
  }

  private initProduct() {
    this.product$ = this.popupControlService.data;
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.Product);
    this.popupControlService.setData(null);
    this.selectedFiles = [];
    this.isVisibleToast = false;
  }

  setSelectedFiles(event: ProductFile[]) {
    this.selectedFiles = event;
  }

  addToDownloadList() {
    this.isVisibleToast = true;
    this.addedFiles = this.selectedFiles;
    this.selectedFiles = [];
    this.searchFacade.addDownloads(this.selectedFiles);
    this.calculateHeight();
  }

  reviewDownloadList() {
    this.popupControlService.switchPopup(false, PopupType.Product);
    this.popupControlService.setData(null);
    this.popupControlService.switchPopup(true, PopupType.Downloads);
    this.selectedFiles = [];
    this.isVisibleToast = false;
  }

  calculateHeight() {
    const headerHeight = 164;
    const actionHeight = 134;
    const toastHeight = this.isVisibleToast ? 48 : 0;

    this.calculatedHeight = (window.innerHeight - (headerHeight + actionHeight + toastHeight)).toString();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
