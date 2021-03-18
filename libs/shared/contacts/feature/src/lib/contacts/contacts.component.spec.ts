import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactsComponent } from './contacts.component';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { DxDataGridModule } from 'devextreme-angular';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input } from '@angular/core';
import { FeatureToggleModule } from 'ngx-feature-toggle';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let fixture: ComponentFixture<ContactsComponent>;
  let contactsFacadeStub: ContactsFacade;

  @Component({ selector: 'mep-purchase-orders-panel', template: '' })
  class PurchaseOrdersPanelStub {
    @Input() isPanelOpen = false;
  }

  const contacts: Contact[] = [
    {
      id: '1',
      firstName: 'Alin',
      lastName: 'Mihai',
      email: 'alin.mihai@yahoo.com',
      company: 'dev-rot',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    },
    {
      id: '2',
      firstName: 'Vlad',
      lastName: 'Alex',
      email: 'vlad.alex@yahoo.com',
      company: 'dev-x2s',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    },
    {
      id: '3',
      firstName: 'Ana',
      lastName: 'Roman',
      email: 'ana.roman@yahoo.com',
      company: 'dev-alt',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    },
  ];

  contactsFacadeStub = <any>{
    saveContact(contact) {},
    openPanel() {},
    closePanel() {},
    get contacts$() {
      return of(contacts);
    },
    get loadedContactsStatus$() {
      return of();
    },
    get isBusy$() {
      return of();
    },
    get isPanelOpen$() {
      return of();
    },
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        UiCommonTestDoublesModule,
        TranslocoTestingModule,
        RouterTestingModule,
        FeatureToggleModule,
      ],
      declarations: [ContactsComponent, PurchaseOrdersPanelStub],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContactsFacade, useValue: contactsFacadeStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
    spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
    spyOnProperty(contactsFacadeStub, 'isBusy$').and.returnValue(of(false));
    spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(of(false));
    fixture = TestBed.createComponent(ContactsComponent);

    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should load all contacts', async(() => {
    fixture.whenStable().then(() => {
      let emits: Contact[];
      component.contacts$.subscribe((data) => {
        emits = data;
      });
      expect(emits).toEqual(contacts);
    });
  }));

  using
    .cases(['Tom', 'Ford'], ['', 'Ford'], [null, 'Ford'])
    .it('should calculate full name of a contact', (firstName, lastName) => {
      const contact = { firstName: firstName, lastName: lastName };
      const expectedName = [firstName, lastName].join(' ').trim();

      const name = component.calculateName(contact as any);

      expect(name).toEqual(expectedName);
    });

  it('should navigate to details page when the create new button is pressed', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    component.createNew();
    expect(router.navigate).toHaveBeenCalledWith(['contacts/details']);
  });

  it('should navigate to details page for selected contact', () => {
    const selectedId = '__test__';
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    const event = {
      data: { id: selectedId },
    };
    component.editSelectedContact(event);
    expect(router.navigate).toHaveBeenCalledWith(['contacts/details'], { queryParams: { id: selectedId } });
  });

  it('should open the contacts side panel', () => {
    spyOn(contactsFacadeStub, 'openPanel');
    component.onOpenContactsPanel();
    expect(contactsFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('should close the contacts side panel', () => {
    spyOn(contactsFacadeStub, 'closePanel');
    component.onCloseContactsPanel();
    expect(contactsFacadeStub.closePanel).toHaveBeenCalledTimes(1);
  });

  it('should save the contact', () => {
    const contact: Contact = {
      id: '123',
      firstName: 'John',
      lastName: 'Smith',
      email: 'email@email.com',
      company: 'Trimble',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    spyOn(contactsFacadeStub, 'saveContact');
    component.onSaveContact(contact);
    expect(contactsFacadeStub.saveContact).toHaveBeenCalledTimes(1);
    expect(contactsFacadeStub.saveContact).toHaveBeenCalledWith(contact);
  });
});
