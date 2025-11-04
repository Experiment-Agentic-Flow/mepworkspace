import { TestBed } from '@angular/core/testing';
import { ToastControlService } from './toast-control.service';
import { ActionType, ToastConfig, ToastMessage, ToastMode } from '@hcworkspace/materials-gpt/feedme/model';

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
    it('should return success toast config for Uploaded action', () => {
      const actionType = ActionType.Uploaded;
      const fileName = 'test.csv';

      const expectedConfig: ToastConfig = {
        mode: ToastMode.Success,
        fileName,
        message: ToastMessage.Uploaded,
        icon: '/assets/images/icons/check-circle-icon.svg',
      };

      const result = service.getSuccessToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });

    it('should return success toast config for Deleted action', () => {
      const actionType = ActionType.Deleted;
      const fileName = 'test.csv';

      const expectedConfig: ToastConfig = {
        mode: ToastMode.Success,
        fileName,
        message: ToastMessage.Deleted,
        icon: '/assets/images/icons/check-circle-icon.svg',
      };

      const result = service.getSuccessToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });
  });

  describe('getInfoToastConfig', () => {
    it('should return success toast config for Uploading action', () => {
      const actionType = ActionType.Uploading;
      const fileName = 'test.csv';
      const expectedConfig: ToastConfig = {
        mode: ToastMode.Info,
        fileName,
        message: ToastMessage.Uploading,
        icon: '/assets/images/icons/info-icon.svg',
      };

      const result = service.getInfoToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });
  });

  describe('getFailedToastConfig', () => {
    it('should return failed toast config', () => {
      const actionType = ActionType.Loading;
      const fileName = 'test.csv';
      const expectedConfig: ToastConfig = {
        mode: ToastMode.Error,
        fileName,
        message: ToastMessage.FailedToLoad,
        icon: '/assets/images/icons/error-filled-icon.svg',
      };

      const result = service.getFailedToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });
     it('should return failed toast config', () => {
      const actionType = ActionType.UploadingFailed;
      const fileName = 'test.csv';
      const expectedConfig: ToastConfig = {
        mode: ToastMode.Error,
        fileName,
        message: ToastMessage.FailedToUpload,
        icon: '/assets/images/icons/error-filled-icon.svg',
      };

      const result = service.getFailedToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });
  });
});
