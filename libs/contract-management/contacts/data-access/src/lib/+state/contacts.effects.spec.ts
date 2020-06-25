import { Observable } from 'rxjs';
import * as contactsActions from './contacts.actions';
import { ContactsEffects } from './contacts.effects';
import { ContactDetails } from '../models/contact-details';
import { ContactsService } from '../contacts.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from '@nrwl/nx/testing';

describe('Contacts effects', () => {
  let actions$: Observable<any>;
  let effects: ContactsEffects;
  let contactsService: jasmine.SpyObj<ContactsService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContactsEffects,
        provideMockActions(() => actions$), {
          provide: ContactsService,
          useValue: {
            getContactsOverviews: jasmine.createSpy()
          }
        }
      ]
    });
    effects = TestBed.get(ContactsEffects);
    contactsService = TestBed.get(ContactsService);
  });

  describe("loadContactsOverview$", () => {
    it('should return a stream with contacts overviews', () => {
      const dummyContactOverviews: ContactDetails[] =
      [
        {"type":"Company","name":"ErrataImpex","email":"errataImpex@ei.ro","categories":["client","supplier"], "companies": null},
        {"companies":["trimble","stabiplan"],"type":"Person","name":"Dummy","email":"dummy.dummy@dummy.dummy","categories":["client","supplier"]}
      ];

      const action = contactsActions.loadContactsOverviews();
      const outcome = contactsActions.loadContactsOverviewsSuccess({payload: dummyContactOverviews});

      actions$ = hot('-a', {a: action});
      const response = cold('-a|', {a: dummyContactOverviews });
      contactsService.getContactsOverviews.and.returnValue(response);

      const expected = cold('--b', {b: outcome});
      expect(effects.loadContactsOverviews$).toBeObservable(expected);
    });

    it('should return error on contacts overview loading', () => {
      const error = 'Network communication error';
      const action = contactsActions.loadContactsOverviews();
      const outcome = contactsActions.loadContactsOverviewFailure({payload: error});

      actions$ = hot('-a', {a: action});
      const response = cold('-#|', {}, error);
      contactsService.getContactsOverviews.and.returnValue(response);

      const expected = cold('--b', {b:outcome});
      expect(effects.loadContactsOverviews$).toBeObservable(expected);
    });
  });
});
