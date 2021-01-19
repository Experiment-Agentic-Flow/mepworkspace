/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { SystemManagerRequestController } from '../system-manager-controllers/system-manager-request.controller';
import { SystemManagerRequestControllerMock } from '../system-manager-controllers/system-manager.controllers.mocks';

import { WindowHandlerService } from './window-handler.service';

describe('WindowHandlerService', () => {
  let service: WindowHandlerService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: SystemManagerRequestController, useClass: SystemManagerRequestControllerMock }]
    });
    service = TestBed.inject(WindowHandlerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('closeWindow', () => {
    const spy = spyOn((service as any).controller, 'closeWindow');
    service.closeWindow('test');
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
