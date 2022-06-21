/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { DataSharingService } from './data-sharing-service';
import { MockModalService } from 'apps/analytics-portal/src/testing/mocks/mock-modal.service';
import { ModalService } from 'apps/analytics-portal/src/app/services/modal.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { EventEmitter } from '@angular/core';
import { using } from 'jasmine-test-cases';

describe('DataSharingService', () => {
  let service: DataSharingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
        providers: [
          { provide: ModalService, useClass: MockModalService},
          BsModalService
        ]
      });
    service = TestBed.inject(DataSharingService);

    const mockModalRef = new BsModalRef();
    mockModalRef.content = {
      consent: new EventEmitter(),
      errorResponse: new EventEmitter()
    };

    spyOn(service.modalService, 'show').and.returnValue(mockModalRef);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('ngOnDestroy', () => {
    service.setUpDataSharingModal();
    service.subscriptions.forEach(subscription => {
        spyOn(subscription, 'unsubscribe');
    })

    service.ngOnDestroy();

    service.subscriptions.forEach(subscription => {
        expect(subscription.unsubscribe).toHaveBeenCalledTimes(1);
    })
  });

  it('show modal', () => {
    service.setUpDataSharingModal();

    expect(service.modalService.show).toHaveBeenCalledTimes(1);
  });

  using.cases(
    true,
    false
  )
  .it('hide modal on consent emit', (consentValue) => {
    spyOn(service.modalService, 'hide');

    service.setUpDataSharingModal();
    service.modalRef.content.consent.emit(consentValue);

    expect(service.modalService.hide).toHaveBeenCalledTimes(1);
  });
});
