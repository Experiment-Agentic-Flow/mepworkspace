import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Observable, of } from 'rxjs';
import { ContactsComponent } from './contacts.component';
import { ContactsConfig } from './configuration/contacts-config';
import { ContactsPanelComponent } from './../contacts-panel/contacts-panel.component';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let contactsFacadeStub: ContactsFacade;
  let fixture: ComponentFixture<ContactsComponent>;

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

  const dialogServiceStub: MepDialogService = <any>{
    deleteConfirmation() {
      return { afterClosed$: of(undefined) };
    },
    quitCreatingConfirmation() {
      return { afterClosed$: of(undefined) };
    },
    quitEditingConfirmation() {
      return { afterClosed$: of(undefined) };
    },
  };

  beforeEach(() => {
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        FeatureToggleModule,
      ],
      declarations: [
        ContactsComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        MockComponent(ContactsPanelComponent),
      ],
      providers: [
        { provide: ContactsConfig, useFactory: () => contactsConfigStub },
        { provide: ContactsFacade, useFactory: () => contactsFacadeStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    jest.spyOn(contactsFacadeStub, 'loadedContactsStatus$', 'get').mockReturnValue(of(true));
    jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of([]));
    jest.spyOn(contactsFacadeStub, 'isBusy$', 'get').mockReturnValue(of(false));
    jest.spyOn(contactsFacadeStub, 'isPanelOpen$', 'get').mockReturnValue(of(false));
    jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(false));

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('grid should have the spinner disabled by default', () => {
    jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of(contacts));

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

    expect(mepGrid.isLoadPanelDisabled).toEqual(true);
  });

  it('should load all contacts', () => {
    jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of(contacts));
    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.hasContacts).toEqual(true);
  });

  it('should reset contact panel when alter action succeed', () => {
    jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(true));
    fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;

    const contactsPanelComponent = {
      reset: jest.fn(),
    };
    component.contactsPanel = contactsPanelComponent as Partial<ContactsPanelComponent> as ContactsPanelComponent;

    fixture.detectChanges();

    expect(contactsPanelComponent.reset).toHaveBeenCalled();
  });

  it('should not reset contact panel when alter action not succeed', () => {
    jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(false));

    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;

    const contactsPanelComponent = {
      reset: jest.fn(),
    };
    component.contactsPanel = contactsPanelComponent as Partial<ContactsPanelComponent> as ContactsPanelComponent;

    fixture.detectChanges();

    expect(contactsPanelComponent.reset).not.toHaveBeenCalled();
  });

  it('should not call reset when contactsPanel is undefined', () => {
    jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(true));
    
    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;

    const resetSpy = jest.fn();
    component.contactsPanel = undefined;

    fixture.detectChanges();

    expect(resetSpy).not.toHaveBeenCalled();
  });

  it('should call reset when contactsPanel is defined', () => {
    jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(true));
    
    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;

    const resetSpy = jest.fn();
    component.contactsPanel = { reset: resetSpy } as Partial<ContactsPanelComponent> as ContactsPanelComponent;

    fixture.detectChanges();

    expect(resetSpy).toHaveBeenCalledTimes(1);
  });

  [{ selectedRowsData: [{ id: '123456' }] }, { selectedRowsData: undefined }].forEach((selectedRows) => {
    it('should call onSelectionChanged', () => {
      const contactsFacade = TestBed.inject(ContactsFacade);
      const openPanelSpy = jest.spyOn(contactsFacade, 'openPanel').mockImplementation(() => {});
      jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(true));

      fixture = TestBed.createComponent(ContactsComponent);
      const component = fixture.componentInstance;

      const contactsPanelComponent = {
        reset: jest.fn(),
      };
      component.contactsPanel = contactsPanelComponent as Partial<ContactsPanelComponent> as ContactsPanelComponent;
      fixture.detectChanges();

      component.mepGrid = <MEPGridComponent>{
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
    jest.spyOn(contactsFacadeStub, 'alterActionContactStatus$', 'get').mockReturnValue(of(false));

    const openPanelSpy = jest.spyOn(contactsFacade, 'openPanel').mockImplementation(() => {});

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.mepGrid = <MEPGridComponent>{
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
    const openPanelSpy = jest.spyOn(contactsFacade, 'openPanel').mockImplementation(() => {});

    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.mepGrid = <MEPGridComponent>{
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
    const openPanelSpy = jest.spyOn(contactsFacade, 'openPanel').mockImplementation(() => {});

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
      const addSpy = jest.spyOn(component, 'createContact');

      component.onActionItemClicked('create');

      expect(addSpy).toHaveBeenCalled();
    });

    it('should not call createEstimate() if action is not create', () => {
      const fixture = TestBed.createComponent(ContactsComponent);
      const component = fixture.componentInstance;

      const addSpy = jest.spyOn(component, 'createContact');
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
    jest.spyOn(contactsFacadeStub, 'isPanelOpen$', 'get').mockReturnValue(of(true));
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
    jest.spyOn(contactsFacadeStub, 'openPanel');
    component.onOpenContactsPanel();
    expect(contactsFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('should close the contacts side panel', () => {
    jest.spyOn(contactsFacadeStub, 'closePanel');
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
    jest.spyOn(contactsFacadeStub, 'saveContact');
    component.onSaveContact(contact);
    expect(contactsFacadeStub.saveContact).toHaveBeenCalledTimes(1);
    expect(contactsFacadeStub.saveContact).toHaveBeenCalledWith(contact);
  });

  it('should call contactsFacade.deleteContact if dialogResult is true', async () => {
    const contactsFacade = TestBed.inject(ContactsFacade);

    const deleteContactSpy = jest.spyOn(contactsFacade, 'deleteContact').mockImplementation(() => {});
    const dialogService = TestBed.inject(MepDialogService);

    jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.deleteSelectedContact(<any>{ id: 'test' });

    await fixture.whenStable();

    expect(deleteContactSpy).toHaveBeenCalledWith('test');
  });

  it('should not call contactsFacade.deleteContact and deselect all rows if dialogResult is false', async () => {
    const contactsFacade = TestBed.inject(ContactsFacade);
    const deleteContactSpy = jest.spyOn(contactsFacade, 'deleteContact').mockImplementation(() => {});

    const dialogService = TestBed.inject(MepDialogService);
    jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
    const fixture = TestBed.createComponent(ContactsComponent);
    const component = fixture.componentInstance;
    component.mepGrid = <MEPGridComponent>{
      dxGrid: {
        instance: { deselectAll() {} },
      },
    };
    const deselectAllSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
    fixture.detectChanges();

    component.deleteSelectedContact(<any>{ id: 'test' });

    await fixture.whenStable();

    expect(deleteContactSpy).not.toHaveBeenCalledWith('test');
    expect(deselectAllSpy).not.toHaveBeenCalled();
  });

  describe('onDeleteContact', () => {
    it('should call deleteContact action', () => {
      jest.useFakeTimers();
      const id = '__id__';

      const deleteContactSpy = jest.spyOn(contactsFacadeStub, 'deleteContact');
      component.onDeleteContact(id);
      jest.advanceTimersByTime(1000);

      expect(deleteContactSpy).toHaveBeenCalledWith(id);
    });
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

      const changeEditingSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'selectRowsByIndexes');
      component.onKeepEditing();

      expect(changeEditingSpy).toHaveBeenCalled();
    });
  });

  [{ isEdit: true }, { isEdit: false }].forEach((item) => {
    it('should return true if the component was just created', () => {
      jest.spyOn(contactsFacadeStub, 'loadedContactsStatus$', 'get').mockReturnValue(of(true));
      jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of([]));
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const formChanged = {
        isChangedForm: false,
        isEdit: item.isEdit,
      };
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            getRowIndexByKey() {},
            getSelectedRowKeys() {
              return [];
            },
          },
        },
      };

      component.onFormContactChanged(formChanged);
      fixture.detectChanges();

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });
  });

  [{ isEdit: true }, { isEdit: false }].forEach((item) => {
    it('should return false if there are changes on the form and cancel discard changes', () => {
      jest.useFakeTimers();
      const dialogService = TestBed.inject(MepDialogService);
      jest.spyOn(contactsFacadeStub, 'loadedContactsStatus$', 'get').mockReturnValue(of(true));
      jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of([]));
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      const formChanged = {
        isChangedForm: true,
        isEdit: item.isEdit,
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
      if (item.isEdit) {
        confirmSpy = jest.spyOn(dialogService, 'quitEditingConfirmation').mockReturnValue({ afterClosed$: of(false) });
      } else {
        confirmSpy = jest.spyOn(dialogService, 'quitCreatingConfirmation').mockReturnValue({ afterClosed$: of(false) });
      }

      const result$ = component.canDeactivate() as Observable<boolean>;
      jest.advanceTimersByTime(1000);

      expect(confirmSpy).toHaveBeenCalled();
      result$.subscribe((result) => {
        fixture.detectChanges();
        expect(result).toBeFalsy();
      });
    });
  });

  [{ isEdit: true }, { isEdit: false }].forEach((item) => {
    it('should return true if there are changes on the form and cancel discard changes', () => {
      jest.useFakeTimers();
      const dialogService = TestBed.inject(MepDialogService);
      jest.spyOn(contactsFacadeStub, 'loadedContactsStatus$', 'get').mockReturnValue(of(true));
      jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of([]));
      fixture = TestBed.createComponent(ContactsComponent);
      component = fixture.componentInstance;
      const formChanged = {
        isChangedForm: true,
        isEdit: item.isEdit,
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
      if (item.isEdit) {
        confirmSpy = jest.spyOn(dialogService, 'quitEditingConfirmation').mockReturnValue({ afterClosed$: of(true) });
      } else {
        confirmSpy = jest.spyOn(dialogService, 'quitCreatingConfirmation').mockReturnValue({ afterClosed$: of(true) });
      }

      const result$ = component.canDeactivate() as Observable<boolean>;
      jest.advanceTimersByTime(1000);

      expect(confirmSpy).toHaveBeenCalled();
      result$.subscribe((result) => {
        fixture.detectChanges();
        expect(result).toBeTruthy();
      });
    });
  });

  it('should set hasContacts to true if contacts has a length greater than 0', () => {
    jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of(contacts));

    const testFixture = TestBed.createComponent(ContactsComponent);
    const component = testFixture.componentInstance;
    component.hasContacts = false;

    testFixture.detectChanges();

    expect(component.hasContacts).toBeTruthy();
  });

  it('should not set hasContacts to true if contacts does not have a length greater than 0', () => {
    jest.spyOn(contactsFacadeStub, 'contacts$', 'get').mockReturnValue(of([]));

    const testFixture = TestBed.createComponent(ContactsComponent);
    const component = testFixture.componentInstance;

    testFixture.detectChanges();

    expect(component.hasContacts).toBeFalsy();
  });
});
