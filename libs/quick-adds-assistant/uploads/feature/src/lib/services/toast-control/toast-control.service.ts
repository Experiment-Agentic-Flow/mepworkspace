import { Injectable } from '@angular/core';
import { ActionType, ToastConfig, ToastMessage, ToastMode } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Injectable({
  providedIn: 'root',
})
export class ToastControlService {
  constructor() {}

  private getToastMessage(actionType: ActionType): string {
    switch (actionType) {
      case ActionType.Uploading:
        return ToastMessage.Uploading;
      case ActionType.Downloaded:
        return ToastMessage.Downloaded;
      case ActionType.Uploaded:
        return ToastMessage.Uploaded;
      case ActionType.Loading:
        return ToastMessage.FailedToLoad;
      case ActionType.UploadingFailed:
        return ToastMessage.FailedToUpload;
    }
  }

  getSuccessToastConfig(actionType: ActionType, fileName: string): ToastConfig {
    return {
      mode: ToastMode.Success,
      message: this.getToastMessage(actionType),
      fileName,
      icon: '/assets/images/icons/check-circle-icon.svg',
    };
  }

  getInfoToastConfig(actionType: ActionType, fileName: string): ToastConfig {
    return {
      mode: ToastMode.Info,
      message: this.getToastMessage(actionType),
      fileName,
      icon: '/assets/images/icons/info-icon.svg',
    };
  }

  getFailedToastConfig(actionType: ActionType, fileName?: string): ToastConfig {
    return {
      mode: ToastMode.Error,
      fileName,
      message: this.getToastMessage(actionType),
      icon: '/assets/images/icons/error-filled-icon.svg',
    };
  }
}
