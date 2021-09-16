import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ContactDetailsComponent } from './contact-details.component';

import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { Directive, Input } from '@angular/core';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import { BehaviorSubject, of } from 'rxjs';
import { By } from '@angular/platform-browser';

import * as dialog from 'devextreme/ui/dialog';

describe('ContactDetailsComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
    @Input() mepBusyPosition;
  }

  const contactsFacadeStub = <any>{
    saveContact(contact) {},
    deleteContact(contact) {},
    get contacts$() {
      return of([]);
    },
    get loadedContactsStatus$() {
      return of();
    },
    get isBusy$() {
      return of();
    },
  };

  const activatedRouteWithQueryParamsMock = <any>{
    snapshot: {
      queryParams: {
        id: '3',
      },
    },
  };

  const activateRouteWithNoQueryParamsMock = <any>{
    snapshot: {
      queryParams: {},
    },
  };

  const customPopupTrueDialogResultSub = <any>{
    show() {
      return Promise.resolve(true);
    },
  };

  const customPopupFalseDialogResultSub = <any>{
    show() {
      return Promise.resolve(false);
    },
  };

  let component: ContactDetailsComponent;
  let fixture: ComponentFixture<ContactDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [ContactDetailsComponent, BusyStubDirective],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContactsFacade, useFactory: () => contactsFacadeStub },
        { provide: ActivatedRoute, useValue: activatedRouteWithQueryParamsMock },
      ],
    }).compileComponents();
  }));

  describe('createComponent', () => {
    it('should create', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);

      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('should have email validator on email form control', fakeAsync(() => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      tick();
      const contact: Contact = {
        id: '1',
        firstName: '',
        lastName: 'Mark',
        email: 'abc',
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

    it('should have whitespaceValidator validator on lastName form control', fakeAsync(() => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      tick();
      const contact: Contact = {
        id: '1',
        firstName: 'Hugo',
        lastName: '',
        email: 'hugomark@gmail.com',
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
      const emailValidator = control.validator(control);
      expect(emailValidator).toEqual({ whitespace: true });
    }));

    using
      .cases([''], ['__test__'])
      .it(
        'should be able to call to click create button which calls saveContact on submit if the required fields are filled in',
        (id) => {
          spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
          spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
          fixture = TestBed.createComponent(ContactDetailsComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          const contact: Contact = {
            id: id,
            firstName: '',
            lastName: 'Mark',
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
          spyOn(contactsFacadeStub, 'saveContact');
          const createButton = component.okContactButton.nativeElement;

          createButton.click();

          expect(component.contactForm.valid).toEqual(true);
          expect(contactsFacadeStub.saveContact).toHaveBeenCalledWith(contact);
        }
      );

    ['', ' ', null, undefined].forEach((lastName) =>
      ['', '__test__'].forEach((id) =>
        it('should be able to click create button but do not submit a contact when required fields are not filled in', () => {
          spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
          spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
          fixture = TestBed.createComponent(ContactDetailsComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          const contact: Contact = {
            id: id,
            firstName: 'Kevin',
            lastName: lastName,
            email: 'kevin.mark@gmail.com',
            phoneNumber: '',
            company: 'Bitdefender',
            addressLine1: '',
            addressLine2: '',
            city: '',
            stateProvince: '',
            postalCode: '',
            country: '',
          };
          component.contactForm.patchValue(contact);
          fixture.detectChanges();
          spyOn(contactsFacadeStub, 'saveContact');

          const submitButton = component.okContactButton.nativeElement;
          submitButton.click();

          expect(component.contactForm.invalid).toEqual(true);
          expect(contactsFacadeStub.saveContact).not.toHaveBeenCalledWith(contact);
        })
      )
    );

    ['', ' ', null, undefined].forEach((lastName) =>
      ['', '__test__'].forEach((id) =>
        it('should appear info about last name required when the create button is pressed and required fields are not filled in', fakeAsync(() => {
          spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
          spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
          fixture = TestBed.createComponent(ContactDetailsComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          const contact: Contact = {
            id: id,
            firstName: 'Kevin',
            lastName: lastName,
            email: 'kevin.mark@gmail.com',
            phoneNumber: '',
            company: 'Bitdefender',
            addressLine1: '',
            addressLine2: '',
            city: '',
            stateProvince: '',
            postalCode: '',
            country: '',
          };
          component.contactForm.patchValue(contact);
          fixture.detectChanges();
          spyOn(contactsFacadeStub, 'saveContact');
          tick();

          const submitButton = component.okContactButton.nativeElement;
          submitButton.click();
          fixture.detectChanges();
          tick();

          const inputError = fixture.debugElement.query(By.css('.t-input-error-message'));
          expect(inputError.nativeElement.outerText).toContain('.contacts.lastNameRequired');
        }))
      )
    );

    it('should appear info about invalidity of the email when the create button is pressed and the introduced email is invalid', fakeAsync(() => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const contact: Contact = {
        id: '1',
        firstName: 'Kevin',
        lastName: 'Hugo',
        email: 'kevinmark',
        phoneNumber: '',
        company: 'Bitdefender',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      component.contactForm.patchValue(contact);
      fixture.detectChanges();
      spyOn(contactsFacadeStub, 'saveContact');
      tick();

      const submitButton = component.okContactButton.nativeElement;
      submitButton.click();
      fixture.detectChanges();
      tick();

      const inputError = fixture.debugElement.query(By.css('.t-input-error-message'));
      expect(inputError.nativeElement.outerText).toContain('.contacts.emailIsInvalid');
    }));

    it('should assing the contact id to the form with the one from the route snapshot when there is an associated contact loaded', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.contactForm.get('id').value).toEqual('3');
    });

    it('should assing an empty contact id to the form when there is no associated contact loaded', () => {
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
          id: '5',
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

      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));

      const testFixture = TestBed.createComponent(ContactDetailsComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.contactForm.get('id').value).toEqual('');
    });

    it('should assing an empty contact id to the form where there is no activated route query params on the snapshot', () => {
      TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });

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
          id: '5',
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

      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));

      const testFixture = TestBed.createComponent(ContactDetailsComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.contactForm.get('id').value).toEqual('');
    });

    it('should fill the form with the values from the loaded contact which has the same id as the one from query params', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.contactForm.value.id).toEqual(contacts[2].id);
      expect(component.contactForm.value.firstName).toEqual(contacts[2].firstName);
      expect(component.contactForm.value.lastName).toEqual(contacts[2].lastName);
      expect(component.contactForm.value.email).toEqual(contacts[2].email);
      expect(component.contactForm.value.company).toEqual(contacts[2].company);
    });

    it('should fill the form with empty values when the id from query params is not associated with any loaded contacts', () => {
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
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emptyContact = {
        id: '',
        firstName: '',
        lastName: '',
        email: '',
        company: '',
      };

      expect(component.contactForm.value).toEqual(emptyContact);
    });

    it('should fill the form with empty values when there is no id into query params', () => {
      TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emptyContact = {
        id: '',
        firstName: '',
        lastName: '',
        email: '',
        company: '',
      };
      expect(component.contactForm.value).toEqual(emptyContact);
    });

    it('should assing "create" translations to submitButton when on route snapshot there is no id query parameter present', () => {
      TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      const buttonTextExpected = 'create';
      spyOn(translation, 'translate').and.callFake(function (translateParam, params, language) {
        if (translateParam === 'contacts.create') {
          return buttonTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const submitButton = component.okContactButton.nativeElement;
      expect(submitButton.textContent).toEqual(buttonTextExpected);
    });

    it('should assing "create" translations to submitButton when on route snapshot there is an id query parameter which is not associated with any loaded contact', () => {
      TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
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
          id: '5',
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      const buttonTextExpected = 'create';
      spyOn(translation, 'translate').and.callFake(function (translateParam, params, language) {
        if (translateParam === 'contacts.create') {
          return buttonTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const submitButton = component.okContactButton.nativeElement;
      expect(submitButton.textContent).toEqual(buttonTextExpected);
    });

    it('should assing "save" translations to submitButton when on route query parameters contains an id on snapshot which is associated with a loaded contact', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      const buttonTextExpected = 'save';
      spyOn(translation, 'translate').and.callFake(function (translateParam, params, language) {
        if (translateParam === 'contacts.save') {
          return buttonTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const submitButton = component.okContactButton.nativeElement;
      expect(submitButton.textContent).toEqual(buttonTextExpected);
    });

    it('should assign "create new contact" translations to page title when on route query parameters there is no id on snapshot', () => {
      TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      const pageTitleTextExpected = 'createNewContact';
      spyOn(translation, 'translate').and.callFake(function (translateParam, params, language) {
        if (translateParam === 'contacts.createNewContact') {
          return pageTitleTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const pageTitle = component.contactsPageTitle.nativeElement;
      expect(pageTitle.textContent).toEqual(pageTitleTextExpected);
    });

    it('should assign "create new contact" translations to page title when on route query parameters there is an id which is not associated with any loaded contact', () => {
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
          id: '4',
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      const pageTitleTextExpected = 'createNewContact';
      spyOn(translation, 'translate').and.callFake(function (translateParam, params, language) {
        if (translateParam === 'contacts.createNewContact') {
          return pageTitleTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const pageTitle = component.contactsPageTitle.nativeElement;
      expect(pageTitle.textContent).toEqual(pageTitleTextExpected);
    });

    it('should assing "edit contact" translations to page title when route query parameters contains an id on snapshot which is associated with a loaded contact', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.inject(TranslocoService);
      const pageTextExpected = 'edit contact';
      spyOn(translation, 'translate').and.callFake(function (translateParam, params, language) {
        if (translateParam === 'contacts.editContact') {
          return pageTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const pageText = component.contactsPageTitle.nativeElement;
      expect(pageText.textContent).toEqual(pageTextExpected);
    });

    it('should not have a delete anchor when on route query parameters there is no id on snapshot', () => {
      TestBed.overrideProvider(ActivatedRoute, { useValue: activateRouteWithNoQueryParamsMock });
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteAnchor = fixture.debugElement.query(By.css('#deleteAnchor'));
      expect(deleteAnchor).toBeNull();
    });

    it('should not have a delete anchor when on route query parameters there is an id which is not associated with any loaded contact', () => {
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
          id: '4',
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteAnchor = fixture.debugElement.query(By.css('#deleteAnchor'));
      expect(deleteAnchor).toBeNull();
    });

    it('should have a visible delete anchor when route query parameters contains an id on snapshot which is associated with a loaded contact', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteAnchor = fixture.debugElement.query(By.css('#deleteAnchor')).nativeElement;
      expect(deleteAnchor.hidden).toBeFalsy();
    });
  });

  describe('onCancel', () => {
    it('should navigate back to contacts overview', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      component.onCancel();

      expect(router.navigate).toHaveBeenCalledWith(['contacts']);
    });

    it('should emit a cancel output event when cancelling contact creation on the fly', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      component.onTheFlyContactCreate = true;
      spyOn(component.onTheFlyContactCancelled, 'emit');
      fixture.detectChanges();

      component.onCancel();

      expect(component.onTheFlyContactCancelled.emit).toHaveBeenCalled();
    });
  });

  describe('canDeactivate', () => {
    it('should return true if the component was just created', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });

    it('should return false if there are changes on the form and cancels discard changes', fakeAsync(() => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const contactFormValue = {
        id: '',
        firstName: '__Test__',
        lastName: '',
        email: '',
        company: '',
      };
      component.contactForm.patchValue(contactFormValue);
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      const result = component.canDeactivate() as Promise<boolean>;
      tick();

      expect(component.contactForm.value).toEqual(contactFormValue);
      result.then((value) => expect(value).toBeFalsy());
    }));

    it('should return a promise of bool which contains true if there are changes on the form and discard changes is accepted', fakeAsync(() => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contactForm.patchValue({
        firstName: '__Test__',
      });
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      const result = component.canDeactivate() as Promise<boolean>;
      tick();

      result.then((value) => expect(value).toBeTruthy());
    }));

    it('should return false when press Cancel on discard changes', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contactForm.patchValue({
        firstName: '__Test__',
      });
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

      component.canDeactivate();

      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});
      expect(cancelButtonResult).toBeFalsy();
    });

    it('should return true when press OK to discard changes ', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contactForm.patchValue({
        firstName: '__Test__',
      });
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

      component.canDeactivate();

      const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});

      expect(okButtonResult).toBeTruthy();
    });
  });

  describe('onDelete', () => {
    it('should remain on the same page when the cancel button from the delete pop-up is pressed', fakeAsync(() => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);
      component.deleteContact();
      tick();

      expect(router.navigate).not.toHaveBeenCalled();
    }));

    it('should have the same form values when the cancel button from the delete pop-up is pressed', fakeAsync(() => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      component.deleteContact();
      tick();

      expect(component.contactForm.value.id).toEqual(contacts[2].id);
      expect(component.contactForm.value.firstName).toEqual(contacts[2].firstName);
      expect(component.contactForm.value.lastName).toEqual(contacts[2].lastName);
      expect(component.contactForm.value.email).toEqual(contacts[2].email);
      expect(component.contactForm.value.company).toEqual(contacts[2].company);
    }));

    it('should call deleteContact on confirming delete action', fakeAsync(() => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'deleteContact');
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      component.deleteContact();
      tick();

      expect(contactsFacadeStub.deleteContact).toHaveBeenCalledWith(contacts[2].id);
    }));

    it('should set component as safe to be deactivated on confirming delete action', fakeAsync(() => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'deleteContact');
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      component.deleteContact();
      tick();

      expect(component.safeForDeactivate).toBeTruthy();
    }));

    it('should return false when press Cancel button on delete action', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'deleteContact');
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

      component.deleteContact();

      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});
      expect(cancelButtonResult).toBeFalsy();
    });

    it('should return true when press OK button on delete action', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'deleteContact');
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

      component.deleteContact();

      const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});
      expect(okButtonResult).toBeTruthy();
    });
  });

  describe('onSubmit', () => {
    it('should call saveContact', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'saveContact');
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmit();

      expect(contactsFacadeStub.saveContact).toHaveBeenCalledTimes(1);
    });

    it('should set component as safe to be deactivated', () => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contactForm.patchValue({
        firstName: '__Test__',
      });
      fixture.detectChanges();

      component.onSubmit();

      expect(component.safeForDeactivate).toBeTruthy();
    });

    it('should emit an event which indicates contact details changed when fill the form', fakeAsync(() => {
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
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      spyOn(component.onContactDetailsChanged, 'emit').and.callThrough();
      fixture.detectChanges();
      const contact: Contact = {
        id: '',
        firstName: '',
        lastName: 'Mark',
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

      expect(component.onContactDetailsChanged.emit).toHaveBeenCalledWith(true);
    }));

    it('should emit an event which indicates contact created on the fly', () => {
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
      const contact: Contact = {
        id: '',
        firstName: '',
        lastName: 'Mark',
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
      const isBusySubject = new BehaviorSubject<boolean>(true);
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOnProperty(contactsFacadeStub, 'isBusy$').and.returnValue(isBusySubject.asObservable());
      spyOn(contactsFacadeStub, 'saveContact').and.callFake(() => isBusySubject.next(false));

      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      component.onTheFlyContactCreate = true;
      fixture.detectChanges();

      spyOn(component.onTheFlyContactCreated, 'emit');
      spyOn(component.onContactDetailsChanged, 'emit');
      component.contactForm.patchValue(contact);
      fixture.detectChanges();

      component.onSubmit();

      expect(component.onTheFlyContactCreated.emit).toHaveBeenCalled();
      expect(component.onContactDetailsChanged.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('validators', () => {
    using
      .cases(
        [undefined, { whitespace: true }],
        [null, { whitespace: true }],
        ['', { whitespace: true }],
        ['  ', { whitespace: true }],
        ['Mike ', null],
        ['Mike', null],
        ['Dr. Mike', null]
      )
      .it('should validate whether form control has whitespaces', (input, expectedResult) => {
        spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
        spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
        fixture = TestBed.createComponent(ContactDetailsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const control: AbstractControl = component.contactForm.controls['lastName'];
        control.setValue(input);
        fixture.detectChanges();

        const result = component.whitespaceValidator(control);

        expect(result).toEqual(expectedResult);
      });
  });
});
