import { Injectable } from '@angular/core';
import { ActionType, LinkMessage, ToastConfig, ToastMessage, ToastMode } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class ToastControlService {
  constructor() {}

  private getToastMessage(text: string, downloadedFilesCount: number): string {
    const itemWord = downloadedFilesCount === 1 ? 'item' : 'items';
    const verb = downloadedFilesCount === 1 ? 'has' : 'have'
    return `${itemWord} ${verb} ${text}`;
  }

  getSuccessToastConfig(
    actionType: ActionType,
    downloadedFilesCount: number,
    width: string,
    isUserAuthenticated: boolean
  ): ToastConfig {
    return {
      width: width,
      mode: ToastMode.Success,
      linkMessage: this.getLinkMessage(actionType, isUserAuthenticated),
      filesCount: downloadedFilesCount,
      message: this.getToastMessage(
        actionType === ActionType.Download ? ToastMessage.DownloadHistory : ToastMessage.DownloadList,
        downloadedFilesCount
      ),
      icon: '/assets/images/icons/icon-check.svg',
    };
  }

  getBrowserNotSupportToastConfig(width: string): ToastConfig {
    return {
      width: width,
      mode: ToastMode.Error,
      message: ToastMessage.BrowserNotSupport,
      icon: '/assets/images/icons/error-icon.svg',
    };
  }

  getFailedToastConfig(downloadedFilesCount: number, width: string): ToastConfig {
    return {
      width: width,
      mode: ToastMode.Error,
      linkMessage: null,
      filesCount: downloadedFilesCount,
      message: ToastMessage.DownloadFailed,
      icon: '/assets/images/icons/error-icon.svg',
    };
  }

  private getLinkMessage(actionType: ActionType, isUserAuthenticated: boolean): LinkMessage | null {
    return isUserAuthenticated
      ? actionType === ActionType.Download
        ? LinkMessage.ReviewDownloadHistory
        : LinkMessage.ReviewDownloadList
      : null;
  }
}
