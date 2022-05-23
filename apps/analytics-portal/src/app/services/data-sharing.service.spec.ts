import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ErrorService } from 'apps/analytics-portal/src/app/services/error.service';
import { ModalService } from 'apps/analytics-portal/src/app/services/modal.service';
import { StateService } from 'apps/analytics-portal/src/app/services/state.service';
import { MockErrorService } from 'apps/analytics-portal/src/testing/mocks/mock-error.service';
import { MockModalService } from 'apps/analytics-portal/src/testing/mocks/mock-modal.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';

import { DataSharingService } from './data-sharing.service';

describe('DataSharingService', () => {
  let service: DataSharingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ModalService, useClass: MockModalService},
        { provide: StateService, useClass: MockStateService},
        { provide: ErrorService, useClass: MockErrorService},
      ],
      imports: [
        RouterTestingModule
      ]
    });
    service = TestBed.inject(DataSharingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should close the DataSharing modal when the close event emits', () => {
    const mockModalRef = new BsModalRef();
    mockModalRef.content = {
      acceptedResponse: new EventEmitter(),
      rejectedResponse: new EventEmitter(),
      acceptSubmitted: new EventEmitter(),
      rejectSubmitted: new EventEmitter(),
      errorResponse: new EventEmitter(),
      closeEvent: new EventEmitter()
    };

    spyOn(service.modalService, 'show').and.returnValue(mockModalRef);
    const hideSpy = spyOn(service.modalService, 'hide');

    service.setUpDataSharingModal(false, false);
    service.modalRef.content.closeEvent.emit();

    expect(hideSpy).toHaveBeenCalled();
  });

  it('should set the data sharing preference, hide the modal, and call the navigate method when accept submitted', () => {
    let testNavVar = null;
    const testNav = () => testNavVar = 'test';
    service.modalRef = new BsModalRef();
    service.modalRef.content = {
      acceptedResponse: new EventEmitter(),
      rejectedResponse: new EventEmitter(),
      acceptSubmitted: new EventEmitter(),
      rejectSubmitted: new EventEmitter(),
      errorResponse: new EventEmitter(),
      closeEvent: new EventEmitter()
    };

    const hideSpy = spyOn(service.modalRef, 'hide');
    const dataSharingPrefSpy = spyOn(service.stateService, 'setDataSharingAccepted');

    service.dataSharingSubmitted(true, testNav);

    expect(testNavVar).toBe('test');
    expect(hideSpy).toHaveBeenCalled();
    expect(dataSharingPrefSpy).toHaveBeenCalledWith(true);
  });

  it('should set the data sharing preference, hide the modal, and call the navigate method when accept submitted', () => {
    let testNavVar = null;
    const testNav = () => testNavVar = 'test';
    service.modalRef = new BsModalRef();
    service.modalRef.content = {
      acceptedResponse: new EventEmitter(),
      rejectedResponse: new EventEmitter(),
      acceptSubmitted: new EventEmitter(),
      rejectSubmitted: new EventEmitter(),
      errorResponse: new EventEmitter(),
      closeEvent: new EventEmitter()
    };

    const hideSpy = spyOn(service.modalRef, 'hide');
    const dataSharingPrefSpy = spyOn(service.stateService, 'setDataSharingAccepted');

    service.dataSharingSubmitted(false, testNav);

    expect(testNavVar).toBe('test');
    expect(hideSpy).toHaveBeenCalled();
    expect(dataSharingPrefSpy).toHaveBeenCalledWith(false);
  });

  it('should set the data sharing preference, hide the modal, and call the navigate method when reject submitted', () => {

    service.modalRef = new BsModalRef();
    service.modalRef.content = {
      acceptedResponse: new EventEmitter(),
      rejectedResponse: new EventEmitter(),
      acceptSubmitted: new EventEmitter(),
      rejectSubmitted: new EventEmitter(),
      errorResponse: new EventEmitter(),
      closeEvent: new EventEmitter()
    };

    const hideSpy = spyOn(service.modalRef, 'hide');
    const dataSharingPrefSpy = spyOn(service.stateService, 'setDataSharingAccepted');

    service.dataSharingSubmitted(false);

    expect(hideSpy).toHaveBeenCalled();
    expect(dataSharingPrefSpy).toHaveBeenCalledWith(false);
  });
});
