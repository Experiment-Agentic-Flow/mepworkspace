import { saveContact } from './../../../../data-access/src/lib/+state/contacts.actions';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactDetailsComponent } from './contact-details.component';

import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { Directive, Input } from '@angular/core';
import { ContactsFacade, Contact } from '@hcworkspace/contacts/data-access';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';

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
    }
  };

  const activatedRouteWithQueryParamsMock = <any>{
    snapshot: {
      queryParams: {
        id: '3'
      }
    }
  };

  const activateRouteWithNoQueryParamsMock = <any> {
    snapshot: {
      queryParams: {

      }
    }
  }

  let component: ContactDetailsComponent;
  let fixture: ComponentFixture<ContactDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        FormsModule,
        ReactiveFormsModule,
        RouterTestingModule
      ],
      declarations: [
        ContactDetailsComponent,
        BusyStubDirective
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContactsFacade, useFactory: () => contactsFacadeStub },
        { provide: ActivatedRoute, useValue: activatedRouteWithQueryParamsMock }
      ]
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

    using.cases([''], ['__test__']).it('should be able to call to click create button which calls saveContact on submit if the required fields are filled in', id => {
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
        company: ''
      };
      component.contactForm.patchValue(contact);
      fixture.detectChanges();
      spyOn(contactsFacadeStub, 'saveContact');
      const createButton = document.getElementById('okContactButton') as HTMLButtonElement;

      createButton.click();

      expect(contactsFacadeStub.saveContact).toHaveBeenCalledWith(contact);
    });

    ['', ' ', null, undefined].forEach(lastName =>
      ['', '__test__'].forEach(id =>
        it('should not be able to click create button which calls saveContact on submit a contact when required fields are not filled in', () => {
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
            company: 'Bitdefender'
          };
          component.contactForm.patchValue(contact);
          fixture.detectChanges();
          spyOn(contactsFacadeStub, 'saveContact');

          const submitButton = document.getElementById('okContactButton') as HTMLButtonElement;

          expect(submitButton.disabled).toBeTruthy();
        })
      )
    );

    it('should assing the contact id to the form with the one from the route snapshot when there is an associated contact loaded', ()=> {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.contactForm.get('id').value).toEqual('3');
    });

    it('should assing an empty contact id to the form when there is no associated contact loaded', ()=> {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '5', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];

      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));

      const testFixture = TestBed.createComponent(ContactDetailsComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.contactForm.get('id').value).toEqual('');
    });

    it('should assing an empty contact id to the form where there is no activated route query params on the snapshot', () => {
      TestBed.overrideProvider(ActivatedRoute, {useValue: activateRouteWithNoQueryParamsMock});

      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '5', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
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
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.contactForm.value).toEqual(contacts[2]);
    });

    it('should fill the form with empty values when the id from query params is not associated with any loaded contacts', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emptyContact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
      expect(component.contactForm.value).toEqual(emptyContact);
    });

    it('should fill the form with empty values when there is no id into query params', () => {
      TestBed.overrideProvider(ActivatedRoute, {useValue: activateRouteWithNoQueryParamsMock});
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emptyContact: Contact = { id: '', firstName: '', lastName: '', email: '', company: '' };
      expect(component.contactForm.value).toEqual(emptyContact);
    });

    it('should assing "create" translations to submitButton when on route snapshot there is no id query parameter present', () => {
      TestBed.overrideProvider(ActivatedRoute, {useValue: activateRouteWithNoQueryParamsMock});
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.get(TranslocoService);
      const buttonTextExpected = 'create';
      spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
        if(translateParam === 'contacts.create') {
          return buttonTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const submitButton = document.getElementById('okContactButton') as HTMLButtonElement;
      expect(submitButton.textContent).toEqual(buttonTextExpected);
    });

    it('should assing "create" translations to submitButton when on route snapshot there is an id query parameter which is not associated with any loaded contact', () => {
      TestBed.overrideProvider(ActivatedRoute, {useValue: activateRouteWithNoQueryParamsMock});
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '5', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.get(TranslocoService);
      const buttonTextExpected = 'create';
      spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
        if(translateParam === 'contacts.create') {
          return buttonTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const submitButton = document.getElementById('okContactButton') as HTMLButtonElement;
      expect(submitButton.textContent).toEqual(buttonTextExpected);
    });

    it('should assing "save" translations to submitButton when on route query parameters contains an id on snapshot which is associated with a loaded contact', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.get(TranslocoService);
      const buttonTextExpected = 'save';
      spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
        if(translateParam === 'contacts.save') {
          return buttonTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const submitButton = document.getElementById('okContactButton') as HTMLButtonElement;
      expect(submitButton.textContent).toEqual(buttonTextExpected);
    });

    it('should assign "create new contact" translations to page title when on route query parameters there is no id on snapshot', () => {
      TestBed.overrideProvider(ActivatedRoute, {useValue: activateRouteWithNoQueryParamsMock});
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.get(TranslocoService);
      const pageTitleTextExpected = 'createNewContact';
      spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
        if(translateParam === 'contacts.createNewContact') {
          return pageTitleTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const pageTitle = document.getElementById('contactsPageTitle') as HTMLButtonElement;
      expect(pageTitle.textContent).toEqual(pageTitleTextExpected);
    });

    it('should assign "create new contact" translations to page title when on route query parameters there is an id which is not associated with any loaded contact', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '4', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.get(TranslocoService);
      const pageTitleTextExpected = 'createNewContact';
      spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
        if(translateParam === 'contacts.createNewContact') {
          return pageTitleTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const pageTitle = document.getElementById('contactsPageTitle') as HTMLButtonElement;
      expect(pageTitle.textContent).toEqual(pageTitleTextExpected);
    });

    it('should assing "edit contact" translations to page title when route query parameters contains an id on snapshot which is associated with a loaded contact', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      const translation: TranslocoService = TestBed.get(TranslocoService);
      const pageTextExpected = 'edit contact';
      spyOn(translation, 'translate').and.callFake(function(translateParam, params, language) {
        if(translateParam === 'contacts.editContact') {
          return pageTextExpected as any;
        }
        return 'somethingElse' as any;
      });
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const pageText = document.getElementById('contactsPageTitle') as HTMLButtonElement;
      expect(pageText.textContent).toEqual(pageTextExpected);
    });

    it('should not have a delete anchor when on route query parameters there is no id on snapshot', () => {
      TestBed.overrideProvider(ActivatedRoute, {useValue: activateRouteWithNoQueryParamsMock});
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteAnchor = document.getElementById('deleteAnchor');
      expect(deleteAnchor).toBeNull();
    });

    it('should not have a delete anchor when on route query parameters there is an id which is not associated with any loaded contact', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '4', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteAnchor = document.getElementById('deleteAnchor');
      expect(deleteAnchor).toBeNull();
    });

    it('should have a visible delete anchor when route query parameters contains an id on snapshot which is associated with a loaded contact', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const deleteAnchor = document.getElementById('deleteAnchor');
      expect(deleteAnchor.hidden).toBeFalsy();
    });
  });

  describe('onCancel', () => {
    it('should navigate back to contacts overview when nothing changed', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      component.onCancel();

      expect(router.navigate).toHaveBeenCalledWith(['contacts']);
    });

    it('should not navigate back to contacts overview when something changed and cancel discard changes', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contactForm.patchValue({
        firstName: '__Test__'
      });
      fixture.detectChanges();
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      component.onCancel();
      const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      const cancelButton = buttons[0] as HTMLElement;
      cancelButton.click();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should keep the form value not changed when cancels discard changes', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const contactFormValue: Contact = {  id: '', firstName: '__Test__', lastName: '', email: '', company: ''};
      component.contactForm.patchValue(contactFormValue);
      fixture.detectChanges();

      component.onCancel();
      const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      const cancelButton = buttons[0] as HTMLElement;
      cancelButton.click();

      expect(component.contactForm.value).toEqual(contactFormValue);
    });

    it('should navigate back to contacts overview when something changed and confirm discard the changes', () => {
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of([]));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.contactForm.patchValue({
        firstName: '__Test__'
      });
      fixture.detectChanges();
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      component.onCancel();
      const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      const confirmButton = buttons[1] as HTMLElement;
      confirmButton.click();

      expect(router.navigate).toHaveBeenCalledWith(['contacts']);
    });
  });

  describe('onDelete', () => {
    it('should remain on the same page when the cancel button from the delete pop-up is pressed', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const router = TestBed.get(Router);
      spyOn(router, 'navigate');
      component.deleteContact();
      const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      const cancelButton = buttons[0] as HTMLElement;
      cancelButton.click();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should have the same form values when the cancel button from the delete pop-up is pressed', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.deleteContact();
      const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      const cancelButton = buttons[0] as HTMLElement;
      cancelButton.click();
      fixture.detectChanges();

      const expectedContact: Contact = component.contactForm.value;
      expect(expectedContact).toEqual(contacts[2]);
    });

    it('should call deleteContact on confirming delete action', () => {
      const contacts: Contact[] = [
        { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
        { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
        { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      ];
      spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
      spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));
      spyOn(contactsFacadeStub, 'deleteContact');
      fixture = TestBed.createComponent(ContactDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.deleteContact();
      const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      const cancelButton = buttons[1] as HTMLElement;
      cancelButton.click();
      fixture.detectChanges();

      expect(contactsFacadeStub.deleteContact).toHaveBeenCalledWith(contacts[2].id);
    });
  });

  describe('validators', () => {
    using
      .cases(
        [undefined,{whitespace:true}],
        [null,{whitespace:true}],
        ['', { whitespace: true }],
        ['  ', { whitespace: true }],
        ['Mike ',null],
        ['Mike',null],
        ['Dr. Mike',null]
      )
      .it('should validate whether form control has whitespaces', (input,expectedResult) => {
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
