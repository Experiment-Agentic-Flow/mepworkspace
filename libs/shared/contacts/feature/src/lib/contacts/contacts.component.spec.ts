import { EMPTY, Observable } from 'rxjs';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';

import { ContactsComponent } from './contacts.component';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { DxDataGridModule } from 'devextreme-angular';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input } from '@angular/core';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { StateService } from '../application-services/state.service';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let contactsFacadeStub: ContactsFacade;
  let contactsStateServiceStub: StateService;
  let fixture: ComponentFixture<ContactsComponent>;

  contactsStateServiceStub = <any> {
    featureNewApplicationNavigation$: EMPTY
  };
  
  @Component({ selector: 'mep-contacts-panel', template: '' })
  class ContactsPanelComponentStub {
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
    get alterActionContactStatus$() {
      return of();
    },
  };

  const confirmationDialogStub: ConfirmationDialog = <any>{
    deleteConfirmation()  {
      return { afterClosed$: of(undefined)}
    },
    quitCreateConfirmation(){
      return { afterClosed$: of(undefined)}
    },
    quitEditConfirmation(){
      return { afterClosed$: of(undefined)}
    },
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [
          DxDataGridModule,
          UiCommonTestDoublesModule,
          TranslocoTestingModule,
          RouterTestingModule,
          FeatureToggleModule,
        ],
        declarations: [ContactsComponent, ContactsPanelComponentStub],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ContactsFacade, useValue: contactsFacadeStub },
          { provide: StateService, useValue: contactsStateServiceStub },
          { provide: ConfirmationDialog, useFactory: () => confirmationDialogStub },
        ],
      }).compileComponents();
    })
  );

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
    spyOnProperty(contactsFacadeStub, 'alterActionContactStatus$').and.returnValue(of(false));
    fixture = TestBed.createComponent(ContactsComponent);

    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set new application navigation observable based on new application feature from state service', (done: DoneFn) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const newNavigationValues = [];

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isNewApplicationNavigationEnabled$.subscribe((value) => {
      newNavigationValues.push(value);
      done();
    });
    expect(newNavigationValues.length).toBe(1);
    expect(newNavigationValues[0]).toEqual(true);
  });

  it('should load all contacts', (done) => {
    fixture.whenStable().then(() => {
      let emits: Contact[];
      component.contacts$.subscribe((data) => {
        emits = data;
      });
      expect(emits).toEqual(contacts);
      done();
    });
  });

  it('should reset contact panel when alter action succeed', () => {
    spyOnProperty(contactsFacadeStub, 'alterActionContactStatus$').and.returnValue(of(true));

    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;

    const contactsPanelComponent = jasmine.createSpyObj('ContactsPanelComponent', ['reset']);
    component.contactsPanel = contactsPanelComponent;

    fixture.detectChanges();

    expect(contactsPanelComponent.reset).toHaveBeenCalled();
  });

  it('should not reset contact panel when alter action not succeed', () => {
    spyOnProperty(contactsFacadeStub, 'alterActionContactStatus$').and.returnValue(of(false));

    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;

    const contactsPanelComponent = jasmine.createSpyObj('ContactsPanelComponent', ['reset']);
    component.contactsPanel = contactsPanelComponent;

    fixture.detectChanges();

    expect(contactsPanelComponent.reset).not.toHaveBeenCalled();
  });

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
    it('should call deleteContact action', fakeAsync(() => {
      const id = '__id__';
      spyOn(contactsFacadeStub, 'deleteContact');

      component.onDeleteContact(id);
      tick(1000);

      expect(contactsFacadeStub.deleteContact).toHaveBeenCalledWith(id);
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
        const confirmationDialog = TestBed.inject(ConfirmationDialog);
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
        
        let confirmSpy;
        if (isEdit){
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({afterClosed$: of(true)});
          }
          else{
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(true)});
        }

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
        const confirmationDialog = TestBed.inject(ConfirmationDialog);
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
        
        let confirmSpy;
        if (isEdit){
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({afterClosed$: of(false)});
          }
          else{
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(false)});
        }

        const result$ = component.canDeactivate() as Observable<boolean>;
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeFalsy();
        });
      })
    );
  });
});
