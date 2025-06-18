import { Injectable } from '@angular/core';
import { CustomToastConfig } from '@hcworkspace/sxmobile/shared/model';

@Injectable({
  providedIn: 'root',
})
export class CustomToastControlService {
  private toastComponent: any;

  registerToast(toast: any) {
    this.toastComponent = toast;
  }

  showToast(config: CustomToastConfig) {
    if (this.toastComponent) {
      this.toastComponent.showToast(config);
    }
  }

  hideToast() {
    if (this.toastComponent) {
      this.toastComponent.hideToast();
    }
  }
}
