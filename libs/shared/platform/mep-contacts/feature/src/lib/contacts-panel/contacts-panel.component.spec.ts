import { Component, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ContactsPanelComponent } from './contacts-panel.component';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { of } from 'rxjs';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

describe('ContactsPanelComponent', () => {
  let component: ContactsPanelComponent;
  let fixture: ComponentFixture<ContactsPanelComponent>;

  const testContact: Contact = {
    id: '',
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

  const testContactWithId = testContact;
  testContactWithId.id = '1';

  const emptyContact: Contact = {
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

  @Component({
    selector: 'mep-slider-panel',
    template: '',
    standalone: false,
  })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = '320px';
    @Input() panelTopPosition: string = null;
    @Input() panelHeight: string = null;
    @Input() showMepBusy = true;
    @Input() mepBusySize = 'medium';
  }

  const mockedTranslationMap = {
    Countryity: 'Test',
    DE: 'Test',
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return 'Countryity';
    },
    translateObject() {
      return mockedTranslationMap;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const dialogServiceStub: MepDialogService = <any>{
    quitCreatingConfirmation() {
      return { afterClosed$: of(undefined) };
    },
    quitEditingConfirmation() {
      return { afterClosed$: of(undefined) };
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ContactsPanelComponent, SliderPanelStub],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ReactiveFormsModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create not null contact form', () => {
    expect(component.contactForm).not.toBeNull();
  });

  describe('closePanel', () => {
    it('should call reset', () => {
      jest.spyOn(component, 'reset');
      component.closePanel();

      expect(component.reset).toHaveBeenCalledTimes(1);
    });

    it('should emit close event ', () => {
      jest.spyOn(component.closeContactsPanel, 'emit');
      component.closePanel();

      expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
    });
  });

  it('should have email validator on email form control', () => {
    const contact: Contact = {
      id: '1',
      firstName: '',
      lastName: 'Smith',
      email: 'invalid',
      phoneNumber: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    component.contactForm.patchValue(contact);
    fixture.detectChanges();

    const control = component.contactForm.controls['email'];
    const emailValidator = control.validator(control);
    expect(emailValidator).toEqual({ email: true });
  });

  it('should have whitespace validator on company form control', () => {
    const contact = {
      id: '1',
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

    component.contactForm.patchValue(contact);

    const control = component.contactForm.controls['company'];
    const companyValidator = control.validator(control);

    expect(companyValidator).toEqual({ whitespace: true });
  });

  it('reset() should clear form', () => {
    component.reset();

    expect(component['getContactFromForm']()).toEqual(emptyContact);
    expect(component.isOnSubmit).toBeFalsy();
  });

  [emptyContact, null, undefined].forEach((contact) => {
    it('should reset panel on create and no changes on form', () => {
      component.selectedContact = contact;

      const resetSpy = jest.spyOn(component, 'reset');
      component.onOpenPanel();

      expect(resetSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not to anything if the awaitingEditing is true', () => {
    component.awaitingEditing = true;

    const dialogSpy = jest.spyOn(component, 'reset');

    component.onOpenPanel();

    expect(dialogSpy).toHaveBeenCalledTimes(0);
  });

  it('should set the selectedCountry when the form is changed and the dialog result is true', () => {
    jest.useFakeTimers();
    component.contactForm.markAsDirty();
    component.contactForm.markAsTouched();
    component.selectedContact = testContactWithId;
    component.selectedContact.country = 'DE';

    const confirmSpy = jest
      .spyOn(dialogServiceStub, 'quitCreatingConfirmation')
      .mockReturnValue({ afterClosed$: of(true) });

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = jest.spyOn(translocoService, 'translate').mockReturnValue('Germany');

    const expectedCountry = { code: 'DE', name: 'Germany' };

    component.onOpenPanel();
    jest.advanceTimersByTime(1000);

    expect(confirmSpy).toHaveBeenCalled();
    expect(component.selectedCountry).toEqual(expectedCountry);
    expect(translationSpy).toHaveBeenCalled();
  });

  ['France', '', undefined, null].forEach((invalidCountry) => {
    it('onOpenPanel should set the selectedCountry to null when the country value is invalid', () => {
      jest.useFakeTimers();

      component.selectedContact = testContactWithId;
      component.selectedContact.country = invalidCountry;

      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = jest.spyOn(translocoService, 'translate');

      component.onOpenPanel();
      fixture.detectChanges();
      jest.advanceTimersByTime(1000);

      expect(component.selectedCountry).toBeNull();
    });
  });

  it('onOpenPanel should reset the form when selectedContact is null', () => {
    jest.useFakeTimers();
    component.selectedContact = null;

    component.onOpenPanel();
    fixture.detectChanges();
    jest.advanceTimersByTime(1000);

    expect(component.selectedCountry).toBeNull();
    expect(component['getContactFromForm']()).toEqual(emptyContact);
  });

  ['', undefined, null].forEach((invalidId) => {
    it('onOpenPanel should reset the form when selectedContact has invalid id', () => {
      jest.useFakeTimers();

      component.selectedContact = {
        id: invalidId,
        firstName: 'John',
        lastName: 'Smith',
        email: 'email@email.com',
        phoneNumber: '074751',
        company: 'Trimble',
        addressLine1: 'tesrse',
        addressLine2: 'tersli',
        city: 'Potrea',
        stateProvince: 'Voea',
        postalCode: '2058',
        country: 'DE',
      };

      component.onOpenPanel();
      fixture.detectChanges();

      jest.advanceTimersByTime(1000);

      expect(component.selectedCountry).toBeNull();
      expect(component['getContactFromForm']()).toEqual(emptyContact);
    });
  });

  it('onOpenPanel should set the data in the form when selectedContact is valid', () => {
    const testContact: Contact = {
      id: '555',
      firstName: 'John',
      lastName: 'Smith',
      email: 'email@email.com',
      phoneNumber: '074751',
      company: 'Trimble',
      addressLine1: 'tesrse',
      addressLine2: 'tersli',
      city: 'Potrea',
      stateProvince: 'Voea',
      postalCode: '2058',
      country: 'DE',
    };
    component.awaitingEditing = false;
    component.isPanelOpen = true;
    component.selectedContact = testContact;

    component.onOpenPanel();
    fixture.detectChanges();

    expect(component['getContactFromForm']()).toEqual(testContact);
  });

  [emptyContact, null, undefined].forEach((contact) => {
    it('should switch to create contact on panel when the form is changed and the dialog result is true', () => {
      jest.useFakeTimers();

      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.selectedContact = contact;
      const resetSpy = jest.spyOn(component, 'reset');

      const confirmSpy = jest
        .spyOn(dialogServiceStub, 'quitCreatingConfirmation')
        .mockReturnValue({ afterClosed$: of(true) });

      component.onOpenPanel();
      jest.advanceTimersByTime(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(resetSpy).toHaveBeenCalledTimes(1);
    });
  });

  const testCases = [
    {
      contact: testContactWithId,
      isEdit: true,
    },
    {
      contact: emptyContact,
      isEdit: false,
    },
    {
      contact: null,
      isEdit: false,
    },
    {
      contact: undefined,
      isEdit: false,
    },
  ];

  testCases.forEach((test) => {
    it('should set isEdit value based on the selectedContact object input when form not changed', () => {
      component.selectedContact = test.contact;
      fixture.detectChanges();

      component.onOpenPanel();

      expect(component.isEdit).toEqual(test.isEdit);
    });
  });

  testCases.forEach((test) => {
    it('should set isEdit value based on the selectedContact object input when form changed and dialog result confirm the action', () => {
      jest.useFakeTimers();
      component.selectedContact = test.contact;
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      fixture.detectChanges();

      jest.spyOn(dialogServiceStub, 'quitCreatingConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.onOpenPanel();
      jest.advanceTimersByTime(1000);

      expect(component.isEdit).toEqual(test.isEdit);
    });
  });

  testCases.forEach((test) => {
    it('should keep form value when form changed and try to change contact and dialog result cancel the action', () => {
      jest.useFakeTimers();
      component.selectedContact = test.contact;
      const formContact = testContact;
      formContact.id = '2';
      formContact.country = 'DE';
      component.contactForm.patchValue(formContact);
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();

      fixture.detectChanges();
      jest.spyOn(dialogServiceStub, 'quitCreatingConfirmation').mockReturnValue({ afterClosed$: of(false) });

      component.onOpenPanel();
      jest.advanceTimersByTime(1000);

      expect(component.selectedContact).toEqual(formContact);
    });
  });

  [true, false].forEach((isEdit) => {
    it('should keep isEdit value when form changed and dialog result cancel the action', () => {
      jest.useFakeTimers();

      component.selectedContact = testContactWithId;
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.isEdit = isEdit;
      fixture.detectChanges();

      if (isEdit) {
        jest.spyOn(dialogServiceStub, 'quitEditingConfirmation').mockReturnValue({ afterClosed$: of(false) });
      } else {
        jest.spyOn(dialogServiceStub, 'quitCreatingConfirmation').mockReturnValue({ afterClosed$: of(false) });
      }

      component.onOpenPanel();
      jest.advanceTimersByTime(1000);

      expect(component.isEdit).toEqual(isEdit);
    });
  });

  testCases.forEach((test) => {
    it('should not switch contact on panel when the form is changed and not have answer from confirmation dialog', () => {
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.selectedContact = test.contact;

      jest.spyOn(component, 'reset');
      jest.spyOn<any, any>(component, 'resetAndPatch');
      component.onOpenPanel();

      expect(component.reset).not.toHaveBeenCalled();
      expect(component['resetAndPatch']).not.toHaveBeenCalled();
    });
  });

  testCases.forEach((test) => {
    it('should not switch contact on panel when the dialog result is false', () => {
      jest.useFakeTimers();
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.selectedContact = test.contact;
      jest.spyOn(component, 'reset');
      jest.spyOn<any, any>(component, 'resetAndPatch');

      const confirmSpy = jest
        .spyOn(dialogServiceStub, 'quitCreatingConfirmation')
        .mockReturnValue({ afterClosed$: of(false) });

      component.onOpenPanel();
      jest.advanceTimersByTime(1000);

      expect(confirmSpy).toHaveBeenCalled();

      expect(component.reset).not.toHaveBeenCalled();
      expect(component['resetAndPatch']).not.toHaveBeenCalled();
    });
  });

  ['', ' ', null, undefined].forEach((company) => {
    it('get() company should show warning when company is empty, empty with space, null or undefined and create button is pressed', () => {
      component.company.setValue(company);
      component.isOnSubmit = true;

      expect(component.company.errors).toBeDefined();
      expect(component.showWarningForInvalidCompany).toBe(true);
    });
  });

  ['', ' ', null, undefined].forEach((company) => {
    it('get() company should not show warning when company is empty, empty with space, null or undefined and create button is not pressed', () => {
      component.company.setValue(company);

      expect(component.company.errors).toBeDefined();
      expect(component.showWarningForInvalidCompany).toBeFalsy();
    });
  });

  it('get() company should not show warning when company is valid and button create is pressed', () => {
    component.company.setValue('company');
    component.isOnSubmit = true;

    expect(component.company.errors).toBeNull();
    expect(component.showWarningForInvalidCompany).toBe(false);
  });

  it('get() email should show warning when email is not valid and create button is pressed', () => {
    component.email.setValue('kevinmark');
    component.isOnSubmit = true;

    expect(component.email.errors).toBeDefined();
    expect(component.showWarningForInvalidEmail).toBe(true);
  });

  it('get() email should not show warning when email is valid and create button is pressed', () => {
    component.email.setValue('kevinmark@gmail.com');
    component.isOnSubmit = true;

    expect(component.email.errors).toBeNull();
    expect(component.showWarningForInvalidEmail).toBe(false);
  });

  it('get() email should not show warning when email is not valid and create button is not pressed', () => {
    component.email.setValue('kevinmark');

    expect(component.email.errors).toBeDefined();
    expect(component.showWarningForInvalidEmail).toBeFalsy();
  });

  describe('onSubmit', () => {
    it('should not save contact when the form is invalid', () => {
      jest.spyOn(component.saveContact, 'emit');
      jest.spyOn(component.contactForm, 'invalid', 'get').mockReturnValue(true);

      component.onSubmit();

      expect(component.saveContact.emit).not.toHaveBeenCalled();
      expect(component.isOnSubmit).toBe(true);
    });

    it('should set empty on fields that are not completed', () => {
      jest.spyOn(component.saveContact, 'emit');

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
      jest.spyOn(component.contactForm, 'invalid', 'get').mockReturnValue(false);

      component.contactForm.patchValue(emptyContact);
      fixture.detectChanges();

      component.onSubmit();

      expect(component.saveContact.emit).toHaveBeenCalledWith(expectedContact);
    });

    it('should trim values from the form', () => {
      jest.useFakeTimers();
      const contact: Contact = {
        id: '  ',
        firstName: 'John   ',
        lastName: 'Smith   ',
        email: 'email@email.com    ',
        phoneNumber: '',
        company: 'Trimble    ',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const contactSaved: Contact = {
        id: '',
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
      component.contactForm.patchValue(contact);

      jest.spyOn(component.saveContact, 'emit');
      jest.spyOn(component.contactForm, 'invalid', 'get').mockReturnValue(false);

      fixture.detectChanges();
      jest.advanceTimersByTime(1000);

      component.onSubmit();

      expect(component.saveContact.emit).toHaveBeenCalledWith(contactSaved);
    });

    it('should emit saveContact event when onSubmit() method is called and there is a valid form', () => {
      jest.spyOn(component.saveContact, 'emit');
      jest.spyOn(component.contactForm, 'invalid', 'get').mockReturnValue(false);

      component.selectedContact = testContact;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.saveContact.emit).toHaveBeenCalledTimes(1);
    });
  });

  it('should emit contactChanged on change form', () => {
    const emitSpy = jest.spyOn(component.contactChanged, 'emit');

    component.onChange(<any>{});
    fixture.detectChanges();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('get() selectedContact should get the selected Contact', () => {
    component.isPanelOpen = true;
    const selectedContact = testContactWithId;
    component.selectedContact = selectedContact;
    fixture.detectChanges();

    const result = component.selectedContact;

    expect(result).toEqual(selectedContact);
  });

  it('onCountryChange should set the selectedCountry with all detail when country code exist on accepted list', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };

    const translationSpy = jest.spyOn(translocoService, 'translate').mockReturnValue('Germany');

    const expectedCountry = { code: 'DE', name: 'Germany' };

    component.onCountryChange('DE');
    fixture.detectChanges();

    expect(component.selectedCountry).toEqual(expectedCountry);
    expect(translationSpy).toHaveBeenCalled();
  });

  it('onCountryChange should set the selectedCountry to null when country is not exist on accepted list', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };

    component.onCountryChange('IMPOSIBLE');
    fixture.detectChanges();

    expect(component.selectedCountry).toBeNull();
  });

  describe('focusCompanyInput', () => {
    it('should focus on the company input field when it exists', () => {
      const mockElement = {
        focus: jest.fn(),
      };

      component.companyInput = { nativeElement: mockElement } as any;

      (component as any).focusCompanyInput();

      expect(mockElement.focus).toHaveBeenCalledTimes(1);
    });
  });

  describe('onOpenPanel', () => {
    it('should call focusCompanyInput when executed', () => {
      const spy = jest.spyOn(component as any, 'focusCompanyInput');
      component.selectedContact = emptyContact;

      component.onOpenPanel();

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
