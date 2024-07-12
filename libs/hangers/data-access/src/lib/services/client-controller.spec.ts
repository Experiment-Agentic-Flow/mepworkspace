/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { inject, TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

import { ClientController } from './client-controller';

describe('HangersConfigService', () => {
  @Injectable()
  class MessageHandlerMock extends DotNetRequestMessageService {
    public messageHandlerAvailable(): boolean {
      return true;
    }
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [{ provide: DotNetRequestMessageService, useClass: MessageHandlerMock }],
    })
  );

  it('should be created', inject([ClientController], (service: ClientController) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimate', () => {
    it('should return null', async () => {
      const subject = TestBed.inject(ClientController);
      const res = await subject.getTransferStatus();
      expect(res).toEqual(null);
    });
  });

  describe('getSessionid', () => {
    it('should return null', async () => {
      const subject = TestBed.inject(ClientController);
      const res = await subject.getSessionId();
      expect(res).toEqual(null);
    });
  });

  describe('isAvailable', () => {
    it('should be true', () => {
      const subject = TestBed.inject(ClientController);
      const messageService = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
      spyOn(messageService, 'messageHandlerAvailable').and.callFake(() => true);

      const res = subject.isAvailable();

      expect(res).toEqual(true);
    });
  });

  describe('applyModel', () => {
    it('should send Request', async () => {
      const subject = TestBed.inject(ClientController);
      const messageService = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
      const spyMessageService = spyOn(messageService, 'sendRequestAsync');

      await subject.applyModel();

      expect(spyMessageService).toHaveBeenCalledTimes(1);
    });
  });
});
