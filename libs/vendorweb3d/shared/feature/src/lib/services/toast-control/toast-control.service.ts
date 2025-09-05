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

  private getToastMessage(
    actionType: ActionType,
    downloadedFilesCount: number,
    previousDownloadsListLength?: number,
    currentDownloadsListLength?: number
  ): { message: string; itemLengthDiff: number } {
    
    let itemLengthDiff: number = null;
    let itemWord, itemWord2: string;
    let verb, verb2: string;
    let message: string;

    if (actionType === ActionType.AddToDownload && currentDownloadsListLength) {
      if (currentDownloadsListLength > previousDownloadsListLength) {
        itemLengthDiff = currentDownloadsListLength - previousDownloadsListLength;
        itemWord = itemLengthDiff === 1 ? 'item' : 'items';
        verb = itemLengthDiff === 1 ? 'has' : 'have';

        if (itemLengthDiff === downloadedFilesCount) {
          // CASE 1: All selected item(s) were new to the Download List and were added.
          itemLengthDiff = null;
          actionType = ActionType.AddToDownload;
        } else {
          // CASE 2: Some selected items were added and some were already in the Download List.
          itemWord2 = downloadedFilesCount - itemLengthDiff === 1 ? 'item' : 'items';
          verb2 = downloadedFilesCount - itemLengthDiff === 1 ? 'was' : 'were';
          actionType = ActionType.AddToDownload2;
        }
      } else {
        // CASE 3: All selected item(s) are already in Download List
        itemWord = downloadedFilesCount === 1 ? 'item' : 'items';
        verb = downloadedFilesCount === 1 ? 'was' : 'were';
        actionType = ActionType.AddToDownload3;
      }
    } else{
      itemWord = downloadedFilesCount === 1 ? 'item' : 'items';
      verb = downloadedFilesCount === 1 ? 'has' : 'have';
    }

    switch (actionType) {
      case ActionType.Download:
        message = `${itemWord} ${verb} ${ToastMessage.DownloadHistory}`;
        return { message, itemLengthDiff };
      case ActionType.AddToDownload:
        message = `${itemWord} ${verb} ${ToastMessage.DownloadList}`;
        return { message, itemLengthDiff };
      case ActionType.AddToDownload2:
        message = `${itemWord} ${verb} ${ToastMessage.DownloadList2_p1} ${itemWord2} ${verb2} ${ToastMessage.DownloadList2_p2}`;
        return { message, itemLengthDiff };
      case ActionType.AddToDownload3:
        message = `${itemWord} ${verb} ${ToastMessage.DownloadList3}`;
        return { message, itemLengthDiff };
      case ActionType.ReportFittingIssue:
        message = ToastMessage.ReportIssue;
        return { message, itemLengthDiff };
    }
  }

  getSuccessToastConfig(
    actionType: ActionType,
    downloadedFilesCount: number,
    width: string,
    isUserAuthenticated: boolean,
    previousDownloadsListLength?: number,
    currentDownloadsListLength?: number
  ): ToastConfig {
    const { message, itemLengthDiff } = this.getToastMessage(
      actionType,
      downloadedFilesCount,
      previousDownloadsListLength,
      currentDownloadsListLength
    );
    return {
      width: width,
      mode: ToastMode.Success,
      linkMessage: this.getLinkMessage(actionType, isUserAuthenticated),
      filesCount: downloadedFilesCount,
      itemLengthDiff: itemLengthDiff,
      message: message,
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
      message:
        message ||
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
