import { TestBed, getTestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ContactsService } from './contacts.service';
import { Contact } from '@hcworkspace/data-models/contract-management-models';
import { ContactsConfig } from './config/contactsConfig';
import { HttpResponse } from '@angular/common/http';

describe('ContactsService', () => {
  let injector: TestBed;
  const config: ContactsConfig = <any>{};
  const uri = 'http://contactsUri';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContactsService, { provide: ContactsConfig, useFactory: () => config }],
    });
    config.contactsURI = uri;
    injector = getTestBed();
  });

  it('should be created', () => {
    const contactsService: ContactsService = TestBed.inject(ContactsService);
    expect(contactsService).toBeTruthy();
  });

  describe('get contacts', () => {
    it('should return an Observable<Contact>', () => {
      const dummyContacts: Contact[] = [
        {
          id: '2000',
          firstName: 'Errata',
          lastName: 'Impex',
          email: 'errataImpex@ei.ro',
          phoneNumber: '',
          company: null,
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
        {
          id: '5000',
          firstName: 'Dummy',
          lastName: 'Dummy',
          email: 'dummy.dummy@dummy.dummy',
          phoneNumber: '',
          company: 'CovrigiSRL',
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
      ];

      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      contactsService.getContacts().subscribe((data) => {
        emits = data;
      });

      const req = httpTestingController.expectOne(uri);
      req.flush(dummyContacts);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyContacts);
      httpTestingController.verify();
    });

    it('should be a GET call to contacts uri with "No-Toast-On-Error" in headers', () => {
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      contactsService.getContacts().subscribe();

      const req = httpTestingController.expectOne(uri);
      expect(req.request.method).toEqual('GET');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');
      httpTestingController.verify();
    });

    it('should receive an error on getting contacts', () => {
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      contactsService.getContacts().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('saveContact()', () => {
    it('should return an Observable<Contact>', () => {
      const contact: Contact = {
        id: '2000',
        firstName: 'Errata',
        lastName: 'Impex',
        email: 'errataImpex@ei.ro',
        phoneNumber: '',
        company: null,
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedContact;
      contactsService.saveContact(contact).subscribe((data) => (receivedContact = data));

      const request = httpTestingController.expectOne(uri);
      request.flush(contact);
      expect(receivedContact).toEqual(contact);
      httpTestingController.verify();
    });

    it('should be a PUT call to contacts save uri with "No-Toast-On-Error" in headers', () => {
      const contact: Contact = {
        id: '2000',
        firstName: 'Errata',
        lastName: 'Impex',
        email: 'errataImpex@ei.ro',
        phoneNumber: '',
        company: null,
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      contactsService.saveContact(contact).subscribe();

      const saveContactRequest = httpTestingController.expectOne(uri);
      expect(saveContactRequest.request.method).toEqual('PUT');
      expect(saveContactRequest.request.headers.get('No-Toast-On-Error')).toEqual('true');
      httpTestingController.verify();
    });

    it('should receive an error on saving contact', () => {
      const contact: Contact = {
        id: '2000',
        firstName: 'Errata',
        lastName: 'Impex',
        email: 'errataImpex@ei.ro',
        phoneNumber: '',
        company: null,
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      contactsService.saveContact(contact).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const contactSaveRequest = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      contactSaveRequest.flush(null, { status: code, statusText: message });

      expect(contactSaveRequest.request.method).toEqual('PUT');
      expect(contactSaveRequest.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('DeleteContact()', () => {
    it('should return NoContent on received No Content server response', () => {
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedResponse;
      contactsService.deleteContact('id').subscribe((data) => (receivedResponse = data));

      const deleteUri = uri + '/id';
      const contactDeleteRequest = httpTestingController.expectOne(deleteUri);
      const message = 'No Content';
      const code = 204;
      contactDeleteRequest.flush(new HttpResponse({ status: code, statusText: message }));

      expect(contactDeleteRequest.request.method).toEqual('DELETE');
      expect(contactDeleteRequest.request.url).toEqual(deleteUri);
      expect(receivedResponse.status).toBe(code);
      expect(receivedResponse.statusText).toEqual(message);
      httpTestingController.verify();
    });

    it('should return Not Found error on not received Not Found server response', () => {
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      contactsService.deleteContact('id').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const deleteUri = uri + '/id';
      const contactDeleteRequest = httpTestingController.expectOne(deleteUri);
      const message = 'No Found';
      const code = 404;
      contactDeleteRequest.flush(null, { status: code, statusText: message });

      expect(contactDeleteRequest.request.method).toEqual('DELETE');
      expect(contactDeleteRequest.request.url).toEqual(deleteUri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toBe(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });

    it('should be a DELETE call to contacts delete uri with "No-Toast-On-Error" in headers', () => {
      const contactsService: ContactsService = TestBed.inject(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      contactsService.deleteContact('id').subscribe();
      const deleteUri = uri + '/id';
      const req = httpTestingController.expectOne(deleteUri);
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');
      httpTestingController.verify();
    });
  });
});
