/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { inject, TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from 'web-browser-bridge';

import { ClientController } from './client-controller';

describe('HangersConfigService', () => {

  @Injectable()
  class MessageHandlerMock extends DotNetRequestMessageService {
    public messageHandlerAvailable(): boolean {
      return true;
    }
  }

  beforeEach(() => TestBed.configureTestingModule({
    providers: [ { provide: DotNetRequestMessageService, useClass: MessageHandlerMock },]
  }));

  it('should be created', inject([ClientController], (service: ClientController) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimate', () => {
    fit('should return null', () => {
      const subject = TestBed.inject(ClientController);
      const res = subject.getTransferStatus();
      expect(res).toEqual(null);
    });
  });

  describe('getSessionid', () => {
    fit('should return null', () => {
      const subject = TestBed.inject(ClientController);
      const res = subject.getSessionId();
      expect(res).toEqual(null);
    });
  });

  describe('isAvailable', () => {
    fit('should be true', () => {
      const subject = TestBed.inject(ClientController);
      const controller = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
      spyOn(controller, 'messageHandlerAvailable').and.callFake(() => true);

      const res = subject.isAvailable();

      expect(res).toEqual(true);
    });
  });
});
