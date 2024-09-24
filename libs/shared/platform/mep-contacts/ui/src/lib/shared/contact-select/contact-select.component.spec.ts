import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ContactSelectComponent } from './contact-select.component';

describe('ContactSelectComponent', () => {
  let component: ContactSelectComponent;
  let fixture: ComponentFixture<ContactSelectComponent>;

  const contact: Contact = {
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
  };
  const mockedContacts: Contact[] = [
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

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ContactSelectComponent],
      imports: [
        NgSelectModule,
        SharedUserInterfaceDirectivesModule,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    component.contacts$ = of(mockedContacts);
    fixture.detectChanges();
  });

  describe('createComponent', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should after creating component the isMouseOnContactSelectorFooter variable to be false', () => {
      expect(component.isMouseOnContactSelectorFooter).toBe(false);
    });

    it('should sort the input contacts', () => {
      let contacts: Contact[] = [];
      component.sortedContacts$.subscribe((data) => (contacts = data));
      jest.useFakeTimers();
      expect([contacts[0].id, contacts[1].id, contacts[2].id]).toEqual(['1', '3', '2']);
    });

    it('should have a chipsValidator on selectedContactsFormControl', () => {
      const selectedContacts = [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email@email', company: 'Trimble' },
        { id: '', firstName: 'Michael', lastName: 'Ralphan', email: 'michael.ralphan@myco@net', company: 'MyCo' },
      ];
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: selectedContacts,
      });
      jest.useFakeTimers();

      const control = component.contactSelectForm.controls['selectedContactsFormControl'];
      const chipsValidator = control.validator(control);
      expect(chipsValidator).toEqual({ invalidChips: true });
    });
  });

  describe('Selected Contacts', () => {
    it('should display the selected contacts when specified', () => {
      const expected = [
        { id: '1', email: 'contact-a@email.com' },
        { id: '2', email: 'contact-a@email.com' },
      ] as any;
      component.selectedContacts = expected;
      fixture.detectChanges();

      const selectComponent = fixture.debugElement
        .query(By.directive(NgSelectComponent))
        .injector.get(NgSelectComponent);
      expect(selectComponent.selectedValues).toEqual(expected);
    });
  });

  describe('getContactFormattedName', () => {
    const testCases = [
      [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Mike Ralph (Trimble)',
      ],
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: '' }, 'Mike Ralph'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: 'Trimble' }, '(Trimble)'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: '' }, 'mike.ralph@trimble.com'],
      [
        {
          id: undefined,
          firstName: undefined,
          lastName: undefined,
          email: 'mike.ralph@trimble.com',
          company: undefined,
        },
        'mike.ralph@trimble.com',
      ],
    ];

    testCases.forEach(([contact, formattedName]) => {
      it(`should retrieve formatted name of a contact: ${formattedName}`, () => {
        const result = component.getContactFormattedName(contact as Contact);

        expect(result).toEqual(formattedName);
      });
    });
  });
  describe('compareContacts', () => {
    const testCases = [
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Tom', lastName: 'Ralph', company: 'Trimble' },
        -1,
      ],
      [
        { firstName: 'Tom', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        1,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Zen', company: 'Trimble' },
        -1,
      ],
      [
        { firstName: 'Mike', lastName: 'Zen', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        1,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Google' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        -1,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Google' },
        1,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        0,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: null },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        -1,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: null },
        { firstName: 'Mike', lastName: 'Ralph', company: null },
        0,
      ],
      [
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: null },
        1,
      ],
      [
        { firstName: null, lastName: 'Anton', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        -1,
      ],
      [
        { firstName: null, lastName: 'Ralph', company: 'Trimble' },
        { firstName: null, lastName: 'Ralph', company: 'Trimble' },
        0,
      ],
      [
        { firstName: null, lastName: 'Ralph', company: 'Trimble' },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        1,
      ],
      [
        { firstName: null, lastName: null, company: null },
        { firstName: 'Mike', lastName: 'Ralph', company: 'Trimble' },
        -1,
      ],
    ];

    testCases.forEach(([one, two, expectedValue]) => {
      it('should compare two contacts by first name, last name and company', () => {
        const result = component.compareContacts(one as Contact, two as Contact);

        expect(result).toEqual(expectedValue);
      });
    });
  });

  it('should emit an event which indicates on the fly creation of new contact', () => {
    jest.spyOn(component.createNewContact, 'emit');

    component.onCreateNewContact();

    expect(component.createNewContact.emit).toHaveBeenCalled();
  });

  describe('searchContactFn', () => {
    const testCases = [
      [
        'ike',
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        true,
      ],
      [
        'aln',
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        false,
      ],
      ['Trim', { id: '', firstName: 'Mike', lastName: 'Ralph', email: null, company: 'Trimble' }, true],
      ['Abcd', { id: '', firstName: 'Mike', lastName: 'Ralph', email: null, company: 'Trimble' }, false],
      [
        'mike.ral',
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: null },
        true,
      ],
      [
        'abc.def@gmail.com',
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: null },
        false,
      ],
      ['mik', { id: '', firstName: 'Mike', lastName: 'Ralph', email: null, company: null }, true],
      ['xyz', { id: '', firstName: 'Mike', lastName: 'Ralph', email: null, company: null }, false],
    ];

    testCases.forEach(([searchTerm, contact, isMatched]) => {
      it(`should match searched name within the existing contacts: ${searchTerm}`, () => {
        const result = component.searchContactFn(searchTerm as string, contact);

        expect(result).toEqual(isMatched);
      });
    });
  });

  it('onSelectionChanged should emit selected contacts for multiple selection', () => {
    const contacts = [
      { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
      { id: '', firstName: 'Andu', lastName: 'Man', email: 'andu.man@trimble.com', company: 'Trimble' },
    ];
    const spyContactsChanged = jest.spyOn(component.selectedContactsChange, 'emit');
    component.allowMultipleSelection = true;

    component.onSelectionChanged(contacts);

    expect(spyContactsChanged).toHaveBeenCalledWith(contacts as Contact[]);
  });

  it('onSelectionChanged should not emit selected contacts for single selection', () => {
    const contacts = [
      { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
      { id: '', firstName: 'Andu', lastName: 'Man', email: 'andu.man@trimble.com', company: 'Trimble' },
    ];
    const spyContactsChanged = jest.spyOn(component.selectedContactsChange, 'emit');
    component.allowMultipleSelection = false;

    component.onSelectionChanged(contacts);

    expect(spyContactsChanged).toHaveBeenCalledTimes(0);
  });

  it('onSelectionChanged should emit empty array when clearing selection', () => {
    const clearInput = [];
    const spyContactsChanged = jest.spyOn(component.selectedContactsChange, 'emit');
    component.allowMultipleSelection = false;

    component.onSelectionChanged(clearInput);

    expect(spyContactsChanged).toHaveBeenCalledTimes(1);
    expect(spyContactsChanged).toHaveBeenCalledWith(clearInput);
    expect(component.selectedContacts).toEqual([]);
  });

  describe('getContactChipTooltipValue', () => {
    const testCases = [
      [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Mike Ralph (Trimble)',
      ],
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: '' }, 'Mike Ralph'],
      [
        { id: '', firstName: '', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Ralph (Trimble)',
      ],
      [{ id: '', firstName: '', lastName: 'Ralph', email: 'mike.ralph@trimble.com', company: '' }, 'Ralph'],
      [
        { id: '', firstName: 'Mike', lastName: '', email: 'mike.ralph@trimble.com', company: 'Trimble' },
        'Mike (Trimble)',
      ],
      [{ id: '', firstName: 'Mike', lastName: '', email: 'mike.ralph@trimble.com', company: '' }, 'Mike'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: 'Trimble' }, 'Trimble'],
      [{ id: '', firstName: '', lastName: '', email: 'mike.ralph@trimble.com', company: '' }, ''],
    ];

    testCases.forEach(([contact, formattedName]) => {
      it('should retrieve correct tooltip value for tooltip', () => {
        const result = component.getContactChipTooltipValue(contact as Contact);

        expect(result).toEqual(formattedName);
      });
    });
  });

  describe('hasValidEmail', () => {
    const testCasesFalse = [
      [{ id: ' ', firstName: 'Mike', lastName: 'Ralph', email: null, company: 'Trimble' }],
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: '', company: 'Trimble' }],
      [{ id: ' ', firstName: '', lastName: '', email: ' ', company: '' }],
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email', company: 'Trimble' }],
      [{ id: '', firstName: '', lastName: '', email: '.email', company: '' }],
      [{ id: '', firstName: '', lastName: '', email: 'email.', company: '' }],
      [{ id: '', firstName: '', lastName: '', email: 'email@', company: '' }],
    ];

    testCasesFalse.forEach(([contact]) => {
      it('should return false on null, whitespace or invalid email assigned to the input contact', () => {
        const result = component.hasValidEmail(contact as Contact);
        expect(result).toBe(false);
      });
    });

    const testCasesTrue = [
      [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email@email', company: 'Trimble' }],
      [{ id: '', firstName: '', lastName: '', email: 'email@email.email', company: '' }],
    ];

    testCasesTrue.forEach(([contact]) => {
      it('should return true on correct email assigned to the input contact', () => {
        const result = component.hasValidEmail(contact as Contact);
        expect(result).toBe(true);
      });
    });
  });
  describe('chipsValidator', () => {
    it('should return invalidChips error on control containing a contact with invalidEmail as chip', () => {
      const selectedContacts = [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email@email', company: 'Trimble' },
        { id: '', firstName: 'Michael', lastName: 'Ralphan', email: 'michael.ralphan@myco@net', company: 'MyCo' },
      ];
      const control = new FormControl(selectedContacts);
      const result = component.chipsValidator(control);
      expect(result).toEqual({ invalidChips: true });
    });

    test.each([[null], [[]], ['']])('should return null on control having no value', (controlValue) => {
      const control = new FormControl(controlValue);
      const result = component.chipsValidator(control);
      expect(result).toBeNull();
    });

    it('should return null on null input', () => {
      const control = new FormControl(null);
      const result = component.chipsValidator(control);
      expect(result).toBeNull();
    });
  });
  describe('customRequiredValidator', () => {
    test.each([[null], [[]], ['']])(
      'should return required error on control having no value if showRequiredValidatorError is set on true',
      (controlValue) => {
        component.showRequiredValidatorError = true;
        const control = new FormControl(controlValue);

        const result = component.customRequiredValidator(control);

        expect(result).toEqual({ required: true });
      }
    );

    test.each([[null], [[]], ['']])(
      'should return null on control having no value if showRequiredValidatorError is set on false',
      (controlValue) => {
        component.showRequiredValidatorError = false;
        const control = new FormControl(controlValue);

        const result = component.customRequiredValidator(control);

        expect(result).toEqual(null);
      }
    );

    it('should return null if the control has contacts assigned', () => {
      const control = new FormControl(mockedContacts);

      const result = component.customRequiredValidator(control);

      expect(result).toEqual(null);
    });

    it('should return null on null input', () => {
      const result = component.customRequiredValidator(null);

      expect(result).toEqual(null);
    });
  });

  describe('clearSelectedContacts', () => {
    it('should set the showRequiredValidatorError flag on false', () => {
      component.showRequiredValidatorError = true;

      component.clearSelectedContacts();

      expect(component.showRequiredValidatorError).toEqual(false);
    });

    it('should reset selectedContactsFormControl', () => {
      const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
      const selectedContactsFormControlSpy = jest.spyOn(selectedContactsFormControl, 'reset');

      component.clearSelectedContacts();

      expect(selectedContactsFormControlSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('validateSelectedContacts', () => {
    it('should set showRequiredValidatorError flag on true if selectedContactsFormControl has invalidChips error', () => {
      jest.useFakeTimers();
      component.showRequiredValidatorError = false;
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }],
      });
      component.validateSelectedContacts();

      expect(component.showRequiredValidatorError).toEqual(true);
    });

    it('should updateValueAndValidity of selectedContactsFormControl if this one has invalidChips error', () => {
      jest.useFakeTimers();
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }],
      });

      const selectedContactsFormControlSpy = jest.spyOn(
        component.contactSelectForm.controls['selectedContactsFormControl'],
        'updateValueAndValidity'
      );
      component.validateSelectedContacts();

      expect(selectedContactsFormControlSpy).toHaveBeenCalledTimes(1);
    });

    it('should return false if selectedContactsFormControl has invalidChips error', () => {
      jest.useFakeTimers();
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }],
      });

      expect(component.validateSelectedContacts()).toEqual(false);
    });

    test.each([[null], [[]]])(
      'should set showRequiredValidatorError flag on true if this one has null or empty value',
      (selectedContacts) => {
        jest.useFakeTimers();
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts,
        });
        component.validateSelectedContacts();

        expect(component.showRequiredValidatorError).toEqual(true);
      }
    );
    test.each([[null], [[]]])(
      'should updateValueAndValidity of selectedContactsFormControl if this one has null or empty value',
      (selectedContacts) => {
        jest.useFakeTimers();
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts,
        });
        jest.runAllTicks();

        const selectedContactsFormControlSpy = jest.spyOn(
          component.contactSelectForm.controls['selectedContactsFormControl'],
          'updateValueAndValidity'
        );
        component.validateSelectedContacts();

        expect(selectedContactsFormControlSpy).toHaveBeenCalledTimes(1);
      }
    );

    test.each([[null], [[]]])(
      'should return false if selectedContactsFormControl has null or empty value',
      (selectedContacts) => {
        jest.useFakeTimers();
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts,
        });
        jest.runAllTicks();

        const selectedContactsFormControlSpy = jest.spyOn(
          component.contactSelectForm.controls['selectedContactsFormControl'],
          'updateValueAndValidity'
        );
        component.validateSelectedContacts();

        expect(selectedContactsFormControlSpy).toHaveBeenCalledTimes(1);
      }
    );

    it('should return true if selectedContactsFormControl not a null or empty value and also has not invalidChips error', () => {
      jest.useFakeTimers();
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: mockedContacts,
      });
      jest.runAllTicks();

      expect(component.validateSelectedContacts()).toEqual(true);
    });

    it('should update the selected contacts into the selectedContactsFormControl when a new one is created on the fly', () => {
      const contactCreatedOnTheFly: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };

      component.onContactOnTheFlyCreated(contactCreatedOnTheFly);

      expect(component.contactSelectForm.get('selectedContactsFormControl').value).toEqual([contactCreatedOnTheFly]);
    });

    it('should emit the selectedContactsChange when a new contact is created on the fly', () => {
      const contactCreatedOnTheFly: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      jest.spyOn(component.selectedContactsChange, 'emit');

      component.onContactOnTheFlyCreated(contactCreatedOnTheFly);

      expect(component.selectedContactsChange.emit).toHaveBeenCalledTimes(1);
    });

    it('onContactSelectorFooterOut should set isMouseOnContactSelectorFooter on false when the mouse is moved off the footer', () => {
      component.isMouseOnContactSelectorFooter = true;
      const result = component.onContactSelectorFooterOut();
      expect(result).toEqual(false);
    });

    it('onContactSelectorFooterHover should set isMouseOnContactSelectorFooter on true when the mouse is on the footer', () => {
      const result = component.onContactSelectorFooterHover();
      expect(result).toEqual(true);
    });

    it('should set the footer so that it is not highlighted when the mouse is over the footer', () => {
      component.isMouseOnContactSelectorFooter = true;
      fixture.detectChanges();
      const contactSelect = fixture.debugElement.query(By.css('.contact-select'));
      expect(contactSelect.classes['ng-select-option-marked-white']).toBeTruthy();
    });

    it('should highlight items which are not the footer when the mouse is over them', () => {
      component.isMouseOnContactSelectorFooter = false;
      fixture.detectChanges();
      const contactSelect = fixture.debugElement.query(By.css('.contact-select'));
      expect(contactSelect.classes['ng-select-option-marked-white']).toBeFalsy();
    });

    it('onAdd should reset the contactSelectForm for single selection', () => {
      const addedContact: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const spyFormReset = jest.spyOn(component.contactSelectForm, 'reset');
      component.allowMultipleSelection = false;
      component.onAdd(addedContact);

      expect(spyFormReset).toHaveBeenCalledTimes(1);
    });

    it('onAdd should not reset the contactSelectForm for multiple selection', () => {
      const addedContact: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const spyFormReset = jest.spyOn(component.contactSelectForm, 'reset');
      component.allowMultipleSelection = true;
      component.onAdd(addedContact);

      expect(spyFormReset).toHaveBeenCalledTimes(0);
    });

    it('onAdd should set the contactSelectForm to the newly added value for single selection', () => {
      const expectedContact: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      component.contactSelectForm.get('selectedContactsFormControl').setValue(mockedContacts);
      component.allowMultipleSelection = false;

      component.onAdd(expectedContact);
      const result: Contact[] = component.contactSelectForm.get('selectedContactsFormControl').value;

      expect(result.length).toEqual(1);
      expect(result[0]).toEqual(expectedContact);
    });

    it('onAdd should not change the selection for multiple selection', () => {
      const expectedContact: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      component.contactSelectForm.get('selectedContactsFormControl').setValue(mockedContacts);
      component.allowMultipleSelection = true;

      component.onAdd(expectedContact);
      const result: Contact[] = component.contactSelectForm.get('selectedContactsFormControl').value;

      expect(result).toEqual(mockedContacts);
    });

    it('onAdd should emit the selectedContactsChange for single selection', () => {
      const addedContact: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };

      const spyContactsChanged = jest.spyOn(component.selectedContactsChange, 'emit');
      component.allowMultipleSelection = false;

      component.onAdd(addedContact);

      expect(spyContactsChanged).toHaveBeenCalledTimes(1);
      expect(spyContactsChanged).toHaveBeenCalledWith([addedContact] as Contact[]);
    });

    it('onAdd should not emit the selectedContactsChange for multiple selection', () => {
      const addedContact: Contact = {
        id: '4',
        firstName: 'Laur',
        lastName: 'Almond',
        email: 'laur.almond@ymail.com',
        phoneNumber: '',
        company: 'Trimble',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };

      const spyContactsChanged = jest.spyOn(component.selectedContactsChange, 'emit');
      component.allowMultipleSelection = true;

      component.onAdd(addedContact);

      expect(spyContactsChanged).toHaveBeenCalledTimes(0);
    });

    it('should set a contact in the form if the contact is received as input', () => {
      const control = new FormControl(null);
      control.setValue([contact]);
      const spyFormReset = jest.spyOn(component.contactSelectForm, 'reset');
      const spyFormGet = jest.spyOn(component.contactSelectForm, 'get').mockReturnValue(control);
      const spyFormControl = jest.spyOn(control, 'setValue');

      component.selectedContact = contact;

      expect(spyFormReset).toHaveBeenCalledTimes(1);
      expect(spyFormGet).toHaveBeenCalledTimes(1);
      expect(spyFormControl).toHaveBeenCalledWith([contact]);
    });

    it('should have no contact selected in the form if no contact is received as input', () => {
      const spyFormReset = jest.spyOn(component.contactSelectForm, 'reset');
      const spyFormGet = jest.spyOn(component.contactSelectForm, 'get');

      component.selectedContact = null;

      expect(spyFormReset).toHaveBeenCalledTimes(1);
      expect(spyFormGet).not.toHaveBeenCalled();
    });

    test.each([[null], [undefined]])(
      'should have no contact selected in the form if invalid value for contactSelectForm',
      (contactSelectForm) => {
        const spyFormReset = jest.spyOn(component.contactSelectForm, 'reset');
        component.contactSelectForm = contactSelectForm;

        component.selectedContact = contact;

        expect(spyFormReset).not.toHaveBeenCalled();
      }
    );

    test.each([[null], [undefined]])(
      'should have no contact selected in the form if invalid value for selectedContactsFormControl',
      (selectedContactsFormControl) => {
        const spyGet = jest.spyOn(component.contactSelectForm, 'get').mockReturnValue(selectedContactsFormControl);
        const spyFormReset = jest.spyOn(component.contactSelectForm, 'reset');

        component.selectedContact = contact;

        expect(spyFormReset).toHaveBeenCalledTimes(1);
        expect(spyGet).toHaveBeenCalledTimes(1);
        expect(component.selectedContact).toBeUndefined();
      }
    );
  });

  describe('OnAddTag', () => {
    it('should add tag when pressing comma key', () => {
      const inputElement = { value: 'example@example.com' };
      const event = new KeyboardEvent('keydown', { key: ',', bubbles: true });
      jest.spyOn(event, 'preventDefault');
      Object.defineProperty(event, 'target', { value: inputElement });

      fixture.detectChanges();
      component.onAddTag(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.selectedContacts.length).toBe(1);
      expect(component.selectedContacts[0]).toEqual({
        id: 'example@example.com',
        email: 'example@example.com',
      } as Contact);
    });

    it('should add tag when pressing Enter key', () => {
      const inputElement = { value: 'example@example.com' };
      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
      jest.spyOn(event, 'preventDefault');
      Object.defineProperty(event, 'target', { value: inputElement });

      fixture.detectChanges();
      component.onAddTag(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.selectedContacts.length).toBe(1);
      expect(component.selectedContacts[0]).toEqual({
        id: 'example@example.com',
        email: 'example@example.com',
      } as Contact);
    });

    it('should not add tag if input value is empty', () => {
      const inputElement = { value: '' };
      const event = new KeyboardEvent('keydown', { key: ',', bubbles: true });
      jest.spyOn(event, 'preventDefault');
      Object.defineProperty(event, 'target', { value: inputElement });

      fixture.detectChanges();
      component.onAddTag(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(component.selectedContacts.length).toBe(0);
    });
  });

  describe('OnItemRemove', () => {
    it('should remove the item from event', () => {
      const event = {
        value: {
          id: '1',
        },
      } as any;

      component.selectedContacts = [
        { id: '1', email: 'email1@gmail.com' },
        { id: '2', email: 'email2@gmail.com' },
      ] as Contact[];

      fixture.detectChanges();
      component.onItemRemove(event);

      expect(component.selectedContacts.length).toEqual(1);
      expect(component.selectedContacts[0]).toEqual({ id: '2', email: 'email2@gmail.com' } as Contact);
    });
  });

  describe('isRequired validation', () => {
    it('should NOT validate when other input bindings are changed', () => {
      component.contactSelectForm.updateValueAndValidity = jest.fn().mockName('updateValueAndValidity');
      component.ngOnChanges({
        hideDropdown: { previousValue: false, currentValue: true, firstChange: false, isFirstChange: () => false },
      });

      expect(component.contactSelectForm.updateValueAndValidity).not.toHaveBeenCalled();
    });

    it('should NOT display a validation error when the isRequired input property is changed to false and no contacts have been inputted', () => {
      // Arrange (show error)
      component.isRequired = true;
      component.ngOnChanges({
        isRequired: { previousValue: false, currentValue: true, firstChange: false, isFirstChange: () => false },
      });
      fixture.detectChanges();

      // Act
      component.isRequired = false;
      component.ngOnChanges({
        isRequired: { previousValue: true, currentValue: false, firstChange: false, isFirstChange: () => false },
      });
      fixture.detectChanges();

      // Assert
      let requiredErrorLabel = fixture.debugElement.nativeElement.querySelector("[data-test-error='required']");
      expect(requiredErrorLabel).toBeNull();
    });

    it('should NOT display a validation error when the form has been touched and the isRequired input property changes to false', () => {
      component.isRequired = true;
      jest.spyOn(component.formDirective, 'touched', 'get').mockReturnValue(true);
      component.ngOnChanges({
        isRequired: { previousValue: false, currentValue: true, firstChange: false, isFirstChange: () => false },
      });
      fixture.detectChanges();

      // Act
      component.isRequired = false;
      component.ngOnChanges({
        isRequired: { previousValue: true, currentValue: false, firstChange: false, isFirstChange: () => false },
      });
      fixture.detectChanges();

      // Assert
      let requiredErrorLabel = fixture.debugElement.nativeElement.querySelector("[data-test-error='required']");
      expect(requiredErrorLabel).toBeNull();
    });
  });
});
