import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  PopupDescription,
  PopupResponse,
  PopupType,
  ProductDetails,
  PopupState,
} from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class PopupControlService {
  showProductPopup = new BehaviorSubject<boolean>(false);
  showDownloadsPopup = new BehaviorSubject<boolean>(false);
  showSignInPopup = new BehaviorSubject<boolean>(false);
  showRouteFolderPopup = new BehaviorSubject<PopupState>({ screenType: '', visible: false });
  showDisclaimerPopup = new BehaviorSubject<boolean>(false);
  showGuestPopup = new BehaviorSubject<boolean>(false);
  showFileReplacePopup = new BehaviorSubject<boolean>(false);
  data = new BehaviorSubject<ProductDetails>(null);
  hideRoutePopup = new BehaviorSubject<boolean>(false);
  popupResponse = new BehaviorSubject<PopupResponse>(null);
  popupDescription = new BehaviorSubject<PopupDescription>(null);

  switchPopup(value: boolean, popupType: string, screenType?: string) {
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
        this.showRouteFolderPopup.next({ screenType, visible: value });
        break;
      case PopupType.Disclaimer:
        this.showDisclaimerPopup.next(value);
        break;
      case PopupType.Guest:
        this.showGuestPopup.next(value);
        break;
      case PopupType.Replace:
        this.showFileReplacePopup.next(value);
        break;
    }
  }

  setData(data: ProductDetails) {
    this.data.next(data);
  }

  setHideRoutePopup(value: boolean) {
    this.hideRoutePopup.next(value);
  }

  setPopupResponse(response: PopupResponse) {
    this.popupResponse.next(response);
  }

  setPopupDescription(fileName: string, fileCount: number) {
    this.popupDescription.next({ fileName, fileCount });
  }

  resetPopupResponse() {
    this.popupResponse.next(null);
  }
}
