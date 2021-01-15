/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { inject, TestBed } from '@angular/core/testing';

import { ClientController } from './client-controller';

describe('HangersConfigService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', inject([ClientController], (service: ClientController) => {
    expect(service).toBeTruthy();
  }));

  describe('getEstimate', () => {
    it('should return null', () => {
      const subject = TestBed.inject(ClientController);
      const res = subject.getTransferStatus();
      expect(res).toEqual(null);
    });
  });

  describe('getSessionid', () => {
    it('should return null', () => {
      const subject = TestBed.inject(ClientController);
      const res = subject.getSessionId();
      expect(res).toEqual(null);
    });
  });

  describe('isAvailable', () => {
    it('should be true', () => {
      const subject = TestBed.inject(ClientController);
      const res = subject.isAvailable();
      expect(res).toEqual(true);
    });
  });
});
