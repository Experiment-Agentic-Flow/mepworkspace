import { TestBed, getTestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ContactsService } from './contacts.service';
import { ContactDetails } from './models/contact-details';

describe('ContactsService', () => {
  let injector: TestBed;

  beforeEach(() => { TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule
    ],
    providers: [
      ContactsService
    ]
    });
    injector = getTestBed();
  });

  it('should be created', () => {
    const contactsService: ContactsService = TestBed.get(ContactsService);
    expect(contactsService).toBeTruthy();
  });

  describe('get contacts overview', () => {
    it('should return an Observable<ContactOverview>', () => {
      const dummyContactOverviews: ContactDetails[] =
        [
          {"type":"Company","name":"ErrataImpex","email":"errataImpex@ei.ro","categories":["client","supplier"], "companies": null},
          {"companies":["trimble","stabiplan"],"type":"Person","name":"Dummy","email":"dummy.dummy@dummy.dummy","categories":["client","supplier"]}
        ];

      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      let emits = [];
      contactsService.getContactsOverviews().subscribe(data => {
        emits = data;
      });

      const req = httpTestingController.expectOne('./data.json');
      req.flush(dummyContactOverviews);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyContactOverviews);
      httpTestingController.verify();
    });

    it('should be a GET call to contacts overview uri', () => {
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      contactsService.getContactsOverviews().subscribe();

      const req = httpTestingController.expectOne('./data.json');
      expect(req.request.method).toEqual('GET');
      httpTestingController.verify();
    });

    it('should get an error on getting contacts overview', () => {
      const contactsService: ContactsService = TestBed.get(ContactsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      contactsService.getContactsOverviews().subscribe((data) => {}, (error) => {});

      const req = httpTestingController.expectOne('./data.json').error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });



});
