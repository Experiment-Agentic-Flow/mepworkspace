import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PopupType, ProductCore } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class PopupControlService {
  showProductPopup = new BehaviorSubject<boolean>(false);
  showDownloadHistoryPopup = new BehaviorSubject<boolean>(false);
  showDownloadListPopup = new BehaviorSubject<boolean>(false);
  showSignInPopup = new BehaviorSubject<boolean>(false);
  showRouteFolderPopup = new BehaviorSubject<boolean>(false);
  data = new BehaviorSubject<ProductCore>(null);

  switchPopup(value: boolean, popupType: string) {
    switch (popupType) {
      case PopupType.Product:
        this.showProductPopup.next(value);
        break;
      case PopupType.DownloadList:
        this.showDownloadListPopup.next(value);
        break;
      case PopupType.DownloadHistory:
        this.showDownloadHistoryPopup.next(value);
        break;
      case PopupType.SignIn:
        this.showSignInPopup.next(value);
        break;
      case PopupType.RouteFolder:
        this.showRouteFolderPopup.next(value);
        break;
    }
  }

  setData(data: ProductCore) {
    this.data.next(data);
  }
}
