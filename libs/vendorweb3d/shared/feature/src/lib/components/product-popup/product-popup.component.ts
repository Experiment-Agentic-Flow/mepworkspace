import { Component, OnInit } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { ProductCore, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Subject, takeUntil } from 'rxjs';
import { files } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-product-popup',
  templateUrl: './product-popup.component.html',
  styleUrl: './product-popup.component.scss',
})
export class ProductPopupComponent implements OnInit {
  private unsubscribe$ = new Subject<void>();
  showPopup: boolean;
  product: ProductCore;
  files: ProductFile[] = files;
  constructor(private popupControlService: PopupControlService) {}

  ngOnInit() {
    this.initPopup();
    this.initProduct();
  }

  private initPopup() {
    this.popupControlService.showPopup.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.showPopup = value;
    });
  }

  private initProduct() {
    this.popupControlService.data.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.product = value;
    });
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false);
    this.popupControlService.setData(null);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
