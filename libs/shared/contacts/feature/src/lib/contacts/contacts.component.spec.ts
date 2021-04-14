import { Observable } from 'rxjs';
import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ContactsComponent } from './contacts.component';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { DxDataGridModule } from 'devextreme-angular';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input } from '@angular/core';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import * as dialog from 'devextreme/ui/dialog';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let fixture: ComponentFixture<ContactsComponent>;
  let contactsFacadeStub: ContactsFacade;

  @Component({ selector: 'mep-contacts-panel', template: '' })
  class ContactsPanelComponent {
    @Input() isPanelOpen = false;
  }

  const contacts: Contact[] = [
    {
      id: '1',
      firstName: 'Alin',
      lastName: 'Mihai',
      email: 'alin.mihai@yahoo.com',
      phoneNumber: '',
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
      phoneNumber: '',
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
      phoneNumber: '',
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
    deleteContact() {},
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
      declarations: [ContactsComponent, ContactsPanelComponent],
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

  it('should open the contacts side panel and set the selected contact to empty values', () => {
    spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
    const expectedContact: Contact = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };

    component.onOpenContactsPanel();
    fixture.detectChanges();

    expect(component.isPanelOpen$).toBeTruthy();

    expect(component.selectedContact).toEqual(expectedContact);
  });

  it('should open the contacts side panel', () => {
    spyOn(contactsFacadeStub, 'openPanel');
    component.onOpenContactsPanel();
    expect(contactsFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('should open the contacts side panel and set the selected contact to the given values', () => {
    const isPanelOpenSubject = new BehaviorSubject<boolean>(true);
    spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(isPanelOpenSubject.asObservable());

    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;

    const expectedContact: Contact = {
      id: '123',
      firstName: 'John',
      lastName: 'Smith',
      email: 'email@email.com',
      phoneNumber: '',
      company: 'Trimble',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const receivedData = {
      data: expectedContact,
    };

    component.openContactPanelForEdit(receivedData);
    fixture.detectChanges();

    expect(component.isPanelOpen$).toBeTruthy();
    expect(component.selectedContact).toEqual(expectedContact);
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
      phoneNumber: '',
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

  describe('onDeleteContact', () => {
    it('should remain with an open slider on the page when the cancel buttom from the pop-up is pressed', fakeAsync(() => {
      const contact: Contact[] = [
        {
          id: '123',
          firstName: 'John',
          lastName: 'Smith',
          email: 'email@email.com',
          phoneNumber: '',
          company: 'Trimble',
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
      ];

      spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contact));
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(false);
        },
      });
      spyOn(contactsFacadeStub, 'closePanel');
      spyOn(contactsFacadeStub, 'deleteContact');
      component.onDeleteContact(contact[0].id);

      tick(1000);
      expect(confirmSpy).toHaveBeenCalled();
      expect(contactsFacadeStub.closePanel).toHaveBeenCalledTimes(0);
      expect(contactsFacadeStub.deleteContact).toHaveBeenCalledTimes(0);
    }));

    it('should call deleteContact on confirming delete action', fakeAsync(() => {
      const contacts: Contact[] = [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Smith',
          email: 'email1@email.com',
          phoneNumber: '',
          company: 'Trimble',
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
        {
          id: '2',
          firstName: 'John2',
          lastName: 'Smith2',
          email: 'email2@email.com',
          phoneNumber: '',
          company: 'Trimble',
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
      ];

      spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'deleteContact');
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });

      component.onDeleteContact(contacts[0].id);
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(contactsFacadeStub.deleteContact).toHaveBeenCalledTimes(1);

      expect(contactsFacadeStub.deleteContact).toHaveBeenCalledWith(contacts[0].id);
    }));

    it('should dismiss the confirmation modal when cancel button is clicked', fakeAsync(() => {
      const contacts: Contact[] = [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Smith',
          email: 'email1@email.com',
          phoneNumber: '',
          company: 'Trimble',
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
      ];

      spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const deleteContactSpy = spyOn(contactsFacadeStub, 'deleteContact');

      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      spyOn(contactsFacadeStub, 'closePanel');
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();
      component.onDeleteContact(contacts[0].id);

      const cancelButtonResult = confirmSpy.calls.first().args[0].buttons[0].onClick({});

      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(cancelButtonResult).toBeFalsy();
      expect(deleteContactSpy).toHaveBeenCalledTimes(0);
    }));

    it('should delete the contact when click remove from dialog', fakeAsync(() => {
      const contacts: Contact[] = [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Smith',
          email: 'email1@email.com',
          phoneNumber: '',
          company: 'Trimble',
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
      ];

      spyOnProperty(contactsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));

      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      spyOn(contactsFacadeStub, 'closePanel');
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();
      component.onDeleteContact(contacts[0].id);

      const deleteButtonResult = confirmSpy.calls.first().args[0].buttons[1].onClick({});

      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(deleteButtonResult).toBeTruthy();
    }));
  });

  describe('canDeactivate', () => {
    using.cases([true], [false]).it('should return true if the component was just created', (isEdit) => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      const formChanged = {
        isChangedForm: false,
        isEdit: isEdit,
      };
      component.onFormContactChanged(formChanged);
      fixture.detectChanges();

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });

    using.cases([true], [false]).it(
      'should return true if there are changes on the form and discard changes is accepted',
      fakeAsync((isEdit) => {
        spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
        spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
        fixture = TestBed.createComponent(ContactsComponent);
        component = fixture.componentInstance;
        const formChanged = {
          isChangedForm: true,
          isEdit: isEdit,
        };
        component.onFormContactChanged(formChanged);
        fixture.detectChanges();
        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(true);
          },
        });

        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeTruthy();
        });
      })
    );

    using.cases([true], [false]).it(
      'should return false if there are changes on the form and cancel discard changes',
      fakeAsync((isEdit) => {
        spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
        spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
        fixture = TestBed.createComponent(ContactsComponent);
        component = fixture.componentInstance;
        const formChanged = {
          isChangedForm: true,
          isEdit: isEdit,
        };
        component.onFormContactChanged(formChanged);
        fixture.detectChanges();
        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(false);
          },
        });

        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeFalsy();
        });
      })
    );

    // using
    //   .cases([true, true], [true, false])
    //   .it('should return true when press OK to discard changes', (isChangedForm, isEdit) => {
    //     spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
    //     spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
    //     fixture = TestBed.createComponent(ContactsComponent);
    //     component = fixture.componentInstance;
    //     const formChanged = {
    //       isChangedForm: isChangedForm,
    //       isEdit: isEdit,
    //     };
    //     component.onFormContactChanged(formChanged);
    //     fixture.detectChanges();
    //     const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

    //     component.canDeactivate();

    //     const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});
    //     expect(cancelButtonResult).toBeTruthy();
    //   });

    // using
    //   .cases([true, true], [true, false])
    //   .it('should return false when press second button on discard changes', (isChangedForm, isEdit) => {
    //     spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
    //     spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
    //     fixture = TestBed.createComponent(ContactsComponent);
    //     component = fixture.componentInstance;
    //     const formChanged = {
    //       isChangedForm: isChangedForm,
    //       isEdit: isEdit,
    //     };
    //     component.onFormContactChanged(formChanged);
    //     fixture.detectChanges();
    //     const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

    //     component.canDeactivate();

    //     const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});

    //     expect(okButtonResult).toBeFalsy();
    //   });
  });
});
