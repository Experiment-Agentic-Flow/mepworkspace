import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactDetailsComponent } from './contact-details.component';
import { FormsModule, ReactiveFormsModule, AbstractControl } from '@angular/forms';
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
    }).compileComponents();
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
    });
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
    });
    fixture.detectChanges();
    spyOn(window, 'confirm').and.returnValue(false);

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    component.onCancel();
    expect(router.navigate).not.toHaveBeenCalled();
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

  using
    .cases([''],['  '],[null], [undefined])
    .it('should not be able to create a contact when required fields are not filled in', lastName => {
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
      const control: AbstractControl = component.contactForm.controls['lastName'];
      control.setValue(input);

      const result = component.whitespaceValidator(control);

      expect(result).toEqual(expectedResult);
    });
});
