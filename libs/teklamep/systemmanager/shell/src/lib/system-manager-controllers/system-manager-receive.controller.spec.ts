/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { ErrorHandlerService } from 'libs/teklamep/shared/error/src/lib/error-service/error-handler.service';
import { DataManagerService } from '../services/data-manager.service';
import { SystemManagerReceiveController } from './system-manager-receive.controller';

describe('SystemManagerReceiveController', () => {
  let controller: SystemManagerReceiveController;
  let service: DataManagerService;

  beforeEach(() => {
    controller = TestBed.configureTestingModule({
      providers: [
        ErrorHandlerService,
        DataManagerService,
        {
          provide: SystemManagerReceiveController,
          useFactory: (a: DataManagerService) => new SystemManagerReceiveController(a)
        }
      ]
    }).inject(SystemManagerReceiveController);

    service = TestBed.inject(DataManagerService);
    (controller as any).dataService = service;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(controller).toBeTruthy();
  });

  it('requestSystemProperties test', () => {
    spyOn(service, 'getJSONDataAsString').and.returnValue('Mocked');
    const systemPropertiesJson = controller.requestSystemProperties();

    expect(systemPropertiesJson).toEqual('Mocked');
  });
});
