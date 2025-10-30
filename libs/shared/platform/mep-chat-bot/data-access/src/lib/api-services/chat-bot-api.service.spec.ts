import { TestBed } from '@angular/core/testing';
import { ContactsApiService } from './contacts-api.service';
import { ContactsFacade } from '../+state/contacts.facade';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { of } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { signal } from '@angular/core';

describe('ContactsApiService', () => {
  let service: ContactsApiService;
  let mockContactsFacade: Partial<ContactsFacade>;

  beforeEach(() => {
    mockContactsFacade = {
      closePanel: jest.fn(),
      saveContact: jest.fn(),
      isBusy$: of(false),
      isPanelOpen$: of(true),
      isPanelOpen: signal(true)
    };

    TestBed.configureTestingModule({
      providers: [
        ContactsApiService,
        { provide: ContactsFacade, useValue: mockContactsFacade }
      ]
    });
    
    service = TestBed.inject(ContactsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Observable properties', () => {
    it('should expose isBusy$ from the facade', async () => {
      const isBusy = await firstValueFrom(service.isBusy$);
      expect(isBusy).toBe(false);
    });

    it('should expose isPanelOpen$ from the facade', async () => {
      const isOpen = await firstValueFrom(service.isPanelOpen$);
      expect(isOpen).toBe(true);
    });

    it('should expose isPanelOpen from the facade', () => {
      expect(service.isPanelOpen()).toBe(true);
    });
  });

  describe('closePanel', () => {
    it('should call closePanel on the facade', () => {
      service.closePanel();
      expect(mockContactsFacade.closePanel).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveContact', () => {
    it('should call saveContact on the facade with the provided contact', () => {
      const testContact: Contact = { 
        id: '123',
        firstName: 'Test',
        lastName: 'Contact',
        email: 'test@example.com',
        phoneNumber: '555-1234',
        company: 'Test Company',
        addressLine1: '123 Main St',
        addressLine2: 'Suite 100',
        city: 'Testville',
        stateProvince: 'TS',
        postalCode: '12345',
        country: 'Testland'
      };
      
      service.saveContact(testContact);
      
      expect(mockContactsFacade.saveContact).toHaveBeenCalledTimes(1);
      expect(mockContactsFacade.saveContact).toHaveBeenCalledWith(testContact);
    });
  });
});