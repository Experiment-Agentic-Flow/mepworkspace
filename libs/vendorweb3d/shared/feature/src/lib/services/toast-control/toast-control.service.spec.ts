import { TestBed } from '@angular/core/testing';
import { ActionType, LinkMessage, ToastConfig, ToastMessage, ToastMode } from '@hcworkspace/vendorweb3d/shared/model';
import { ToastControlService } from './toast-control.service';

describe('ToastControlService', () => {
  let service: ToastControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastControlService],
    });
    service = TestBed.inject(ToastControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSuccessToastConfig', () => {
    it('should return success toast config for Download action when user is authenticated', () => {
      const actionType = ActionType.Download;
      const downloadedFilesCount = 2;
      const isUserAuthenticated = true;
      const width = '560px';

      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Success,
        linkMessage: LinkMessage.ReviewDownloadHistory,
        itemLengthDiff: null,
        filesCount: downloadedFilesCount,
        message: 'items have been downloaded',
        icon: '/assets/images/icons/icon-check.svg',
        altText: 'success icon',
      };

      const result = service.getSuccessToastConfig(actionType, downloadedFilesCount, width, isUserAuthenticated);
      expect(result).toEqual(expectedConfig);
    });

    it('should return success toast config for Download action when user is not authenticated', () => {
      const actionType = ActionType.Download;
      const downloadedFilesCount = 1;
      const isUserAuthenticated = false;
      const width = '560px';

      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Success,
        linkMessage: null,
        itemLengthDiff: null,
        filesCount: downloadedFilesCount,
        message: 'item has been downloaded',
        icon: '/assets/images/icons/icon-check.svg',
        altText: 'success icon',
      };

      const result = service.getSuccessToastConfig(actionType, downloadedFilesCount, width, isUserAuthenticated);
      expect(result).toEqual(expectedConfig);
    });

    it('should return success toast config for AddToDownload action when user is authenticated', () => {
      const actionType = ActionType.AddToDownload;
      const downloadedFilesCount = 3;
      const isUserAuthenticated = true;
      const width = '560px';

      const previousDownloadsListLength = 1;
      const currentDownloadsListLength = 4;

      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Success,
        linkMessage: LinkMessage.ReviewDownloadList,
        itemLengthDiff: null,
        filesCount: downloadedFilesCount,
        message: 'items have been added to the Download List',
        icon: '/assets/images/icons/icon-check.svg',
        altText: 'success icon',
      };

      const result = service.getSuccessToastConfig(
        actionType,
        downloadedFilesCount,
        width,
        isUserAuthenticated,
        previousDownloadsListLength,
        currentDownloadsListLength
      );
      expect(result).toEqual(expectedConfig);
    });

    it('should return success toast config for AddToDownload action when user is not authenticated', () => {
      const actionType = ActionType.AddToDownload;
      const downloadedFilesCount = 1;
      const isUserAuthenticated = false;
      const width = '560px';
      const previousDownloadsListLength = 1;
      const currentDownloadsListLength = 2;

      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Success,
        linkMessage: null,
        itemLengthDiff: null,
        filesCount: downloadedFilesCount,
        message: 'item has been added to the Download List',
        icon: '/assets/images/icons/icon-check.svg',
        altText: 'success icon',
      };

      const result = service.getSuccessToastConfig(
        actionType,
        downloadedFilesCount,
        width,
        isUserAuthenticated,
        previousDownloadsListLength,
        currentDownloadsListLength
      );
      expect(result).toEqual(expectedConfig);
    });

    describe('getSuccessToastConfig with AddToDownload variations', () => {
      it('should handle plural items added to the Download List', () => {
        const actionType = ActionType.AddToDownload;
        const downloadedFilesCount = 3;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 2;
        const currentDownloadsListLength = 5;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: null,
          filesCount: downloadedFilesCount,
          message: 'items have been added to the Download List',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });

      it('should handle single item added to the Download List', () => {
        const actionType = ActionType.AddToDownload;
        const downloadedFilesCount = 1;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 2;
        const currentDownloadsListLength = 3;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: null,
          filesCount: downloadedFilesCount,
          message: 'item has been added to the Download List',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });
    });

    describe('getSuccessToastConfig with AddToDownload2 variations', () => {
      it('should handle plural items added and plural item already in list', () => {
        const actionType = ActionType.AddToDownload; // turns into AddToDownload2 in getToastMessage()
        const downloadedFilesCount = 4;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 2;
        const currentDownloadsListLength = 4;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: 2,
          filesCount: downloadedFilesCount,
          message: 'items have been added to the Download List, | items were already in the list',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });

      it('should handle singular item added and singular item already in list', () => {
        const actionType = ActionType.AddToDownload;
        const downloadedFilesCount = 2;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 1;
        const currentDownloadsListLength = 2;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: 1,
          filesCount: downloadedFilesCount,
          message: 'item has been added to the Download List, | item was already in the list',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });

      it('should handle plural items added and singular item already in list', () => {
        const actionType = ActionType.AddToDownload;
        const downloadedFilesCount = 3;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 1;
        const currentDownloadsListLength = 3;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: 2,
          filesCount: downloadedFilesCount,
          message: 'items have been added to the Download List, | item was already in the list',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });

      it('should handle singular item added and plural items already in list', () => {
        const actionType = ActionType.AddToDownload;
        const downloadedFilesCount = 5;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 4;
        const currentDownloadsListLength = 5;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: 1,
          filesCount: downloadedFilesCount,
          message: 'item has been added to the Download List, | items were already in the list',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });
    });

    describe('getSuccessToastConfig with AddToDownload3 variations', () => {
      it('should handle plural items already in Download List', () => {
        const actionType = ActionType.AddToDownload; // turns into AddToDownload3 in getToastMessage()
        const downloadedFilesCount = 4;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 4;
        const currentDownloadsListLength = 4;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: null,
          filesCount: downloadedFilesCount,
          message: 'items were already added to the Download List',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });

      it('should handle single item already in Download List', () => {
        const actionType = ActionType.AddToDownload; // turns into AddToDownload3 in getToastMessage()
        const downloadedFilesCount = 1;
        const isUserAuthenticated = true;
        const width = '560px';
        const previousDownloadsListLength = 4;
        const currentDownloadsListLength = 4;

        const expectedConfig: ToastConfig = {
          width,
          mode: ToastMode.Success,
          linkMessage: LinkMessage.ReviewDownloadList,
          itemLengthDiff: null,
          filesCount: downloadedFilesCount,
          message: 'item was already added to the Download List',
          icon: '/assets/images/icons/icon-check.svg',
          altText: 'success icon',
        };

        const result = service.getSuccessToastConfig(
          actionType,
          downloadedFilesCount,
          width,
          isUserAuthenticated,
          previousDownloadsListLength,
          currentDownloadsListLength
        );
        expect(result).toEqual(expectedConfig);
      });
    });

    it('should return success toast config for ReportFittingIssue action when user is authenticated', () => {
      const actionType = ActionType.ReportFittingIssue;
      const downloadedFilesCount = null;
      const isUserAuthenticated = true;
      const width = '560px';
      const itemLengthDiff = null;

      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Success,
        linkMessage: LinkMessage.ReviewRequestStatus,
        itemLengthDiff: itemLengthDiff,
        filesCount: downloadedFilesCount,
        message: 'Issue report submitted successfully',
        icon: '/assets/images/icons/icon-check.svg',
        altText: 'success icon',
      };

      const result = service.getSuccessToastConfig(actionType, downloadedFilesCount, width, isUserAuthenticated);
      expect(result).toEqual(expectedConfig);
    });
  });

  describe('getBrowserNotSupportToastConfig', () => {
    it('should return browser not support toast config', () => {
      const width = '560px';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        message: ToastMessage.BrowserNotSupport,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getBrowserNotSupportToastConfig(width);
      expect(result).toEqual(expectedConfig);
    });
  });

  describe('getFailedToastConfig', () => {
    it('should return failed toast config with failedFilesCount greater than 1 and no custom message', () => {
      const failedFilesCount = 3;
      const width = '560px';
      const message = '';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        linkMessage: null,
        filesCount: failedFilesCount,
        message: 'items have ' + ToastMessage.DownloadFailed,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getFailedToastConfig(failedFilesCount, message, width);
      expect(result).toEqual(expectedConfig);
    });

    it('should return failed toast config with failedFilesCount equal to 1 and no custom message', () => {
      const failedFilesCount = 1;
      const width = '560px';
      const message = '';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        linkMessage: null,
        filesCount: failedFilesCount,
        message: 'item has ' + ToastMessage.DownloadFailed,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getFailedToastConfig(failedFilesCount, message, width);
      expect(result).toEqual(expectedConfig);
    });

    it('should return failed toast config with failedFilesCount equal to 0 and no custom message', () => {
      const failedFilesCount = 0;
      const width = '560px';
      const message = '';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        linkMessage: null,
        filesCount: failedFilesCount,
        message: 'Items have ' + ToastMessage.DownloadFailed,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getFailedToastConfig(failedFilesCount, message, width);
      expect(result).toEqual(expectedConfig);
    });

    it('should handle negative failedFilesCount gracefully and no custom message', () => {
      const failedFilesCount = -2;
      const width = '560px';
      const message = '';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        linkMessage: null,
        filesCount: failedFilesCount,
        message: 'items have ' + ToastMessage.DownloadFailed,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getFailedToastConfig(failedFilesCount, message, width);
      expect(result).toEqual(expectedConfig);
    });

    it('should handle null failedFilesCount as 0 and no custom message', () => {
      const failedFilesCount = null;
      const width = '560px';
      const message = '';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        linkMessage: null,
        filesCount: failedFilesCount,
        message: 'Items have ' + ToastMessage.DownloadFailed,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getFailedToastConfig(failedFilesCount, message, width);
      expect(result).toEqual(expectedConfig);
    });

    it('should use the custom message if provided', () => {
      const failedFilesCount = 2;
      const width = '560px';
      const message = 'Custom error message';
      const expectedConfig: ToastConfig = {
        width,
        mode: ToastMode.Error,
        linkMessage: null,
        filesCount: failedFilesCount,
        message,
        icon: '/assets/images/icons/error-icon.svg',
        altText: 'error icon',
      };

      const result = service.getFailedToastConfig(failedFilesCount, message, width);
      expect(result).toEqual(expectedConfig);
    });
  });

  describe('getLinkMessage', () => {
    it('should return ReviewDownloadList when action is Download and user is authenticated', () => {
      const actionType = ActionType.Download;
      const isUserAuthenticated = true;

      const result = service['getLinkMessage'](actionType, isUserAuthenticated);
      expect(result).toEqual(LinkMessage.ReviewDownloadHistory);
    });

    it('should return ReviewDownloadHistory when action is AddToDownload and user is authenticated', () => {
      const actionType = ActionType.AddToDownload;
      const isUserAuthenticated = true;

      const result = service['getLinkMessage'](actionType, isUserAuthenticated);
      expect(result).toEqual(LinkMessage.ReviewDownloadList);
    });

    it('should return ReviewRequestStatus when action is ReportFittingIssue and user is authenticated', () => {
      const actionType = ActionType.ReportFittingIssue;
      const isUserAuthenticated = true;

      const result = service['getLinkMessage'](actionType, isUserAuthenticated);
      expect(result).toEqual(LinkMessage.ReviewRequestStatus);
    });

    it('should return null when user is not authenticated', () => {
      const actionType = ActionType.Download;
      const isUserAuthenticated = false;

      const result = service['getLinkMessage'](actionType, isUserAuthenticated);
      expect(result).toBeNull();
    });
  });
});
