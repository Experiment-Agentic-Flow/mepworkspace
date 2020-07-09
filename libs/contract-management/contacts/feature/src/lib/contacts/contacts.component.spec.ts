import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactsComponent } from './contacts.component';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContactsFacade } from '@hcworkspace/contract-management/contacts/data-access';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { DxDataGridModule } from 'devextreme-angular';
import { Contact } from './contact';

describe('ContactsComponent', () => {
  let component: ContactsComponent;
  let fixture: ComponentFixture<ContactsComponent>;
  let contactsFacadeStub: ContactsFacade;

  const contacts: Contact[] = [
    { name: 'Alin Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot', category: '' },
    { name: 'Vlad Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s', category: '' },
    { name: 'Ana Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt', category: '' },
  ];

  contactsFacadeStub = <any>{
    get contacts$() { return of(contacts); }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        UiCommonTestDoublesModule,
        TranslocoTestingModule],
      declarations: [ContactsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContactsFacade, useValue: contactsFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load all contacts', () => {
    fixture.whenStable().then(() => {
      component.contacts$.subscribe(data => {
        expect(data).toEqual(contacts as any);
      })
    });
  });

  using.
    cases(
      ['Tom', 'Ford'],
      ['', 'Ford'],
      [null, 'Ford']
    ).
    it('should calculate full name of a contact', (firstName, lastName) => {
      const contact = { firstName: firstName, lastName: lastName };
      const expectedName = [firstName, lastName].join(' ').trim();

      const name = component.calculateName(contact as any);

      expect(name).toEqual(expectedName);
    });
});
