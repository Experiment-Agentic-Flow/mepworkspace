import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../../src/environments/environment';
import { MockFactory } from '../../../src/testing/mock-factory';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { ContactViewModel } from '../models/contact-view-model';

import { ContactService } from './contact.service';
import { StateService } from './state.service';

@Injectable()
class MockHttpClient {
  get() {}
  put() {}
  post() {}
}

describe('ContactService', () => {
  let service: ContactService;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useClass: MockHttpClient },
        { provide: StateService, useClass: MockStateService },
      ],
    });
    service = TestBed.inject(ContactService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call the manufacturer endpoint if the user is a manufacturer', () => {
    const getSpy = spyOn(http, 'get').and.returnValue(of(new ContactViewModel()));

    service.stateService.setCurrentUser(MockFactory.getMockUserManufacturer());
    service.getContacts();

    // eslint-disable-next-line max-len
    expect(getSpy).toHaveBeenCalledWith(
      `${environment.userServiceUrl}Contact/ManufacturerUser/${MockFactory.getMockUserManufacturer().userId}`
    );
  });

  it('should call the manufacturer endpoint if the user is a manufacturer', () => {
    const getSpy = spyOn(http, 'get').and.returnValue(of(new ContactViewModel()));

    service.stateService.setCurrentUser(MockFactory.getMockUserContractor());
    service.getContacts();

    // eslint-disable-next-line max-len
    expect(getSpy).toHaveBeenCalledWith(
      `${environment.userServiceUrl}Contact/ContractorUser/${MockFactory.getMockUserContractor().userId}`
    );
  });

  it('should call the put endpoint if updateInvitation is called', () => {
    const getSpy = spyOn(http, 'put').and.returnValue(of());

    service.stateService.setCurrentUser(MockFactory.getMockUserContractor());
    const testInvitationId = 'testInvitationId';
    const testStatus = 'ACCEPTED';
    service.updateInvitation(testInvitationId, testStatus, service.stateService.currentUser.userId);

    // eslint-disable-next-line max-len
    expect(getSpy).toHaveBeenCalledWith(
      `${environment.userServiceUrl}Contact/Invitations/Status/${testInvitationId}/${testStatus}/${service.stateService.currentUser.userId}`,
      null
    );
  });

  it('should accept the invitation when the SEND button is pressed', () => {
    const postSpy = spyOn(http, 'post').and.returnValue(of());

    service.stateService.setCurrentUser(MockFactory.getMockUserContractor());
    const testUserId = 'testInvitationId';
    const testContactId = 'testContactId';

    service.createContact(testUserId, testContactId, '');
    expect(postSpy).toHaveBeenCalled();
  });

  it('should get the role from a string', () => {
    const result = service.getContactStatusFromString('Accepted');
    expect(result).toEqual('Accepted');
  });

  it('should return null if the string is invalid', () => {
    const result = service.getContactStatusFromString('x');
    expect(result).toEqual(null);
  });
});
