import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { ContactSelectComponent } from './contact-select.component';
import { Contact } from '@hcworkspace/contacts/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { By } from '@angular/platform-browser';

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
      imports: [NgSelectModule, NgOptionHighlightModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
  }));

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

    it('should sort the input contacts', fakeAsync(() => {
      let contacts: Contact[] = [];
      component.contacts$.subscribe(data => (contacts = data));
      tick();
      expect([contacts[0].id, contacts[1].id, contacts[2].id]).toEqual(['1', '3', '2']);
    }));

    it('should have a chipsValidator on selectedContactsFormControl', fakeAsync(() => {
      const selectedContacts = [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email@email', company: 'Trimble' },
        { id: '', firstName: 'Michael', lastName: 'Ralphan', email: 'michael.ralphan@myco@net', company: 'MyCo' }
      ];
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: selectedContacts
      });
      tick();

      const control = component.contactSelectForm.controls['selectedContactsFormControl'];
      const chipsValidator = control.validator(control);
      expect(chipsValidator).toEqual({ invalidChips: true });
    }));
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
    spyOn(component.createNewContact, 'emit');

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

  describe('hasValidEmail', () => {
    using
      .cases(
        [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: '', company: 'Trimble' }],
        [{ id: ' ', firstName: '', lastName: '', email: ' ', company: '' }]
      )
      .it('should return false on  or whitespace email assigned to the input contact', contact => {
        const result = component.hasValidEmail(contact);
        expect(result).toBe(false);
      });

    using
      .cases(
        [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email', company: 'Trimble' }],
        [{ id: '', firstName: '', lastName: '', email: '.email', company: '' }],
        [{ id: '', firstName: '', lastName: '', email: 'email.', company: '' }],
        [{ id: '', firstName: '', lastName: '', email: 'email@', company: '' }]
      )
      .it('should return false on invalid email assigned to the input contact', contact => {
        const result = component.hasValidEmail(contact);
        expect(result).toBe(false);
      });

    using
      .cases(
        [{ id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email@email', company: 'Trimble' }],
        [{ id: '', firstName: '', lastName: '', email: 'email@email.email', company: '' }]
      )
      .it('should return true on correct email assigned to the input contact', contact => {
        const result = component.hasValidEmail(contact);
        expect(result).toBe(true);
      });
  });

  describe('chipsValidator', () => {
    it('should return invalidChips error on control containing a contact with invalidEmail as chip', () => {
      const selectedContacts = [
        { id: '', firstName: 'Mike', lastName: 'Ralph', email: 'email@email', company: 'Trimble' },
        { id: '', firstName: 'Michael', lastName: 'Ralphan', email: 'michael.ralphan@myco@net', company: 'MyCo' }
      ];
      const control = new FormControl(selectedContacts);
      const result = component.chipsValidator(control);
      expect(result).toEqual({ invalidChips: true });
    });

    using.cases([null], [[]], ['']).it('should return null on control having no value', controlValue => {
      const control = new FormControl(controlValue);
      const result = component.chipsValidator(control);
      expect(result).toEqual(null);
    });

    it('should return null on null input', () => {
      const result = component.chipsValidator(null);
      expect(result).toEqual(null);
    });
  });

  describe('resetSelector', () => {
    it('should remove all selected contacts from the chip selector', fakeAsync(() => {
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: mockedContacts
      });
      fixture.detectChanges();
      tick();

      const selectedContactsFormControl = component.contactSelectForm.get('selectedContactsFormControl');
      const selectedContactsFormControlSpy = spyOn(selectedContactsFormControl, 'reset').and.callThrough();
      component.resetSelector();
      tick();

      expect(selectedContactsFormControl.value).toBeNull();
      expect(selectedContactsFormControlSpy).toHaveBeenCalledTimes(1);
    }));

    it('should call just 1 time setValidators on selectedContactsFormControl', () => {
      const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
      const setValidatorsSpy = spyOn(selectedContactsFormControl, 'setValidators').and.callThrough();

      component.resetSelector();

      expect(setValidatorsSpy).toHaveBeenCalledTimes(1);
    });

    it('should set chipsValidator on selectedContactsFormControl', fakeAsync(() => {
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }]
      });
      fixture.detectChanges();
      tick();

      component.resetSelector();
      tick();

      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }]
      });
      fixture.detectChanges();
      tick();

      const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
      expect(selectedContactsFormControl.validator(selectedContactsFormControl)).toEqual({ invalidChips: true });
    }));

    it('should remove required validator from selectedContactsFormControl', fakeAsync(() => {
      const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
      selectedContactsFormControl.setValidators(Validators.required);
      tick();
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: null
      });
      fixture.detectChanges();
      tick();

      component.resetSelector();
      tick();

      expect(selectedContactsFormControl.validator(selectedContactsFormControl)).toEqual(null);
    }));
  });

  describe('checkValidity', () => {
    it('should return false if invalidChips error is encountered inside selectedContactsFormControl', fakeAsync(() => {
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }]
      });
      fixture.detectChanges();
      tick();
      expect(component.checkValidity()).toBe(false);
    }));

    it('should set required validator on selectedContactsFormControl if invalidChips error is encountered inside this control', fakeAsync(() => {
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }]
      });
      tick();

      component.checkValidity();
      tick();

      component.contactSelectForm.patchValue({
        selectedContactsFormControl: []
      });
      tick();

      const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
      expect(selectedContactsFormControl.validator(selectedContactsFormControl)).toEqual({ required: true });
    }));

    using.cases([null], [[]]).it(
      'should set invalidChips validator on null or zero length selectedContactsFormControl value',
      fakeAsync(selectedContacts => {
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        tick();

        component.checkValidity();
        tick();

        component.contactSelectForm.patchValue({
          selectedContactsFormControl: [
            { id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }
          ]
        });
        tick();

        const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
        expect(selectedContactsFormControl.validator(selectedContactsFormControl)).toEqual({ invalidChips: true });
      })
    );

    using.cases([null], [[]]).it(
      'should set required validator on null or zero length selectedContactsFormControl value',
      fakeAsync(selectedContacts => {
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        tick();

        component.checkValidity();
        tick();

        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        tick();

        const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
        expect(selectedContactsFormControl.validator(selectedContactsFormControl)).toEqual({ required: true });
      })
    );

    using.cases([null], [[]]).it(
      'should set required error on selectedContactsFormControl on null or zero length selectedContactsFormControl value',
      fakeAsync(selectedContacts => {
        const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
        const setErrorsSpy = spyOn(selectedContactsFormControl, 'setErrors').and.callThrough();
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        tick();

        component.checkValidity();
        tick();

        expect(setErrorsSpy).toHaveBeenCalledWith({ required: true });
      })
    );

    using.cases([null], [[]]).it(
      'should set mark as touched selectedContactsFormControl on null or zero length selectedContactsFormControl value',
      fakeAsync(selectedContacts => {
        const selectedContactsFormControl = component.contactSelectForm.controls['selectedContactsFormControl'];
        const markAsTouchedSpy = spyOn(selectedContactsFormControl, 'markAsTouched').and.callThrough();
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        tick();

        component.checkValidity();
        tick();

        expect(markAsTouchedSpy).toHaveBeenCalledTimes(1);
      })
    );

    using.cases([null], [[]]).it(
      'should return false on null or zero length selectedContactsFormControl value',
      fakeAsync(selectedContacts => {
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        tick();

        expect(component.checkValidity()).toBe(false);
      })
    );

    it('should return true contacts assigned into selectedContactsFormControl', fakeAsync(() => {
      component.contactSelectForm.patchValue({
        selectedContactsFormControl: mockedContacts
      });
      tick();

      expect(component.checkValidity()).toBe(true);
    }));

    using.cases([null], [[]]).it(
      'should appear info about required selected contact where the selectedContactsFormControl has a null or empty value assigned',
      fakeAsync(selectedContacts => {
        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        fixture.detectChanges();
        tick();

        component.checkValidity();

        component.contactSelectForm.patchValue({
          selectedContactsFormControl: selectedContacts
        });
        fixture.detectChanges();
        tick();

        const inputError = fixture.debugElement.query(By.css('.t-input-error-message'));
        expect(inputError.nativeElement.outerText).toContain('.contacts.pleaseAddContact');
      })
    );
  });

  it('should update the selected contacts into the selectedContactsFormControl when a new one is created on the fly', () => {
    const contactCreatedOnTheFly: Contact = {
      id: '4',
      firstName: 'Laur',
      lastName: 'Almond',
      email: 'laur.almond@ymail.com',
      company: 'Trimble'
    };
    const updatedContacts = [...mockedContacts, contactCreatedOnTheFly];
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    component.contacts$ = hot('-a-b-|', { a: mockedContacts, b: updatedContacts });
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(component.contactSelectForm.get('selectedContactsFormControl').value).toEqual([contactCreatedOnTheFly]);
  });

  it('should emit the selectedContactsChange when a new contact is created on the fly', () => {
    const contactCreatedOnTheFly: Contact = {
      id: '4',
      firstName: 'Laur',
      lastName: 'Almond',
      email: 'laur.almond@ymail.com',
      company: 'Trimble'
    };
    const updatedContacts = [...mockedContacts, contactCreatedOnTheFly];
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    spyOn(component.selectedContactsChange, 'emit');
    component.contacts$ = hot('-a-b-|', { a: mockedContacts, b: updatedContacts });
    fixture.detectChanges();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(component.selectedContactsChange.emit).toHaveBeenCalledTimes(1);
  });

  it('should not update the selected contacts into the selectedContactsFormControl when there is not a new one created on the fly', fakeAsync(() => {
    fixture = TestBed.createComponent(ContactSelectComponent);
    component = fixture.componentInstance;
    component.contacts$ = hot('-a-b-|', { a: mockedContacts, b: mockedContacts });
    fixture.detectChanges();
    component.contactSelectForm.patchValue({
      selectedContactsFormControl: [mockedContacts[0]]
    });
    tick();

    getTestScheduler().flush();
    fixture.detectChanges();

    expect(component.contactSelectForm.get('selectedContactsFormControl').value).toEqual([mockedContacts[0]]);
  }));

  it('should appear info about invalidChips when invalid contacts are selected', fakeAsync(() => {
    component.contactSelectForm.patchValue({
      selectedContactsFormControl: [{ id: '1', firstName: 'Alin', lastName: 'Mihai', email: '', company: 'dev-rot' }]
    });
    fixture.detectChanges();
    tick();

    const inputError = fixture.debugElement.query(By.css('.t-input-error-message'));
    expect(inputError.nativeElement.outerText).toContain('.contacts.oneOrMoreContactsHasInvalidEmail');
  }));
});
