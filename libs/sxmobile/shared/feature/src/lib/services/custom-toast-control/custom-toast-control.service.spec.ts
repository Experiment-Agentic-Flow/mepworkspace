import { TestBed } from '@angular/core/testing';
import { CustomToastControlService } from './custom-toast-control.service';
import { CustomToastConfig, CustomToastTypesEnum } from '@hcworkspace/sxmobile/shared/model';

describe('CustomToastControlService', () => {
  let service: CustomToastControlService;
  let toastComponentMock: { showToast: jest.Mock; hideToast: jest.Mock };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CustomToastControlService],
    });

    service = TestBed.inject(CustomToastControlService);

    toastComponentMock = {
      showToast: jest.fn(),
      hideToast: jest.fn(),
    };
  });

  it('should register toast component', () => {
    service.registerToast(toastComponentMock);

    expect((service as any).toastComponent).toBe(toastComponentMock);
  });

  it('should call showToast on registered toast component', () => {
    const config: CustomToastConfig = {
      message: 'Test',
      customType: CustomToastTypesEnum.CustomSuccess,
      duration: 1000,
    };

    service.registerToast(toastComponentMock);
    service.showToast(config);

    expect(toastComponentMock.showToast).toHaveBeenCalledWith(config);
  });

  it('should not call showToast if no toast component is registered', () => {
    const config: CustomToastConfig = {
      message: 'Test',
      customType: CustomToastTypesEnum.CustomSuccess,
      duration: 1000,
    };

    service.showToast(config);

    expect(toastComponentMock.showToast).not.toHaveBeenCalled();
  });

  it('should call hideToast on registered toast component', () => {
    service.registerToast(toastComponentMock);
    service.hideToast();

    expect(toastComponentMock.hideToast).toHaveBeenCalled();
  });

  it('should not call hideToast if no toast component is registered', () => {
    service.hideToast();

    expect(toastComponentMock.hideToast).not.toHaveBeenCalled();
  });
});
