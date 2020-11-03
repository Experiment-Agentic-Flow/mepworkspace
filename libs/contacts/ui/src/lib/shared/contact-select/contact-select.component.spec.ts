import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactSelectComponent } from './contact-select.component';
import { Contact } from '@hcworkspace/contacts/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';

describe('ContactSelectComponent', () => {
  let component: ContactSelectComponent;
  let fixture: ComponentFixture<ContactSelectComponent>;

  const mockedContacts: Contact[] = [
    { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
    { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' },
    { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' }
  ];

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ContactSelectComponent],
      imports: [NgSelectModule, NgOptionHighlightModule, FormsModule, TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    component.contacts$ = of(mockedContacts);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Mike Ralph (Trimble)'
      ],
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: '' }, 'Mike Ralph'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: 'Trimble' }, '(Trimble)'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: '' }, 'mike.ralph@trimble.com']
    )
    .it(
      'getContactFormattedName should retrieve formatted name of a contact',
      (contact: Contact, formattedName: string) => {
        const result = component.getContactFormattedName(contact);

        expect(result).toEqual(formattedName);
      }
    );

  using
    .cases(
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Tom', lastName: 'Ralph', company: 'Trimble' },
        -1
      ],
      [
        { firstName: 'Tom', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        1
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Zen', company: 'Trimble' },
        -1
      ],
      [
        { firstName: 'Mike', lastName: 'Zen', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        1
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Google' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        -1
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Google' },
        1
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        0
      ]
    )
    .it(
      'compareContacts should compare two contacts by first name,last name and company',
      (one, two, expectedValue) => {
        const result = component.compareContacts(one, two);

        expect(result).toEqual(expectedValue);
      }
    );

  it('should emit an event which indicates on the fly creation of new contact', () => {
    spyOn(component.createNewContact,'emit');

    component.onCreateNewContact();

    expect(component.createNewContact.emit).toHaveBeenCalled();
  });

  using
    .cases(
      [
        'ike',
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        true
      ],
      [
        'aln',
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        false
      ]
    )
    .it('searchContactFn should match searched name within the existing contacts', (searchTerm, contact, isMatched) => {
      const result = component.searchContactFn(searchTerm, contact);

      expect(result).toEqual(isMatched);
    });

  it('onSelectionChanged should emit selected contacts', () => {
    const contacts = [
      { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
      { id: '', firstName: 'Andu', lastName: 'Man', email: 'andu.man@trimble.com', company: 'Trimble' }
    ];
    const spyContactsChanged = spyOn(component.selectedContactsChange, 'emit');

    component.onSelectionChanged(contacts);

    expect(spyContactsChanged).toHaveBeenCalledWith(contacts);
  });

  it('should emit selected contacts when set input property',() =>{
    const contacts = [
      { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
      { id: '', firstName: 'Andu', lastName: 'Man', email: 'andu.man@trimble.com', company: 'Trimble' }
    ];
    spyOn(component.selectedContactsChange,'emit');

    component.selectedContacts = contacts;
    fixture.detectChanges();

    expect(component.selectedContactsChange.emit).toHaveBeenCalledWith(contacts);
  });

  using
    .cases(
      [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Mike Ralph (Trimble)'
      ],
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: '' }, 'Mike Ralph'],
      [
        { id: '', firstName: '', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Ralph (Trimble)'
      ],
      [{ id: '', firstName: '', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: '' }, 'Ralph'],
      [
        { id: '', firstName: 'Mike', lastName: '', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Mike (Trimble)'
      ],
      [{ id: '', firstName: 'Mike', lastName: '', email: 'mike.ralph@trimble.com', company: '' }, 'Mike'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: 'Trimble' }, 'Trimble'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: '' }, '']
    )
    .it('getContactChipTooltipValue should retrieve correct tooltip value for tooltip', (contact, formattedName) => {
      const result = component.getContactChipTooltipValue(contact);

      expect(result).toEqual(formattedName);
    });

  it('addCustomEmailOnlyContactTag should return a contact object which contains just an id and an email with identical values', () => {
    const expectedContact: Contact = {
      id: 'mike.ralph@trimble.com',
      email: 'mike.ralph@trimble.com',
      firstName: '',
      lastName: '',
      company: ''
    };
    const emailOnlyContact: Contact = component.addCustomEmailOnlyContactTag('mike.ralph@trimble.com');
    expect(emailOnlyContact).toEqual(expectedContact);
  });

  it('should update the selected contacts when a new one is created on the fly',() => {
    const contactCreatedOnTheFly: Contact = {
      id:'4',
      firstName: 'Laur',
      lastName: 'Almond',
      email: 'laur.almond@ymail.com',
      company: 'Trimble'
    };
    const updatedContacts = [...mockedContacts,contactCreatedOnTheFly];
    const sortedContacts = [
      { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
      { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      { id:'4',  firstName: 'Laur', lastName: 'Almond', email: 'laur.almond@ymail.com', company: 'Trimble' },
      { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' }
    ]
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    component.contacts$ = hot('--a-b--|',{ a:mockedContacts,b:updatedContacts });
    component.selectedContacts = [];
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(component.sortedContacts).toEqual(sortedContacts);
    expect(component.selectedContacts).toEqual([contactCreatedOnTheFly]);
  });

  it('should set the sorted contacts',() => {
    const sortedContacts = [
      { id: '1', firstName: 'Alin', lastName: 'Mihai', email: 'alin.mihai@yahoo.com', company: 'dev-rot' },
      { id: '3', firstName: 'Ana', lastName: 'Roman', email: 'ana.roman@yahoo.com', company: 'dev-alt' },
      { id: '2', firstName: 'Vlad', lastName: 'Alex', email: 'vlad.alex@yahoo.com', company: 'dev-x2s' }
    ]
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    component.contacts$ = hot('--a-b--|',{ a:mockedContacts,b:mockedContacts });
    component.selectedContacts = [];
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(component.sortedContacts).toEqual(sortedContacts);
    expect(component.selectedContacts).toEqual([]);
  });
});
