import { ContactsState, ContactsPartialState } from './contacts.reducer';

import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { ContactsFacade } from './contacts.facade';
import { of } from 'rxjs';
import { contactsQuery } from './contacts.selectors';

import { EMPTY } from 'rxjs';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import * as ContactsActions from './contacts.actions';

describe('ContactsFacade', () => {
    let store: MockStore<ContactsPartialState>;

    beforeEach(() => {
        const initialState: ContactsState = {
            contacts: [],
            contactSaved: null,
            loadedContactsStatus: false,
            isBusy: false,
            isPanelOpen: false,
            alterActionContactStatus: false,
        };

        TestBed.configureTestingModule({
            imports: [],
            providers: [
                ContactsFacade,
                provideMockStore({
                    initialState,
                }),
            ],
        });
        store = TestBed.inject(Store) as MockStore<ContactsPartialState>;
    });

    it('contacts$ should return the contacts loaded', () => {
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
        jest.spyOn(store, 'select').mockImplementationOnce((selector) => {
            if (selector === contactsQuery.getContacts) {
                return of(dummyContacts);
            }
            return EMPTY;
        });
        const facade = new ContactsFacade(store);
        let contacts = [];
        facade.contacts$.subscribe((receivedContacts) => (contacts = receivedContacts));
        expect(contacts).toEqual(dummyContacts);
    });

    it('contact signal should provide the contacts loaded', () => {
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
      const store = TestBed.inject(MockStore);
      store.overrideSelector(contactsQuery.getContacts, dummyContacts);
      const facade = new ContactsFacade(store);

      expect(facade.contacts()).toEqual(dummyContacts);
    });

    it('contactSaved$ is updated with the contact saved status from the store', () => {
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
        jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === contactsQuery.getContactSaved) {
                return of(contact);
            }
            return EMPTY;
        });
        const facade = new ContactsFacade(store);
        let contactSaved;
        facade.contactSaved$.subscribe((receivedContact) => (contactSaved = receivedContact));
        expect(contactSaved).toEqual(contact);
    });

    it('contactSaved signal should provide the contact', () => {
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
        const store = TestBed.inject(MockStore);
        store.overrideSelector(contactsQuery.getContactSaved, contact);
        const facade = new ContactsFacade(store);

        expect(facade.contactSaved()).toEqual(contact);
    });

    it('loadedContacts$ should return true if contacts are loaded', () => {
        jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === contactsQuery.getLoadedContactsStatus) {
                return of(true);
            }
            return EMPTY;
        });
        const facade = new ContactsFacade(store);
        let loadedContactsStatus;
        facade.loadedContactsStatus$.subscribe(
            (receivedLoadedContactsStatus) => (loadedContactsStatus = receivedLoadedContactsStatus)
        );
        expect(loadedContactsStatus).toEqual(true);
    });

    it('loadContacts should dispatch a LoadContacts action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');

        const facade = new ContactsFacade(store);

        facade.loadContacts();
        const action = dispatchSpy.mock.calls[0][0];

        expect(action).toEqual(ContactsActions.loadContacts());
    });

    it('saveContact() should dispatch save contact action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const facade = new ContactsFacade(store);
        const contact: Contact = {
            id: '1cd2d',
            firstName: 'Kon',
            lastName: 'Lay',
            email: 'kon.lay@dcu.com',
            phoneNumber: '',
            company: 'Amazon',
            addressLine1: '',
            addressLine2: '',
            city: '',
            stateProvince: '',
            postalCode: '',
            country: '',
        };

        facade.saveContact(contact);
        const action = dispatchSpy.mock.calls[0][0];

        expect(action).toEqual(ContactsActions.saveContact({ payload: contact }));
    });

    it('deleteContact() shoud dispatch a delete contact action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const facade = new ContactsFacade(store);
        const contactId = 'id';

        facade.deleteContact(contactId);
        const action = dispatchSpy.mock.calls[0][0];

        expect(action).toEqual(ContactsActions.deleteContact({ payload: contactId }));
    });

    it('isBusy$ is updated with the status from the store', () => {
        jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === contactsQuery.getStatus) {
                return of(true);
            }
            return EMPTY;
        });
        const facade = new ContactsFacade(store);
        let isBusy;
        facade.isBusy$.subscribe((receivedStatus) => (isBusy = receivedStatus));
        expect(isBusy).toEqual(true);
    });

    it('isPanelOpen$ is updated with the panel status from the store', () => {
        jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === contactsQuery.getStatusPanel) {
                return of(true);
            }
            return EMPTY;
        });
        const facade = new ContactsFacade(store);
        let isPanelOpen;
        facade.isPanelOpen$.subscribe((receivedStatus) => (isPanelOpen = receivedStatus));
        expect(isPanelOpen).toEqual(true);
    });

    it('isPanelOpen signal should provide the panel open status', () => {
        const store = TestBed.inject(MockStore);
        store.overrideSelector(contactsQuery.getStatusPanel, true);
        const facade = new ContactsFacade(store);
        expect(facade.isPanelOpen()).toEqual(true);
    });

    it('openPanel() shoud dispatch a open panel action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const facade = new ContactsFacade(store);

        facade.openPanel();
        const action = dispatchSpy.mock.calls[0][0];

        expect(action).toEqual(ContactsActions.openPanel());
    });

    it('closePanel() shoud dispatch a close panel action', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const facade = new ContactsFacade(store);

        facade.closePanel();
        const action = dispatchSpy.mock.calls[0][0];

        expect(action).toEqual(ContactsActions.closePanel());
    });

    it('alterActionContactStatus$ is updated with the alter action status from the store', () => {
        jest.spyOn(store, 'select').mockImplementation((selector) => {
            if (selector === contactsQuery.getAlterActionContactStatus) {
                return of(true);
            }
            return EMPTY;
        });
        const facade = new ContactsFacade(store);
        let alterActionContactStatus;
        facade.alterActionContactStatus$.subscribe((receivedStatus) => (alterActionContactStatus = receivedStatus));
        expect(alterActionContactStatus).toEqual(true);
    });
});
