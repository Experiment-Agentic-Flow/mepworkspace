import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ContactsPanelComponent } from './contacts-panel.component';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

describe('ContactsPanelComponent', () => {
  let component: ContactsPanelComponent;
  let fixture: ComponentFixture<ContactsPanelComponent>;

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
  }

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

  it('should emit an event which indicates closing of the contacts side panel', () => {
    spyOn(component.closeContactsPanel, 'emit');

    component.closePanel();

    expect(component.closeContactsPanel.emit).toHaveBeenCalledWith('close');
  });

  it('should have email validator on email form control', fakeAsync(() => {
    const contact: Contact = {
      id: '1',
      firstName: '',
      lastName: 'Smith',
      email: 'invalid',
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

  it('should have required validator on last name form control', fakeAsync(() => {
    const contact: Contact = {
      id: '1',
      firstName: '',
      lastName: '',
      email: '',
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
    expect(lastNameValidator).toEqual({ required: true });
  }));

  it('clearPanel() should clear form', () => {
    component.clearPanel();
    expect(component.contactForm.get('firstName').value).toBeNull();
    expect(component.contactForm.get('lastName').value).toBeNull();
    expect(component.contactForm.get('email').value).toBeNull();
    expect(component.contactForm.get('company').value).toBeNull();
  });

  it('should close panel', () => {
    spyOn(component.closeContactsPanel, 'emit');
    fixture.detectChanges();

    component.closePanel();

    expect(component.closeContactsPanel.emit).toHaveBeenCalled();
    expect(component.isIncompleteForm).toBe(false);
  });

  it('onOpenPanel should clear panel', () => {
    spyOn(component,'clearPanel');
    fixture.detectChanges();

    component.onOpenPanel();

    expect(component.clearPanel).toHaveBeenCalledTimes(1);
    expect(component.isIncompleteForm).toBe(false);
  });


  it('should not submit contact when the form is invalid', () => {
    spyOn(component.saveContact, 'emit');
    spyOnProperty(component.contactForm,'invalid').and.returnValue(true);

    component.onSubmit();

    expect(component.saveContact.emit).not.toHaveBeenCalled();
    expect(component.isIncompleteForm).toBe(true);
  });


  it('should set empty on fields that are not completed', fakeAsync(() => {
    spyOn(component.saveContact, 'emit').and.callThrough();
    spyOnProperty(component.contactForm,'invalid').and.returnValue(false);
    const setSpyFirstName = spyOn(component.contactForm.get('firstName'), 'setValue');
    const setSpyLastName = spyOn(component.contactForm.get('lastName'), 'setValue');
    const setSpyEmail = spyOn(component.contactForm.get('email'), 'setValue');
    const setSpyCompany = spyOn(component.contactForm.get('company'), 'setValue');
    const contact: Contact = {
      id: '',
      firstName: null,
      lastName: null,
      email: null,
      company: null,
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

    component.onSubmit();

    expect(setSpyFirstName).toHaveBeenCalledWith('');
    expect(setSpyLastName).toHaveBeenCalledWith('');
    expect(setSpyEmail).toHaveBeenCalledWith('');
    expect(setSpyCompany).toHaveBeenCalledWith('');

  }));

  it('should trim values form', fakeAsync(() => {
    const contact: Contact = {
      id: '',
      firstName: "John   ",
      lastName: "Smith   ",
      email: "email@email.com    ",
      company: "Trimble    ",
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const contactSaved: Contact = {
      id: '',
      firstName: "John",
      lastName: "Smith",
      email: "email@email.com",
      company: "Trimble",
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    component.contactForm.patchValue(contact);
    spyOn(component.saveContact, 'emit').and.callThrough();
    spyOnProperty(component.contactForm,'invalid').and.returnValue(false);
    fixture.detectChanges();
    tick();

    component.onSubmit();

    expect(component.saveContact.emit).toHaveBeenCalledWith(contactSaved);

  }));
});
