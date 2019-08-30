import { TestBed, inject } from '@angular/core/testing';

import { LoggerService } from './logger.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { LoggerConfigService } from './logger-config.service';
import { ToastService } from '@hcworkspace/utils-common';

describe('LoggerService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers:[
      ToastService,
      {provide: LoggerConfigService, useValue: {}}
    ]

  }));

  it('should be created', () => {
    const service: LoggerService = TestBed.get(LoggerService);
    expect(service).toBeTruthy();
  });

  xit('should call createToast on save log of type error', inject([LoggerService], (service: LoggerService) => {
    const toastService: ToastService = TestBed.get(ToastService);
    spyOn(toastService, 'createToast');


    service.saveLog('error', 'mockLog');

    expect(toastService.createToast).toHaveBeenCalled();

  }));

  it('should not call createToast on save log of type success', inject([LoggerService], (service: LoggerService) => {
    const toastService: ToastService = TestBed.get(ToastService);
    spyOn(toastService, 'createToast');


    service.saveLog('success', 'mockLog');

    expect(toastService.createToast).not.toHaveBeenCalled();

  }));

});
