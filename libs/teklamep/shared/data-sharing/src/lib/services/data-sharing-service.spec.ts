/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { DataSharingService } from './data-sharing-service';
import { ModalService } from './modal.service';
import { MockModalService } from './modal.service.mock';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { EventEmitter } from '@angular/core';
import { hot } from 'jasmine-marbles';

describe('DataSharingService', () => {
  let service: DataSharingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ModalService,
          useClass: MockModalService,
        },
        BsModalService,
      ],
    });
    service = TestBed.inject(DataSharingService);

    const mockModalRef = new BsModalRef();
    mockModalRef.content = {
      consent: new EventEmitter(),
      errorResponse: new EventEmitter(),
    };
    spyOn(service.modalService, 'show').and.returnValue(mockModalRef);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('show modal', () => {
    service.setUpDataSharingModal();

    expect(service.modalService.show).toHaveBeenCalledTimes(1);
  });

  it('hide modal and return consent', () => {
    spyOn(service.modalService, 'hide');
    spyOn(service.modalService, 'hideAll');
    spyOn(service, 'getConsent').and.returnValue(hot('a', { a: true }));

    const result = (service as any).setUpDataSharingModal();

    expect(result).toBeObservable(hot('a', { a: true }));
    expect(service.modalService.hide).toHaveBeenCalledTimes(1);
  });
});
