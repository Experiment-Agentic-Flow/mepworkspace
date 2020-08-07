import { TestBed, getTestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ContactsService } from './contacts.service';
import { Contact } from './models/contact';
import { ContactsConfig } from './config/contactsConfig';

describe('ContactsService', () => {
  let injector: TestBed;
  const config: ContactsConfig = <any>{};


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        ContactsService,
        { provide: ContactsConfig, useFactory: () => config },
      ]
    });
    config.contactsURI = 'http://localhost:49791/contacts'
    injector = getTestBed();
  });

  it('should be created', () => {
    const contactsService: ContactsService = TestBed.get(ContactsService);
    expect(contactsService).toBeTruthy();
  });

  describe('get contacts', () => {
    it('should return an Observable<Contact>', () => {
      const dummyContacts: Contact[] =
        [
          { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null },
          { "id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email": "dummy.dummy@dummy.dummy", "company": "CovrigiSRL" }
        ];

      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      let emits = [];
      contactsService.getContacts().subscribe(data => {
        emits = data;
      });

      const req = httpTestingController.expectOne('http://localhost:49791/contacts');
      req.flush(dummyContacts);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyContacts);
      httpTestingController.verify();
    });

    it('should be a GET call to contacts uri', () => {
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      contactsService.getContacts().subscribe();

      const req = httpTestingController.expectOne('http://localhost:49791/contacts');
      expect(req.request.method).toEqual('GET');
      httpTestingController.verify();
    });

    it('should receive an error on getting contacts', () => {
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const contactsUri = 'http://localhost:49791/contacts';

      const errors = [];
      contactsService.getContacts().subscribe({
        error: result => {
          errors.push(result)
        }
      });

      const req = httpTestingController.expectOne(contactsUri);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(contactsUri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
    });
  });

  describe('createContact()', () => {
    it('should return an Observable<Contact>', () => {
      const contact: Contact = { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null };
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      let receivedContact;
      contactsService.createContact(contact).subscribe(data => receivedContact = data);

      const request = httpTestingController.expectOne('http://localhost:49791/contacts/create');
      request.flush(contact);
      expect(receivedContact).toEqual(contact);
      httpTestingController.verify();
    });

    it('should be a POST call to contacts create uri', () => {
      const contact: Contact = { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null };
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      contactsService.createContact(contact).subscribe();

      const createContactRequest = httpTestingController.expectOne('http://localhost:49791/contacts/create');
      expect(createContactRequest.request.method).toEqual('POST');
      httpTestingController.verify();
    });

    it('should receive an error on creating contact', () => {
      const contact: Contact = { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null };
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const contactCreateUrl = 'http://localhost:49791/contacts/create';

      const errors = [];
      contactsService.createContact(contact).subscribe({
        error: result => {
          errors.push(result)
        }
      });

      const contactCreateRequest = httpTestingController.expectOne(contactCreateUrl);
      const message = 'Server Error';
      const code = 401;
      contactCreateRequest.flush(null, { status: code, statusText: message });

      expect(contactCreateRequest.request.method).toEqual('POST');
      expect(contactCreateRequest.request.url).toEqual(contactCreateUrl);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
    });
  });
});
