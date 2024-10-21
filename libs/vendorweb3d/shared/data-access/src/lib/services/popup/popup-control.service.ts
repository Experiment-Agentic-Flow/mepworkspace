import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PopupType, ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class PopupControlService {
  showProductPopup = new BehaviorSubject<boolean>(false);
  showDownloadsPopup = new BehaviorSubject<boolean>(false);
  showSignInPopup = new BehaviorSubject<boolean>(false);
  showRouteFolderPopup = new BehaviorSubject<boolean>(false);
  showDisclaimerPopup = new BehaviorSubject<boolean>(false);
  data = new BehaviorSubject<ProductDetails>(null);

  switchPopup(value: boolean, popupType: string) {
    switch (popupType) {
      case PopupType.Product:
        this.showProductPopup.next(value);
        break;
      case PopupType.Downloads:
        this.showDownloadsPopup.next(value);
        break;
      case PopupType.SignIn:
        this.showSignInPopup.next(value);
        break;
      case PopupType.RouteFolder:
        this.showRouteFolderPopup.next(value);
        break;
      case PopupType.Disclaimer:
        this.showDisclaimerPopup.next(value);
        break;
    }
  }

  setData(data: ProductDetails) {
    this.data.next(data);
  }
}
