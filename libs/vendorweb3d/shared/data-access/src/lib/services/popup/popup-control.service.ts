import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ProductCore } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class PopupControlService {
  showPopup = new BehaviorSubject<boolean>(false);
  data = new BehaviorSubject<ProductCore>(null);

  switchPopup(value: boolean) {
    this.showPopup.next(value);
  }

  setData(data: ProductCore) {
    this.data.next(data);
  }
}
