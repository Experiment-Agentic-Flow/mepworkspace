import { TestBed } from '@angular/core/testing';
import { ToastControlService } from './toast-control.service';
import { ActionType, ToastConfig, ToastMessage, ToastMode } from '@hcworkspace/quick-adds-assistant/uploads/model';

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
    it('should return success toast config for Downloaded action', () => {
      const actionType = ActionType.Downloaded;
      const fileName = 'test.csv';

      const expectedConfig: ToastConfig = {
        mode: ToastMode.Success,
        fileName,
        message: ToastMessage.Downloaded,
        icon: '/assets/images/icons/check-circle-icon.svg',
      };

      const result = service.getSuccessToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });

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

    it('should return success toast config for Paused action', () => {
      const actionType = ActionType.Paused;
      const fileName = 'test.csv';

      const expectedConfig: ToastConfig = {
        mode: ToastMode.Success,
        fileName,
        message: ToastMessage.Paused,
        icon: '/assets/images/icons/check-circle-icon.svg',
      };

      const result = service.getSuccessToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });

    it('should return success toast config for Cancelled action', () => {
      const actionType = ActionType.Cancelled;
      const fileName = 'test.csv';

      const expectedConfig: ToastConfig = {
        mode: ToastMode.Success,
        fileName,
        message: ToastMessage.Cancelled,
        icon: '/assets/images/icons/check-circle-icon.svg',
      };

      const result = service.getSuccessToastConfig(actionType, fileName);
      expect(result).toEqual(expectedConfig);
    });

    it('should return success toast config for DeleteTrainingData action', () => {
      const actionType = ActionType.DeleteTrainingData;
      const fileName = 'test.csv';

      const expectedConfig: ToastConfig = {
        mode: ToastMode.Success,
        fileName,
        message: ToastMessage.DeleteTrainingData,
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
  });
});
