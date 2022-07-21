/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { DataSharingService } from './data-sharing-service';
import { ModalService } from './modal.service';
import { MockModalService } from './modal.service.mock';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { EventEmitter } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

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
      consent: new BehaviorSubject(true),
      errorResponse: new EventEmitter(),
    };
    spyOn(service.modalService, 'show').and.returnValue(mockModalRef);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('showModal', () => {
    spyOn(service.modalService, 'hideAll');
    spyOn(service.modalService, 'hide');

    service.showModal();

    expect(service.modalService.hideAll).toHaveBeenCalledTimes(1);
    expect(service.modalService.hide).toHaveBeenCalledTimes(1);
    expect(service.modalService.show).toHaveBeenCalledTimes(1);
  });
});
