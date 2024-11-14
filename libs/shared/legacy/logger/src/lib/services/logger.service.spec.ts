import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';
import { LoggerConfig } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LoggerConfigService } from './logger-config.service';
import { LoggerService } from './logger.service';

describe('LoggerService', () => {
  const loggerConfigService: LoggerConfig = {
    showToasts: true,
    loggerURI: '',
    production: false,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ToastService, { provide: LoggerConfigService, useFactory: () => loggerConfigService }],
    })
  );

  it('should be created', () => {
    const service: LoggerService = TestBed.inject(LoggerService);
    expect(service).toBeTruthy();
  });

  it('should call createToast on save log of type error', inject([LoggerService], (service: LoggerService) => {
    const toastService: ToastService = TestBed.inject(ToastService);
    jest.spyOn(toastService, 'createToast');

    service.saveLog('error', 'mockLog');
    expect(toastService.createToast).toHaveBeenCalled();
  }));

  it('should not call createToast on save log of type success', inject([LoggerService], (service: LoggerService) => {
    const toastService: ToastService = TestBed.inject(ToastService);
    jest.spyOn(toastService, 'createToast');
    service.saveLog('success', 'mockLog');

    expect(toastService.createToast).not.toHaveBeenCalled();
  }));

  it('should return mocked logs when call getLogs()', () => {
    const expectedErrors = [
      {
        id: 'mocklog1',
        type: 'error',
        message: 'Mock Error 1',
      },
      {
        id: 'mocklog2',
        type: 'success',
        message: 'Mock Success 1',
      },
    ];
    const service = TestBed.inject(LoggerService);

    let emits = [];
    service.getLogs().subscribe((data) => {
      data.forEach((item) =>
        emits.push({
          id: item.id,
          type: item.type,
          message: item.message,
        })
      );
    });

    expect(emits).toEqual(expectedErrors);
  });

  it('should call createToast on saveShowMessage when message not null', () => {
    const service = TestBed.inject(LoggerService);
    const toastService: ToastService = TestBed.inject(ToastService);
    jest.spyOn(toastService, 'createToast');

    service.saveShowMessage('type', 'message');

    expect(toastService.createToast).toHaveBeenCalledWith('type: message', 'type');
  });

  it('should not call createToast on saveShowMessage when message is null', () => {
    const service = TestBed.inject(LoggerService);
    const toastService: ToastService = TestBed.inject(ToastService);
    jest.spyOn(toastService, 'createToast');

    service.saveShowMessage('type', null);

    expect(toastService.createToast).not.toHaveBeenCalled();
  });
});
