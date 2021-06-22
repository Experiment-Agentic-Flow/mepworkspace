import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ContactsPanelComponent } from './contacts-panel.component';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import * as dialog from 'devextreme/ui/dialog';
import { debug } from 'console';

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
    firstName: null,
    lastName: null,
    email: null,
    phoneNumber: null,
    company: null,
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateProvince: '',
    postalCode: '',
    country: '',
  };

  @Component({ selector: 'mep-slider-panel', template: '' })
  class SliderPanelStub {
    @Input() canTrapFocus = true;
    @Input() isOpen = false;
    @Input() isFooterHidden = false;
    @Input() isHeaderHidden = false;
    @Input() showCloseBtn = true;
    @Input() panelWidth = 320;
    @Input() panelTopPosition = 48;
    @Input() panelHeight = 'calc(100% - 48px)';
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactsPanelComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule, RouterTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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
      spyOn(component, 'reset');

      component.closePanel();

      expect(component.reset).toHaveBeenCalledTimes(1);
    });

    it('should emit close event ', () => {
      spyOn(component.closeContactsPanel, 'emit');

      component.closePanel();

      expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
    });
  });

  it('should have email validator on email form control', fakeAsync(() => {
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
    tick();

    const control = component.contactForm.controls['email'];
    const emailValidator = control.validator(control);
    expect(emailValidator).toEqual({ email: true });
  }));

  it('should have whitespace validator on last name form control', fakeAsync(() => {
    const contact: Contact = {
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
    fixture.detectChanges();
    tick();

    const control = component.contactForm.controls['lastName'];
    const lastNameValidator = control.validator(control);
    expect(lastNameValidator).toEqual({ whitespace: true });
  }));

  it('reset() should clear form', () => {
    component.reset();

    expect(component.contactForm.get('firstName').value).toBeNull();
    expect(component.contactForm.get('lastName').value).toBeNull();
    expect(component.contactForm.get('email').value).toBeNull();
    expect(component.contactForm.get('phoneNumber').value).toBeNull();
    expect(component.contactForm.get('company').value).toBeNull();
    expect(component.contactForm.get('addressLine1').value).toBeNull();
    expect(component.contactForm.get('addressLine2').value).toBeNull();
    expect(component.contactForm.get('city').value).toBeNull();
    expect(component.contactForm.get('stateProvince').value).toBeNull();
    expect(component.contactForm.get('postalCode').value).toBeNull();
    expect(component.contactForm.get('country').value).toBeNull();
    expect(component.isOnSubmit).toBeFalsy();
  });

  describe('onOpenPanel', () => {
    using
      .cases([emptyContact], [null], [undefined])
      .it('should reset panel on create and no changes on form', (contact) => {
        component.selectedContact = contact;

        spyOn(component, 'reset');

        component.onOpenPanel();

        expect(component.reset).toHaveBeenCalledTimes(1);
      });

    it('should set the selectedCountry when the form is changed and the dialog result is true', fakeAsync(() => {
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.selectedContact = testContactWithId;
      component.selectedContact.country = 'DE';

      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

      const expectedCountry = { code: 'DE', name: 'Germany' };

      component.onOpenPanel();
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(component.selectedCountry).toEqual(expectedCountry);
      expect(translationSpy).toHaveBeenCalled();
    }));

    using.cases(['France'], [''], [undefined], [null]).it(
      'onOpenPanel should set the selectedCountry to null when the country value is invalid',
      fakeAsync((invalidCountry) => {
        component.selectedContact = testContactWithId;
        component.selectedContact.country = invalidCountry;

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

        component.onOpenPanel();
        fixture.detectChanges();
        tick(1000);

        expect(component.selectedCountry).toBeNull();
        expect(translationSpy).toHaveBeenCalledTimes(0);
      })
    );

    it('onOpenPanel should reset the form when selectedContact is null', fakeAsync(() => {
      component.selectedContact = null;

      component.onOpenPanel();
      fixture.detectChanges();
      tick(1000);

      expect(component.selectedCountry).toBeNull();
      expect(component.contactForm.get('id').value).toBeNull();
      expect(component.contactForm.get('firstName').value).toBeNull();
      expect(component.contactForm.get('lastName').value).toBeNull();
      expect(component.contactForm.get('email').value).toBeNull();
      expect(component.contactForm.get('phoneNumber').value).toBeNull();
      expect(component.contactForm.get('company').value).toBeNull();
      expect(component.contactForm.get('addressLine1').value).toBeNull();
      expect(component.contactForm.get('addressLine2').value).toBeNull();
      expect(component.contactForm.get('city').value).toBeNull();
      expect(component.contactForm.get('stateProvince').value).toBeNull();
      expect(component.contactForm.get('postalCode').value).toBeNull();
      expect(component.contactForm.get('country').value).toBeNull();
    }));

    using.cases([''], [undefined], [null]).it(
      'onOpenPanel should reset the form when selectedContact has invalid id',
      fakeAsync((invalidId) => {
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
        tick(1000);

        expect(component.selectedCountry).toBeNull();
        expect(component.contactForm.get('id').value).toBeNull();
        expect(component.contactForm.get('firstName').value).toBeNull();
        expect(component.contactForm.get('lastName').value).toBeNull();
        expect(component.contactForm.get('email').value).toBeNull();
        expect(component.contactForm.get('phoneNumber').value).toBeNull();
        expect(component.contactForm.get('company').value).toBeNull();
        expect(component.contactForm.get('addressLine1').value).toBeNull();
        expect(component.contactForm.get('addressLine2').value).toBeNull();
        expect(component.contactForm.get('city').value).toBeNull();
        expect(component.contactForm.get('stateProvince').value).toBeNull();
        expect(component.contactForm.get('postalCode').value).toBeNull();
        expect(component.contactForm.get('country').value).toBeNull();
      })
    );

    it('onOpenPanel should set the data in the form when selectedContact is valid', fakeAsync(() => {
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
      component.selectedContact = testContact;

      component.onOpenPanel();
      fixture.detectChanges();
      tick(1000);

      expect(component.contactForm.get('id').value).toEqual('555');
      expect(component.contactForm.get('firstName').value).toEqual('John');
      expect(component.contactForm.get('lastName').value).toEqual('Smith');
      expect(component.contactForm.get('email').value).toEqual('email@email.com');
      expect(component.contactForm.get('phoneNumber').value).toEqual('074751');
      expect(component.contactForm.get('company').value).toEqual('Trimble');
      expect(component.contactForm.get('addressLine1').value).toEqual('tesrse');
      expect(component.contactForm.get('addressLine2').value).toEqual('tersli');
      expect(component.contactForm.get('city').value).toEqual('Potrea');
      expect(component.contactForm.get('stateProvince').value).toEqual('Voea');
      expect(component.contactForm.get('postalCode').value).toEqual('2058');
      expect(component.contactForm.get('country').value).toEqual('DE');
    }));

    using.cases([emptyContact], [null], [undefined]).it(
      'should switch to create contact on panel when the form is changed and the dialog result is true',
      fakeAsync((contact) => {
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        component.selectedContact = contact;
        spyOn(component, 'reset');

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(true);
          },
        });

        component.onOpenPanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();
        expect(component.reset).toHaveBeenCalledTimes(1);
      })
    );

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

      it('should set isEdit value based on the selectedContact object input when form changed and dialog result confirm the action', fakeAsync(() => {
        component.selectedContact = test.contact;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        fixture.detectChanges();

        spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(true);
          },
        });

        component.onOpenPanel();
        tick(1000);

        expect(component.isEdit).toEqual(test.isEdit);
      }));

      it('should keep form value when form changed and try to change contact and dialog result cancel the action', fakeAsync(() => {
        component.selectedContact = test.contact;
        const formContact = testContact;
        formContact.id = '2';
        formContact.country = 'DE';
        component.contactForm.patchValue(formContact);
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();

        fixture.detectChanges();

        spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(false);
          },
        });

        component.onOpenPanel();
        tick(1000);

        expect(component.selectedContact).toEqual(formContact);
      }));

      using.cases([true], [false]).it(
        'should keep isEdit value when form changed and dialog result cancel the action',
        fakeAsync((isEdit) => {
          component.selectedContact = test.contact;
          component.contactForm.markAsDirty();
          component.contactForm.markAsTouched();
          component.isEdit = isEdit;
          fixture.detectChanges();

          spyOn(dialog, 'custom').and.returnValue({
            show() {
              return Promise.resolve(false);
            },
          });

          component.onOpenPanel();
          tick(1000);

          expect(component.isEdit).toEqual(isEdit);
        })
      );

      it('should not switch contact on panel when the form is changed and not have answer from confirmation dialog', () => {
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        component.selectedContact = test.contact;

        spyOn(component, 'reset');
        spyOn<any>(component, 'resetAndPatch');

        component.onOpenPanel();

        expect(component.reset).not.toHaveBeenCalled();
        expect(component['resetAndPatch']).not.toHaveBeenCalled();
      });

      it('should not switch contact on panel when the dialog result is false', fakeAsync(() => {
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        component.selectedContact = test.contact;
        spyOn(component, 'reset');
        spyOn<any>(component, 'resetAndPatch');

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(false);
          },
        });

        component.onOpenPanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();

        expect(component.reset).not.toHaveBeenCalled();
        expect(component['resetAndPatch']).not.toHaveBeenCalled();
      }));
    });
  });

  using
    .cases([''], [' '], [null], [undefined])
    .it(
      'get() lastName should show warning when last name is empty, empty with space, null or undefined and create button is pressed',
      (lastName) => {
        component.lastName.setValue(lastName);
        component.isOnSubmit = true;

        expect(component.lastName.errors).toBeDefined();
        expect(component.showWarningForInvalidLastName).toBe(true);
      }
    );

  using
    .cases([''], [' '], [null], [undefined])
    .it(
      'get() lastName should not show warning when last name is empty, empty with space, null or undefined and create button is not pressed',
      (lastName) => {
        component.lastName.setValue(lastName);

        expect(component.lastName.errors).toBeDefined();
        expect(component.showWarningForInvalidLastName).toBeFalsy();
      }
    );

  it('get() lastName should not show warning when last name is valid and button create is pressed', () => {
    component.lastName.setValue('lastName');
    component.isOnSubmit = true;

    expect(component.lastName.errors).toBeNull();
    expect(component.showWarningForInvalidLastName).toBe(false);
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
      spyOn(component.saveContact, 'emit');
      spyOnProperty(component.contactForm, 'invalid').and.returnValue(true);

      component.onSubmit();

      expect(component.saveContact.emit).not.toHaveBeenCalled();
      expect(component.isOnSubmit).toBe(true);
    });

    it('should set empty on fields that are not completed', () => {
      spyOn(component.saveContact, 'emit');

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
      spyOnProperty(component.contactForm, 'invalid').and.returnValue(false);

      component.contactForm.patchValue(emptyContact);
      fixture.detectChanges();

      component.onSubmit();

      expect(component.saveContact.emit).toHaveBeenCalledWith(expectedContact);
    });

    it('should trim values from the form', fakeAsync(() => {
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
      spyOn(component.saveContact, 'emit');
      spyOnProperty(component.contactForm, 'invalid').and.returnValue(false);
      fixture.detectChanges();
      tick();

      component.onSubmit();

      expect(component.saveContact.emit).toHaveBeenCalledWith(contactSaved);
    }));

    it('should emit saveContact event when onSubmit() method is called and there is a valid form', () => {
      spyOn(component.saveContact, 'emit');
      spyOnProperty(component.contactForm, 'invalid').and.returnValue(false);

      component.selectedContact = testContact;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.saveContact.emit).toHaveBeenCalledTimes(1);
    });
  });

  it('should emit contactChanged on change form', () => {
    spyOn(component.contactChanged, 'emit');
    component.onChange(<any>{});
    fixture.detectChanges();

    expect(component.contactChanged.emit).toHaveBeenCalled();
  });

  it('get() selectedContact should get the selected Contact', () => {
    component.isPanelOpen = true;
    const selectedContact = testContactWithId;
    component.selectedContact = selectedContact;
    fixture.detectChanges();

    const result = component.selectedContact;

    expect(result).toEqual(selectedContact);
  });

  describe('onDeleteContact', () => {
    it('should not close the panel when the cancel buttom is pressed', fakeAsync(() => {
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(false);
        },
      });
      spyOn<any>(component, 'closePanel');

      component.selectedContact = testContactWithId;
      fixture.detectChanges();

      component.onDelete();
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(component['closePanel']).not.toHaveBeenCalled();
    }));

    it('should not emit delete action when the cancel buttom is pressed', fakeAsync(() => {
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(false);
        },
      });

      spyOn(component.deleteContact, 'emit');

      component.selectedContact = testContactWithId;
      fixture.detectChanges();

      component.onDelete();
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(component.deleteContact.emit).not.toHaveBeenCalled();
    }));

    it('should emit delete action when the confirmation buttom is pressed', fakeAsync(() => {
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });

      spyOn(component.deleteContact, 'emit');

      component.selectedContact = testContactWithId;
      fixture.detectChanges();

      component.onDelete();
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      expect(component.deleteContact.emit).toHaveBeenCalledWith(testContactWithId.id);
    }));
  });

  it('onCountryChange should set the selectedCountry with all detail when country code exist on accepted list', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

    const expectedCountry = { code: 'DE', name: 'Germany' };

    component.onCountryChange('DE');
    fixture.detectChanges();

    expect(component.selectedCountry).toEqual(expectedCountry);
    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('onCountryChange should set the selectedCountry to null when country is not exist on accepted list', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translateObject = () => <any>{ DE: 'DE' };

    component.onCountryChange('IMPOSIBLE');
    fixture.detectChanges();

    expect(component.selectedCountry).toBeNull();
  });
});
