import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PopupTypes } from '../enums/popup-types.enum';

@Injectable({
  providedIn: 'root',
})
export class PopupControlService {
  showProjectPopup = new BehaviorSubject<boolean>(false);
  showInfoPopup = new BehaviorSubject<boolean>(false);
  showFiltersPopup = new BehaviorSubject<boolean>(false);
  showProductPopup = new BehaviorSubject<boolean>(false);
  showQuickSearchPopup = new BehaviorSubject<boolean>(false);
  showPurchaseListPopup = new BehaviorSubject<boolean>(false);
  showIndustrySwitcherPopup = new BehaviorSubject<boolean>(false);

  switchPopup(value: boolean, popupType: string) {
    switch (popupType) {
      case PopupTypes.Project:
        this.showProjectPopup.next(value);
        break;
      case PopupTypes.Info:
        this.showInfoPopup.next(value);
        break;
      case PopupTypes.Filters:
        this.showFiltersPopup.next(value);
        break;
      case PopupTypes.Product:
        this.showProductPopup.next(value);
        break;
      case PopupTypes.QuickSearch:
        this.showQuickSearchPopup.next(value);
        break;
      case PopupTypes.PurchaseList:
        this.showPurchaseListPopup.next(value);
        break;
      case PopupTypes.IndustrySwitcher:
        this.showIndustrySwitcherPopup.next(value);
        break;
    }
  }
}
