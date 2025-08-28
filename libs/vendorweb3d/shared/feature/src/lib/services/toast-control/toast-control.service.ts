import { Injectable } from '@angular/core';
import {
  ActionType,
  LinkMessage,
  MAX_SELECTION_LIMIT_MESSAGE,
  ToastConfig,
  ToastMessage,
  ToastMode,
} from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class ToastControlService {
  constructor() {}

  private getToastMessage(actionType: ActionType, downloadedFilesCount: number): string {
    const itemWord = downloadedFilesCount === 1 ? 'item' : 'items';
    const verb = downloadedFilesCount === 1 ? 'has' : 'have';

    switch (actionType) {
      case ActionType.Download:
        return `${itemWord} ${verb} ${ToastMessage.DownloadHistory}`;
      case ActionType.AddToDownload:
        return `${itemWord} ${verb} ${ToastMessage.DownloadList}`;
      case ActionType.ReportFittingIssue:
        return ToastMessage.ReportIssue;
    }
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
      message: this.getToastMessage(actionType, downloadedFilesCount),
      icon: '/assets/images/icons/icon-check.svg',
      altText: 'success icon',
    };
  }

  getBrowserNotSupportToastConfig(width: string): ToastConfig {
    return {
      width: width,
      mode: ToastMode.Error,
      message: ToastMessage.BrowserNotSupport,
      icon: '/assets/images/icons/error-icon.svg',
      altText: 'error icon',
    };
  }

  getFailedToastConfig(failedFilesCount: number, message: string, width: string): ToastConfig {
    return {
      width: width,
      mode: ToastMode.Error,
      linkMessage: null,
      filesCount: failedFilesCount,
      message: message ||
      (!failedFilesCount || failedFilesCount === 0
        ? 'Items have ' + ToastMessage.DownloadFailed
        : (failedFilesCount === 1 ? 'item has' : 'items have') + ' ' + ToastMessage.DownloadFailed),
      icon: '/assets/images/icons/error-icon.svg',
      altText: 'error icon',
    };
  }

  getSelectionWarningToastConfig(): ToastConfig {
    return {
      mode: ToastMode.Warning,
      message: MAX_SELECTION_LIMIT_MESSAGE,
      width: '510px',
      icon: '/assets/images/icons/alert-icon.svg',
      altText: 'warning icon',
    };
  }

  private getLinkMessage(actionType: ActionType, isUserAuthenticated: boolean): LinkMessage | null {
    if (!isUserAuthenticated) {
      return null;
    }

    switch (actionType) {
      case ActionType.Download:
        return LinkMessage.ReviewDownloadHistory;
      case ActionType.AddToDownload:
        return LinkMessage.ReviewDownloadList;
      case ActionType.ReportFittingIssue:
        return LinkMessage.ReviewRequestStatus;
    }
  }
}
