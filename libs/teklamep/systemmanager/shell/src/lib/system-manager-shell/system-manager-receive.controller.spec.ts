/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { SystemManagerReceiveController } from './system-manager-receive.controller';

describe('SystemManagerReceiveController', () => {
  let controller: SystemManagerReceiveController;

  beforeEach(() => {
    controller = TestBed.configureTestingModule({
      providers: [SystemManagerReceiveController]
    }).get(SystemManagerReceiveController);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(controller).toBeTruthy();
  });

  it('requestSystemProperties test', () => {
    const systemPropertiesJson = controller.requestSystemProperties();

    expect(systemPropertiesJson).toEqual('');
  });
});
