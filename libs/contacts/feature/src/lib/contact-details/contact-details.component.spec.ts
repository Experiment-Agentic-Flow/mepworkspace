import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactDetailsComponent } from './contact-details.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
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
    createContact(contact) {},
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

  it('should not navigate back to contacts overview when something changed and cancel discard changes', () => {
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

  using.cases([''], ['__test__']).it('should create or save a contact when required fields are filled in', id => {
    const contact: Contact = {
      id: id,
      firstName: 'Kevin',
      lastName: 'Mark',
      email: 'kevin.mark@gmail.com',
      company: 'Bitdefender'
    };
    component.contactForm.patchValue(contact);
    component.contactId = id;
    fixture.detectChanges();
    spyOn(contactsFacadeStub, 'createContact');
    const createButton = document.getElementById('okContactButton') as HTMLButtonElement;

    createButton.click();

    expect(contactsFacadeStub.createContact).toHaveBeenCalledWith(contact);
  });

  ['', null, undefined].forEach(lastName =>
    ['', '__test__'].forEach(id =>
      it('should not be able to create or save a contact when required fields are not filled in', () => {
        const contact: Contact = {
          id: id,
          firstName: 'Kevin',
          lastName: lastName,
          email: 'kevin.mark@gmail.com',
          company: 'Bitdefender'
        };
        component.contactForm.patchValue(contact);
        component.contactId = id;
        fixture.detectChanges();
        spyOn(contactsFacadeStub, 'createContact');
        const createButton = document.getElementById('okContactButton') as HTMLButtonElement;

        createButton.click();

        expect(contactsFacadeStub.createContact).not.toHaveBeenCalled();
      })
    )
  );

  it('should assing the contact id to the component with the one from the route snapshot when there is an associated contact loaded', ()=> {
    const contacts: Contact[] = [
      { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
      { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
      { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
    ];

    spyOnProperty(contactsFacadeStub, 'loadedContactsStatus$').and.returnValue(of(true));
    spyOnProperty(contactsFacadeStub, 'contacts$').and.returnValue(of(contacts));

    const testFixture = TestBed.createComponent(ContactDetailsComponent);
    const subject = testFixture.componentInstance;
    testFixture.detectChanges();

    // expect(subject.isNewContact).toEqual(false); //check the button text
    expect(subject.contactId).toEqual('3');
  });

  it('should assing an empty contact id to the component when there is no associated contact loaded', ()=> {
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

    //expect(subject.isNewContact).toEqual(true);
    expect(subject.contactId).toEqual('');
  });

  it('should assing an empty contact id to the component where there is no activated route query params on the snapshot', () => {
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

    //expect(subject.isNewContact).toEqual(true);
    expect(subject.contactId).toEqual('');
  });
});
