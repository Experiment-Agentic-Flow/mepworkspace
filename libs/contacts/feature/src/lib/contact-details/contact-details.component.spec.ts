import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactDetailsComponent } from './contact-details.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { Directive, Input } from '@angular/core';
import { ContactsFacade, Contact } from '@hcworkspace/contacts/data-access';
import { using } from 'jasmine-test-cases';

describe('ContactDetailsComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
    @Input() mepBusyPosition;
  }

  const contactsFacadeStub = <any>{
    createContact(contact) { }
  };

  let component: ContactDetailsComponent;
  let fixture: ComponentFixture<ContactDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        FormsModule,
        ReactiveFormsModule,
        DxButtonModule,
        RouterTestingModule,
      ],
      declarations: [
        ContactDetailsComponent,
        BusyStubDirective
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContactsFacade, useFactory: () => contactsFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate back to contacts overview when nothing changed', () => {
    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).toHaveBeenCalledWith(['contacts']);
  });

  it('should navigate back to contacts overview when something changed and confirm discard the changes', () => {
    component.contactForm.patchValue({
      firstName: '__Test__'
    })
    fixture.detectChanges();
    spyOn(window, 'confirm').and.returnValue(true);

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).toHaveBeenCalledWith(['contacts']);

  });

  it('should not navigate back to contacts overview when somthing changed and cancel discard changes', () => {
    component.contactForm.patchValue({
      firstName: '__Test__'
    })
    fixture.detectChanges();
    spyOn(window, 'confirm').and.returnValue(false);

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).not.toHaveBeenCalled();;

  });

  it('should create a contact when required fields are filled in', () => {
    const contact: Contact = {
      id: '',
      firstName: 'Kevin',
      lastName: 'Mark',
      email: 'kevin.mark@gmail.com',
      company: 'Bitdefender'
    };
    component.contactForm.patchValue(contact);
    fixture.detectChanges();
    spyOn(contactsFacadeStub, 'createContact');
    const createButton = document.getElementById('okContactButton') as HTMLButtonElement;

    createButton.click();

    expect(contactsFacadeStub.createContact).toHaveBeenCalledWith(contact);
  });

  it('should remain on the same page when the cancel button from the delete pop-up is pressed', () => {
    const contact: Contact = {
      id: 'identifier',
      firstName: 'Kevin',
      lastName: 'Mark',
      email: 'kevin.mark@gmail.com',
      company: 'Bitdefender'
    };
    component.contactForm.patchValue(contact);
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
    const contact: Contact = {
      id: '',
      firstName: 'Kevin',
      lastName: 'Mark',
      email: 'kevin.mark@gmail.com',
      company: 'Bitdefender'
    };
    component.contactForm.patchValue(contact);
    fixture.detectChanges();

    component.deleteContact();
    const buttons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
    const cancelButton = buttons[0] as HTMLElement;
    cancelButton.click();
    fixture.detectChanges();

    const expectedContact: Contact = component.contactForm.value;
    expectedContact.id = contact.id;
    expect(expectedContact).toEqual(contact);

    //TODO: be careful when the edit is in place to rewrite this test to be more compliant (as the id should be the one from the route)
  });

  using.cases([''], [null], [undefined])
    .it('should not be able to create a contact when required fields are not filled in', (lastName) => {
      const contact: Contact = {
        id: '',
        firstName: 'Kevin',
        lastName: lastName,
        email: 'kevin.mark@gmail.com',
        company: 'Bitdefender'
      };
      component.contactForm.patchValue(contact);
      fixture.detectChanges();
      spyOn(contactsFacadeStub, 'createContact');
      const createButton = document.getElementById('okContactButton') as HTMLButtonElement;

      createButton.click();

      expect(contactsFacadeStub.createContact).not.toHaveBeenCalled();
    });
});
