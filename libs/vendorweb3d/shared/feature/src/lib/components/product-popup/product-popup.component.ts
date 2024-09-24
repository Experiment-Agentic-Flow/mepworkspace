import { Component, OnInit } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupActionsConfig, PopupType, ProductCore, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';
import { files } from '@hcworkspace/vendorweb3d/shared/model';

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
  buttonConfig: PopupActionsConfig = {
    icon: '/assets/images/icons/list-alt-add-24.svg',
    text: 'Add to Download List',
  };
  popupTitleType: string = PopupType.Product;

  constructor(private PopupControlService: PopupControlService) {}

  ngOnInit() {
    this.initPopup();
    this.initProduct();
  }

  private initPopup() {
    this.showPopup$ = this.PopupControlService.showProductPopup;
  }

  private initProduct() {
    this.product$ = this.PopupControlService.data;
  }

  handlePopupHiding() {
    this.PopupControlService.switchPopup(false, PopupType.Product);
    this.PopupControlService.setData(null);
  }

  setSelectedFiles(event: ProductFile[]) {
    this.selectedFiles = event;
  }
}
