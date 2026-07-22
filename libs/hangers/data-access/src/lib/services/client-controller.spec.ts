/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { inject, TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

import { ClientController } from './client-controller';
import { map } from 'rxjs';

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
    it('should return null', () => {
      const subject = TestBed.inject(ClientController);
      subject.getTransferStatus().pipe(
        map((status) => {
          expect(status).toEqual(null);
        })
      );
    });
  });

  describe('getSessionid', () => {
    it('should return null', () => {
      const subject = TestBed.inject(ClientController);
      subject.getSessionId().pipe(
        map((sessionId) => {
          expect(sessionId).toEqual(null);
        })
      );
    });
  });

  describe('isAvailable', () => {
    it('should be true', () => {
      const subject = TestBed.inject(ClientController);
      const messageService = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
      jest.spyOn(messageService, 'messageHandlerAvailable').mockImplementation(() => true);

      const res = subject.isAvailable();

      expect(res).toEqual(true);
    });
  });

  describe('applyModel', () => {
    it('should send Request', () => {
      const subject = TestBed.inject(ClientController);
      const messageService = TestBed.inject<DotNetRequestMessageService>(DotNetRequestMessageService);
      const spyMessageService = jest
        .spyOn(messageService, 'sendRequestAsync')
        .mockReturnValue(Promise.resolve('response'));

      subject.applyModel();

      expect(spyMessageService).toHaveBeenCalledTimes(1);
    });
  });
});
