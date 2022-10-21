import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsConfig, ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { UiCommonTestDoublesModule } from '@hcworkspace/shared/legacy/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { MockComponent } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Observable, of } from 'rxjs';
import { ContactsComponent } from './contacts.component';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let contactsFacadeStub: ContactsFacade;
  let fixture: ComponentFixture<ContactsComponent>;

  @Component({ selector: 'mep-contacts-panel', template: '' })
  class ContactsPanelComponentStub {
    @Input() isPanelOpen = false;
    @Input() isSpinnerVisible = false;
    @Input() width = 122;
    @Input() selectedContact = {};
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
    deleteConfirmation() {
      return { afterClosed$: of(undefined) };
    },
    quitCreateConfirmation() {
      return { afterClosed$: of(undefined) };
    },
    quitEditConfirmation() {
      return { afterClosed$: of(undefined) };
    },
  };

  beforeEach(
    waitForAsync(() => {
      const contactsConfigStub = {
        options: <any>{
          editing: {
            mode: undefined,
          },
          scrolling: {
            showScrollbar: 'onHover',
          },
          paging: {
            pageSize: undefined,
          },
          onContentReady: undefined,
          columns: [
            {
              dataField: 'name',
            },
          ],
          stateStoring: { storageKey: '' },
          toolbarOptions: {
            elementAttr: '',
            visible: false,
            items: [],
          },
        },
      };

      TestBed.configureTestingModule({
        imports: [UiCommonTestDoublesModule, TranslocoTestingModule, RouterTestingModule, FeatureToggleModule],
        declarations: [
          ContactsComponent,
          ContactsPanelComponentStub,
          MockComponent(MEPGridComponent),
          MockComponent(MepToolbarComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ContactsConfig, useFactory: () => contactsConfigStub },
          { provide: ContactsFacade, useValue: contactsFacadeStub },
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

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('grid should have the spinner disabled by default', () => {
    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

    expect(mepGrid.isLoadPanelDisabled).toEqual(true);
  });

  it('should load all contacts', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    spyOnProperty(contactsFacade, 'contacts$').and.returnValue(of(contacts));

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.hasContacts).toEqual(true);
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

  [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
    it('should call onSelectionChanged', () => {
      const contactsFacade = TestBed.inject(ContactsFacade);
      const openPanelSpy = spyOn(contactsFacade, 'openPanel').and.callFake(() => {});

      const fixture = TestBed.createComponent(ContactsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getSelectedRowsData() {
              return [{ id: '123456' }];
            },
          },
        },
      };
      component.isCreateContactPopUpVisible = true;
      component.onSelectionChanged(selectedRows);
      fixture.detectChanges();

      expect(openPanelSpy).toHaveBeenCalled();
    });
  });

  it('should not call editContact when popup is not visible and selection was changed', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    const openPanelSpy = spyOn(contactsFacade, 'openPanel').and.callFake(() => {});

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          getSelectedRowsData() {
            return [{ id: '123456' }];
          },
        },
      },
    };
    component.isCreateContactPopUpVisible = false;
    component.onSelectionChanged({ selectedRowsData: [{ id: '123456' }] });
    fixture.detectChanges();

    expect(openPanelSpy).not.toHaveBeenCalled();
  });

  it('should not call editContact when popup is not visible and selection was changed', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    const openPanelSpy = spyOn(contactsFacade, 'openPanel').and.callFake(() => {});

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          getSelectedRowsData() {
            return [{ id: '123456' }];
          },
        },
      },
    };
    component.isCreateContactPopUpVisible = false;
    component.onSelectionChanged({ selectedRowsData: [{ id: '123456' }] });
    fixture.detectChanges();

    expect(openPanelSpy).not.toHaveBeenCalled();
  });

  it('should create a contact', () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    const openPanelSpy = spyOn(contactsFacade, 'openPanel').and.callFake(() => {});

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.createContact();

    expect(component.isNewContact).toEqual(true);
    expect(openPanelSpy).toHaveBeenCalled();
    expect(component.isCreateContactPopUpVisible).toEqual(true);
  });

  describe('onActionItemClicked()', () => {
    it('should call createEstimate() if action is create', () => {
      const fixture = TestBed.createComponent(ContactsComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'createContact');

      component.onActionItemClicked('create');

      expect(addSpy).toHaveBeenCalled();
    });

    it('should not call createEstimate() if action is not create', () => {
      const fixture = TestBed.createComponent(ContactsComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'createContact');

      component.onActionItemClicked('other');

      expect(addSpy).not.toHaveBeenCalled();
    });
  });

  [
    { firstName: 'Tom', lastName: 'Form' },
    { firstName: '', lastName: 'Form' },
    { firstName: null, lastName: 'Form' },
  ].forEach(({ firstName, lastName }) => {
    it('should calculate full name of a contact', () => {
      const contact = { firstName: firstName, lastName: lastName };
      const expectedName = [firstName, lastName].join(' ').trim();

      const name = component.calculateName(contact as any);

      expect(name).toEqual(expectedName);
    });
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

  it('should call contactsFacade.deleteContact if dialogResult is true', async () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    const deleteContactSpy = spyOn(contactsFacade, 'deleteContact').and.callFake(() => {});

    const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
    spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.deleteSelectedContact(<any>{ id: 'test' });

    await fixture.whenStable();

    expect(deleteContactSpy).toHaveBeenCalledWith('test');
  });

  it('should not call contactsFacade.deleteContact and deselect all rows if dialogResult is false', async () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    const deleteContactSpy = spyOn(contactsFacade, 'deleteContact').and.callFake(() => {});

    const confirmationDialog: ConfirmationDialog = TestBed.inject(ConfirmationDialog);
    spyOn(confirmationDialog, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: { deselectAll() {} },
      },
    };
    const deselectAllSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    fixture.detectChanges();

    component.deleteSelectedContact(<any>{ id: 'test' });

    await fixture.whenStable();

    expect(deleteContactSpy).not.toHaveBeenCalledWith('test');
    expect(deselectAllSpy).not.toHaveBeenCalled();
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

  describe('onChangeEditingContact', () => {
    it('should select the row of curentSelectedContactIndex', () => {
      component.currentSelectedContactIndex = 1;
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            selectRowsByIndexes() {},
          },
        },
      };

      const changeEditingSpy = spyOn(component.mepGrid.dxGrid.instance, 'selectRowsByIndexes');
      component.onKeepEditing();

      expect(changeEditingSpy).toHaveBeenCalled();
    });
  });

  describe('canDeactivate', () => {
    using.cases([true], [false]).it('should return true if the component was just created', (isEdit) => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const formChanged = {
        isChangedForm: false,
        isEdit: isEdit,
      };
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getRowIndexByKey() {},
            getSelectedRowKeys() {
              return of([]);
            },
          },
        },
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

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              getRowIndexByKey() {},
              getSelectedRowKeys() {
                return of([]);
              },
            },
          },
        };

        component.onFormContactChanged(formChanged);
        fixture.detectChanges();

        let confirmSpy;
        if (isEdit) {
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({ afterClosed$: of(true) });
        } else {
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({ afterClosed$: of(true) });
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

        component.mepGrid = <any>{
          dxGrid: {
            instance: {
              getRowIndexByKey() {},
              getSelectedRowKeys() {
                return of([]);
              },
            },
          },
        };

        component.onFormContactChanged(formChanged);
        fixture.detectChanges();

        let confirmSpy;
        if (isEdit) {
          confirmSpy = spyOn(confirmationDialog, 'quitEditConfirmation').and.returnValue({ afterClosed$: of(false) });
        } else {
          confirmSpy = spyOn(confirmationDialog, 'quitCreateConfirmation').and.returnValue({ afterClosed$: of(false) });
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

  describe('onToolbarPreparing', () => {
    it('should add id for grid toolbar and set search panel position', () => {
      const contactsFacade = TestBed.inject(ContactsFacade);
      spyOnProperty(contactsFacade, 'contacts$').and.returnValue(of(contacts));

      const fixture = TestBed.createComponent(ContactsComponent);
      const component = fixture.componentInstance;
      component.onSelectionChanged({ selectedRowsData: [{ id: '1' }] });

      const args = <any>{ toolbarOptions: { items: [] } };
      component.onToolbarPreparing(args);
      fixture.detectChanges();

      expect(args.toolbarOptions.elementAttr.id).toEqual('contactsGridToolbar');
    });

    it('should set hasContacts to true if contacts has a length greater than 0', () => {
      const contactsFacade = TestBed.inject(ContactsFacade);
      spyOnProperty(contactsFacade, 'contacts$').and.returnValue(of(contacts));

      const testFixture = TestBed.createComponent(ContactsComponent);
      const component = testFixture.componentInstance;
      component.hasContacts = false;

      testFixture.detectChanges();

      expect(component.hasContacts).toBeTruthy();
    });

    it('should not set hasContacts to true if contacts does not have a length greater than 0', () => {
      const contactsFacade = TestBed.inject(ContactsFacade);
      spyOnProperty(contactsFacade, 'contacts$').and.returnValue(of([]));

      const testFixture = TestBed.createComponent(ContactsComponent);
      const component = testFixture.componentInstance;

      testFixture.detectChanges();

      expect(component.hasContacts).toBeFalsy();
    });
  });
});
