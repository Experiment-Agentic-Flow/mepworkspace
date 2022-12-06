import { fakeAsync, TestBed } from '@angular/core/testing';
import { InternalNotificationService } from 'apps/analytics-portal/src/app/services/internal-notification.service';
import { Component, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MockModalService } from '../../testing/mocks/mock-modal.service';
import { ModalService } from './modal.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';


describe('InternalNotificationService', () => {
  @Injectable()
  class MockHttpClient {
    get() { }
    put() { }
    post() { }
    delete() {}
  }

  let service: InternalNotificationService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useClass: MockHttpClient },
        { provide: ModalService, asClass: MockModalService },
      ],
      imports: [ModalModule.forRoot(), HttpClientTestingModule]
    });
    service = TestBed.inject(InternalNotificationService);
    http = TestBed.inject(HttpClient);
  });


  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should make send email notifications to marketing', () => {
    const getSpy = spyOn(http, 'post');
    service.sendRequestPremium('PAGE');

    expect(getSpy).toHaveBeenCalled();
  });

  it('should close the modal when a close event is emitted', () => {
    const spy = spyOn(service.modalService, 'hide');
    service.showRequestPremiumSuccess();
    service.bsModalRef.content.closeEvent.emit();

    expect(spy).toHaveBeenCalled();
  });
});
