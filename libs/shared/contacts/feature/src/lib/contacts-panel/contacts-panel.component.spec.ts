import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ContactsPanelComponent } from './contacts-panel.component';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { using } from 'jasmine-test-cases';
import * as dialog from 'devextreme/ui/dialog';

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

  @Component({ selector: 'mep-contacts', template: '' })
  class ContactsComponent {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactsPanelComponent, SliderPanelStub],
      imports: [TranslocoTestingModule, ReactiveFormsModule, RouterTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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

  describe('onClosePanel', () => {
    it('should call reset when are no changes in the form', () => {
      spyOn(component, 'reset');

      component.onClosePanel();

      expect(component.reset).toHaveBeenCalledTimes(1);
    });

    it('should emit close event when are no changes in the form', () => {
      spyOn(component.closeContactsPanel, 'emit');

      component.onClosePanel();

      expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
    });

    using
      .cases([true], [false])
      .it('should not close panel when the form is changed and not have answer from confirmation dialog', (isEdit) => {
        component.isEdit = isEdit;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        spyOn(component.closeContactsPanel, 'emit');

        component.onClosePanel();

        expect(component.closeContactsPanel.emit).not.toHaveBeenCalled();
      });

    using.cases([true], [false]).it(
      'should close panel when the form is changed and the dialog result is true',
      fakeAsync((isEdit) => {
        component.isEdit = isEdit;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();

        spyOn(component.closeContactsPanel, 'emit');

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(true);
          },
        });

        component.onClosePanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();

        expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
      })
    );

    using.cases([true], [false]).it(
      'should reset when the form is changed and the dialog result is true',
      fakeAsync((isEdit) => {
        component.isEdit = isEdit;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();

        spyOn(component, 'reset');

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(true);
          },
        });

        component.onClosePanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();
        expect(component.reset).toHaveBeenCalledTimes(1);
      })
    );

    using.cases([true], [false]).it(
      'should not close panel when the form is changed and the dialog result is false',
      fakeAsync((isEdit) => {
        component.isEdit = isEdit;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();

        spyOn(component.closeContactsPanel, 'emit');

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(false);
          },
        });

        component.onClosePanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();

        expect(component.closeContactsPanel.emit).not.toHaveBeenCalled();
      })
    );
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
    expect(component.contactForm.get('company').value).toBeNull();
    expect(component.isOnSubmit).toBeFalsy();
  });

  describe('onOpenPanel', () => {
    it('onOpenPanel should reset panel', () => {
      spyOn(component, 'reset');

      component.onOpenPanel();

      expect(component.reset).toHaveBeenCalledTimes(1);
    });

    it('onOpenPanel should not reset panel if the form are undefined', () => {
      component.selectedContact = emptyContact;
      fixture.detectChanges();
      component.contactForm = undefined;

      component.onOpenPanel();

      expect(component.isEdit).toEqual(false);
    });

    it('should switch contact on panel when the form is changed and the dialog result is true', fakeAsync(() => {
      component.isEdit = true;
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.selectedContact = {
        id: '1',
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

      spyOn<any>(component, 'resetAndPatch');

      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });

      component.onOpenPanel();
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();

      expect(component['resetAndPatch']).toHaveBeenCalledTimes(1);
    }));

    it('should switch to create contact on panel when the form is changed and the dialog result is true', fakeAsync(() => {
      component.isEdit = false;
      component.contactForm.markAsDirty();
      component.contactForm.markAsTouched();
      component.selectedContact = {
        id: '',
        firstName: null,
        lastName: null,
        email: null,
        phoneNumber: '',
        company: null,
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };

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
    }));

    const testCases = [
      {
        contact: {
          id: '1',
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
        isEdit: true,
      },
      {
        contact: {
          id: '',
          firstName: null,
          lastName: null,
          email: null,
          phoneNumber: '',
          company: null,
          addressLine1: '',
          addressLine2: '',
          city: '',
          stateProvince: '',
          postalCode: '',
          country: '',
        },
        isEdit: false,
      },
    ];

    testCases.forEach((test) => {
      it('should set isEdit value based on the selectedContact object input', () => {
        component.selectedContact = test.contact;
        fixture.detectChanges();

        component.onOpenPanel();

        expect(component.isEdit).toEqual(test.isEdit);
      });

      it('should not switch contact on panel when the form is changed and not have answwer from confirmation dialog', () => {
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        component.selectedContact = test.contact;

        spyOn(component, 'reset');

        component.onOpenPanel();

        expect(component.reset).not.toHaveBeenCalled();
      });

      it('should switch contact on panel when the form is changed and the dialog result is true', fakeAsync(() => {
        component.isEdit = test.isEdit;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        component.selectedContact = test.contact;
        if (test.contact.id === '1') {
          spyOn<any>(component, 'resetAndPatch');
        } else {
          spyOn(component, 'reset');
        }

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(true);
          },
        });

        component.onOpenPanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();

        if (test.contact.id === '1') {
          expect(component['resetAndPatch']).toHaveBeenCalledTimes(1);
        } else {
          expect(component.reset).toHaveBeenCalledTimes(1);
        }
      }));

      it('should not switch contact on panel when the dialog result is false', fakeAsync(() => {
        component.isEdit = test.isEdit;
        component.contactForm.markAsDirty();
        component.contactForm.markAsTouched();
        component.selectedContact = test.contact;
        spyOn(component, 'reset');

        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(false);
          },
        });

        component.onOpenPanel();
        tick(1000);

        expect(confirmSpy).toHaveBeenCalled();

        expect(component.reset).not.toHaveBeenCalled();
      }));
    });
  });

  using
    .cases([''], [' '], [null], [undefined])
    .it(
      'should show warning when last name is empty, empty with space, null or undefined and create button is pressed',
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
      'should not show warning when last name is empty, empty with sapce, null or undefined and create button is not pressed',
      (lastName) => {
        component.lastName.setValue(lastName);

        expect(component.lastName.errors).toBeDefined();
        expect(component.showWarningForInvalidLastName).toBeFalsy();
      }
    );

  it('should not show warning when last name is valid and button create is pressed', () => {
    component.lastName.setValue('lastName');
    component.isOnSubmit = true;

    expect(component.lastName.errors).toBeNull();
    expect(component.showWarningForInvalidLastName).toBe(false);
  });

  it('should show warning when email is not valid and create button is pressed', () => {
    component.email.setValue('kevinmark');
    component.isOnSubmit = true;

    expect(component.email.errors).toBeDefined();
    expect(component.showWarningForInvalidEmail).toBe(true);
  });

  it('should not show warning when email is valid and create button is pressed', () => {
    component.email.setValue('kevinmark@gmail.com');
    component.isOnSubmit = true;

    expect(component.email.errors).toBeNull();
    expect(component.showWarningForInvalidEmail).toBe(false);
  });

  it('should not show warning when email is not valid and create button is not pressed', () => {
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

    it('should trim values form', fakeAsync(() => {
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

    it('should emit closeContactsPanel event when onSubmit() method is called and there is a valid form', () => {
      component.selectedContact = testContact;
      spyOn(component.closeContactsPanel, 'emit');
      spyOnProperty(component.contactForm, 'invalid').and.returnValue(false);
      fixture.detectChanges();

      component.onSubmit();

      expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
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
    const selectedContact = testContact;
    selectedContact.id = '1';
    component.selectedContact = selectedContact;
    fixture.detectChanges();

    const result = component.selectedContact;

    expect(result).toEqual(selectedContact);
  });

  it('onDelete should emit delete event', () => {
    spyOn(component.deleteContact, 'emit');
    component.selectedContact = testContact;
    fixture.detectChanges();

    component.onDelete();

    expect(component.deleteContact.emit).toHaveBeenCalled();
  });
});
