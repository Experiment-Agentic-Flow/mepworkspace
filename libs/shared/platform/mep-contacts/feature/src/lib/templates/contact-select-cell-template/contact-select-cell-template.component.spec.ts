import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactSelectCellTemplateComponent } from './contact-select-cell-template.component';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { BehaviorSubject } from 'rxjs';
import { MockModule } from 'ng-mocks';
import { NgSelectModule } from '@ng-select/ng-select';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';

describe('ContactSelectCellTemplateComponent', () => {
  let component: ContactSelectCellTemplateComponent;
  let fixture: ComponentFixture<ContactSelectCellTemplateComponent>;
  let contactsFacade: Partial<ContactsFacade>;
  
  const mockContacts: Contact[] = [
    { 
      id: '1', 
      company: 'Company A', 
      firstName: 'John', 
      lastName: 'Smith',
      email: 'john@example.com'
    },
    { 
      id: '2', 
      company: 'Company B', 
      firstName: 'Jane', 
      lastName: 'Doe',
      email: 'jane@example.com'
    },
    { 
      id: '3', 
      company: 'Company C', 
      firstName: '', 
      lastName: '',
      email: 'info@companyc.com'
    },
    { 
      id: '4', 
      company: '', 
      firstName: 'First', 
      lastName: 'Last',
      email: 'info@companyd.com'
    },
  ] as Contact[];

  const contactsSubject = new BehaviorSubject<Contact[]>(mockContacts);
  const contactsSignal = signal<Contact[]>(mockContacts);
  const contactSavedSignal = signal<Contact>(null);
  const isPanelOpenSignal = signal<boolean>(false);

  beforeEach(async () => {
    contactsFacade = {
      loadContacts: jest.fn(),
      closePanel: jest.fn(),
      openPanel: jest.fn(),
      contacts$: contactsSubject.asObservable(),
      contacts: contactsSignal,
      contactSaved: contactSavedSignal,
      isPanelOpen: isPanelOpenSignal,
    };

    await TestBed.configureTestingModule({
      imports: [
        ContactSelectCellTemplateComponent,
        CommonModule,
        FormsModule,
        MockModule(NgSelectModule),
        MockModule(DxTemplateModule),
        MockModule(TranslocoModule),
        MockModule(SharedUserInterfaceDirectivesModule)
      ],
      providers: [
        { provide: ContactsFacade, useValue: contactsFacade },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(ContactSelectCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    contactSavedSignal.set(null);
    isPanelOpenSignal.set(false);
    component.reopenDropdownCell = null;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  it('should load contacts and sort on initialization', () => {
    expect(contactsFacade.loadContacts).toHaveBeenCalled();

    expect(component.filteredContacts.length).toBe(mockContacts.length);
    expect(component.filteredContacts[0].company).toBe('');
    expect(component.filteredContacts[1].company).toBe('Company A');
    expect(component.filteredContacts[2].company).toBe('Company B');
    expect(component.filteredContacts[3].company).toBe('Company C');
  });

  it('should return empty array if no contacts are found', () => {
    contactsSubject.next(null);
    fixture.detectChanges();

    expect(component.filteredContacts.length).toBe(0);
  });

  describe('contactSaved effect', () => {
    it('should handle saved contact when contactSaved signal emits', () => {
      jest.spyOn(component, 'onContactChange').mockImplementation(() => {});

      component.reopenDropdownCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      contactSavedSignal.set(mockContacts[0]);
      fixture.detectChanges();
      
      expect(component.contactSaved).toBe(true);
      expect(component.onContactChange).toHaveBeenCalledWith(mockContacts[0], component.reopenDropdownCell);
      expect(contactsFacade.closePanel).toHaveBeenCalled();
    });

    it('should not trigger actions when contactSaved signal is null', () => {
      jest.spyOn(component, 'onContactChange').mockImplementation(() => {});

      contactSavedSignal.set(null);
      fixture.detectChanges();
      
      expect(component.onContactChange).not.toHaveBeenCalled();
      expect(contactsFacade.closePanel).not.toHaveBeenCalled();
    });
  });
  
  describe('isPanelOpen effect', () => {
    beforeEach(() => {
      component.reopenDropdownCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      jest.spyOn(component, 'onCellFocusIn').mockImplementation(() => {});
    });
    
    it('should focus cell when panel closes and contact was not saved', () => {
      // Set panel to open state initially
      isPanelOpenSignal.set(true);
      fixture.detectChanges();

      component.contactSaved = false;
      isPanelOpenSignal.set(false);
      fixture.detectChanges();
      
      expect(component.onCellFocusIn).toHaveBeenCalledWith(component.reopenDropdownCell);
    });
    
    it('should not focus cell when panel is open', () => {
      // Set panel to closed state initially
      isPanelOpenSignal.set(false);
      fixture.detectChanges();

      component.contactSaved = false;
      isPanelOpenSignal.set(true);
      fixture.detectChanges();
      
      expect(component.onCellFocusIn).not.toHaveBeenCalled();
      expect(component.contactSaved).toBe(false);
    });
    
    it('should not focus cell when contact was saved', () => {
      // Set panel to open state initially
      isPanelOpenSignal.set(true);
      fixture.detectChanges();

      component.contactSaved = true;
      isPanelOpenSignal.set(false);
      fixture.detectChanges();
      
      expect(component.onCellFocusIn).not.toHaveBeenCalled();
      expect(component.contactSaved).toBe(false);
    });
    
    it('should not focus cell when reopenDropdownCell is null', () => {
      // Set panel to open state initially
      isPanelOpenSignal.set(true);
      fixture.detectChanges();

      component.contactSaved = false;
      component.reopenDropdownCell = null;
      isPanelOpenSignal.set(false);
      fixture.detectChanges();
      
      expect(component.onCellFocusIn).not.toHaveBeenCalled();
    });
  });

  describe('getContactFormattedName', () => {
    it('should return empty string for null contact', () => {
      expect(component.getContactFormattedName(null)).toBe('');
    });

    it('should return supplierName if available', () => {
      const contact = { supplierName: 'Supplier XYZ' };
      expect(component.getContactFormattedName(contact)).toBe('Supplier XYZ');
    });

    it('should format name with company and full name', () => {
      const contact = { company: 'ABC Corp', firstName: 'John', lastName: 'Doe' };
      expect(component.getContactFormattedName(contact)).toBe('ABC Corp (John Doe)');
    });

    it('should use only company when no name is available', () => {
      const contact = { company: 'ABC Corp', firstName: '', lastName: '' };
      expect(component.getContactFormattedName(contact)).toBe('ABC Corp');
    });

    it('should return empty string if formattedName is null', () => {
      const contact = { company: '', firstName: '', lastName: '' };
      expect(component.getContactFormattedName(contact)).toBe('');
    });
  });

  describe('compareContactIds', () => {
    it('should return false if either contact is null', () => {
      expect(component.compareContactIds(null, { contactId: '1' })).toBeFalsy();
      expect(component.compareContactIds({ contactId: '1' }, null)).toBeFalsy();
    });

    it('should compare contactIds when available', () => {
      expect(component.compareContactIds({ contactId: '1' }, { contactId: '1' })).toBeTruthy();
      expect(component.compareContactIds({ contactId: '1' }, { contactId: '2' })).toBeFalsy();
    });

    it('should compare supplierName when contactId not available', () => {
      expect(component.compareContactIds({ supplierName: 'ABC' }, { supplierName: 'ABC' })).toBeTruthy();
      expect(component.compareContactIds({ supplierName: 'ABC' }, { supplierName: 'XYZ' })).toBeFalsy();
    });

    it('should compare mixed types correctly', () => {
      expect(component.compareContactIds({ contactId: '1' }, { supplierName: '1' })).toBeTruthy();
      expect(component.compareContactIds({ contactId: '1' }, { supplierName: '2' })).toBeFalsy();
    });
  });

  describe('compareContacts', () => {
    it('should compare contacts alphabetically by formatted name', () => {
      const contactA = { id: '1', company: 'A Corp', firstName: 'John', lastName: 'Doe', email: '' } as Contact;
      const contactB = { id: '2', company: 'B Corp', firstName: 'Jane', lastName: 'Smith', email: '' } as Contact;
      
      expect(component.compareContacts(contactA, contactB)).toBeLessThan(0);
      expect(component.compareContacts(contactB, contactA)).toBeGreaterThan(0);
    });

    it('should handle case-insensitive comparison', () => {
      const contactA = { id: '1', company: 'abc corp', firstName: 'John', lastName: 'Doe', email: '' } as Contact;
      const contactB = { id: '2', company: 'ABC Corp', firstName: 'John', lastName: 'Doe', email: '' } as Contact;
      
      expect(component.compareContacts(contactA, contactB)).toBe(0);
    });
    
    it('should prioritize full formatted name over just company name in comparison', () => {
      const contactA = { id: '1', company: 'Same Company', firstName: 'Adam', lastName: 'Smith', email: '' } as Contact;
      const contactB = { id: '2', company: 'Same Company', firstName: 'Bob', lastName: 'Jones', email: '' } as Contact;
      
      expect(component.compareContacts(contactA, contactB)).toBeLessThan(0);
    });

    it('should use getContactFormattedName for comparison', () => {
      const getContactFormattedNameSpy = jest.spyOn(component, 'getContactFormattedName');
      
      const contactA = { id: '1', company: 'A Corp', firstName: 'John', lastName: 'Doe', email: '' } as Contact;
      const contactB = { id: '2', company: 'B Corp', firstName: 'Jane', lastName: 'Smith', email: '' } as Contact;
      
      component.compareContacts(contactA, contactB);
      
      expect(getContactFormattedNameSpy).toHaveBeenCalledWith(contactA);
      expect(getContactFormattedNameSpy).toHaveBeenCalledWith(contactB);
    });
  });

  describe('onContactChange', () => {
    it('should update cell value when contact is selected', () => {
      const mockCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      jest.spyOn(component, 'focusNextCell').mockImplementation(() => {});

      const contact = mockContacts[0];
      component.onContactChange(contact, mockCell);

      const formattedName = 'Company A (John Smith)';
      expect(mockCell.component.cellValue).toHaveBeenCalledWith(
        0, 
        'supplier', 
        expect.objectContaining({ 
          contactId: '1',
          supplierName: formattedName
        })
      );
      
      expect(mockCell.data.supplier).toEqual(
        expect.objectContaining({
          contactId: '1',
          supplierName: formattedName
        })
      );
      
      expect(component.focusNextCell).toHaveBeenCalledWith(mockCell);
    });

    it('should create displayObj with toString method that returns formatted contact name', () => {
      const mockCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      jest.spyOn(component, 'focusNextCell').mockImplementation(() => {});
      
      const contact = mockContacts[0];
      const formattedName = 'Company A (John Smith)';
      component.onContactChange(contact, mockCell);
      
      // Capture the object passed to cellValue
      const displayObj = mockCell.component.cellValue.mock.calls[0][2];
      
      // Test the toString method
      expect(displayObj.toString()).toBe(formattedName);
      expect(typeof displayObj.toString).toBe('function');
      
      expect(component.focusNextCell).toHaveBeenCalledWith(mockCell);
    });
  });

  describe('onSearchInputKeyDown', () => {
    it('should navigate to next cell when Tab key is pressed', () => {
      const mockCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null },
        key: 'cell-1'
      };

      const tabEvent = new KeyboardEvent('keydown', { key: 'Tab' });
      const preventDefaultSpy = jest.spyOn(tabEvent, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(tabEvent, 'stopPropagation');
      
      const mockDropdown = {
        isOpen: true,
        close: jest.fn()
      };

      component.activeDropdownCellId = 'cell-1';
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(mockDropdown);
      jest.spyOn(component, 'focusNextCell').mockImplementation(() => {});

      component.onSearchInputKeyDown(tabEvent, mockCell);
      

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(component.focusNextCell).toHaveBeenCalledWith(mockCell);
    });

    it('should navigate to previous cell when Shift+Tab is pressed', () => {
      const mockCell = {
        component: {
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null },
        key: 'cell-1'
      };

      const shiftTabEvent = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true });
      const preventDefaultSpy = jest.spyOn(shiftTabEvent, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(shiftTabEvent, 'stopPropagation');

      const mockDropdown = {
        isOpen: true,
        close: jest.fn()
      };

      component.activeDropdownCellId = 'cell-1';
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(mockDropdown);
      jest.spyOn(component, 'focusPreviousCell').mockImplementation(() => {});

      component.onSearchInputKeyDown(shiftTabEvent, mockCell);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(component.focusPreviousCell).toHaveBeenCalledWith(mockCell);
    });
  });

  describe('onAddSearchTermAsContact', () => {
    it('should add search term as a custom contact', () => {
      const mockCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };
      
      jest.spyOn(component, 'focusNextCell').mockImplementation(() => {});

      const searchTerm = 'Custom Supplier';
      component.onAddSearchTermAsContact(searchTerm, mockCell);

      expect(mockCell.component.cellValue).toHaveBeenCalledWith(
        0, 
        'supplier', 
        expect.objectContaining({ 
          contactId: null,
          supplierName: searchTerm
        })
      );
      
      expect(component.activeDropdownCellId).toBeNull();
      expect(mockCell.data.supplier).toEqual(
        expect.objectContaining({
          contactId: null,
          supplierName: searchTerm
        })
      );
      
      expect(component.focusNextCell).toHaveBeenCalledWith(mockCell);
    });

    it('should create displayObj with toString method that returns supplierName', () => {
      const mockCell = {
        component: { 
          cellValue: jest.fn(),
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      jest.spyOn(component, 'focusNextCell').mockImplementation(() => {});
      
      const searchTerm = 'Custom Supplier';
      component.onAddSearchTermAsContact(searchTerm, mockCell);
      
      // Capture the object passed to cellValue
      const displayObj = mockCell.component.cellValue.mock.calls[0][2];
      
      // Test the toString method
      expect(displayObj.toString()).toBe(searchTerm);
      expect(typeof displayObj.toString).toBe('function');
      
      expect(component.focusNextCell).toHaveBeenCalledWith(mockCell);
    });
  });
  
  describe('onCreateNewContact', () => {
    it('should call openPanel on the contactsFacade', () => {
      component.onCreateNewContact();
      expect(contactsFacade.openPanel).toHaveBeenCalled();
    });

    it('should close the active dropdown if one is open', () => {
      const mockDropdown = {
        isOpen: true,
        close: jest.fn()
      };
      
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(mockDropdown);
      
      component.onCreateNewContact();
      
      expect(mockDropdown.close).toHaveBeenCalled();
      expect(contactsFacade.openPanel).toHaveBeenCalled();
    });

    it('should not attempt to close dropdown if none is available', () => {
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(null);
      
      expect(() => component.onCreateNewContact()).not.toThrow();
      expect(contactsFacade.openPanel).toHaveBeenCalled();
    });
  });

  describe('updateSearch', () => {
    it('should reset filteredContacts when search term is empty', () => {
      component.updateSearch('');
      expect(component.filteredContacts.length).toBe(mockContacts.length);
    });

    it('should filter contacts by company name', () => {
      component.updateSearch('company a');
      expect(component.filteredContacts.length).toBe(1);
      expect(component.filteredContacts[0].company).toBe('Company A');
    });

    it('should filter contacts by first name', () => {
      component.updateSearch('john');
      expect(component.filteredContacts.length).toBe(1);
      expect(component.filteredContacts[0].firstName).toBe('John');
    });

    it('should filter contacts by last name', () => {
      component.updateSearch('doe');
      expect(component.filteredContacts.length).toBe(1);
      expect(component.filteredContacts[0].lastName).toBe('Doe');
    });

    it('should handle case-insensitive search', () => {
      component.updateSearch('COMPANY B');
      expect(component.filteredContacts.length).toBe(1);
      expect(component.filteredContacts[0].company).toBe('Company B');
    });

    it('should return if there are no contacts', () => {
      contactsSignal.set(null);
      fixture.detectChanges();
      component.updateSearch('test');

      expect(component.filteredContacts.length).toBe(0);
    });
  });

  describe('UI interaction', () => {
    describe('onClose', () => {
      beforeEach(() => {
        const isPanelOpenSignal = signal<boolean>(false);
        contactsFacade.isPanelOpen = isPanelOpenSignal;
        component.updateSearch = jest.fn();
      });
      
      it('should clear activeDropdownCellId when dropdown closes', () => {
        const mockCell = { key: 'cell-123' };
        component.activeDropdownCellId = 'cell-123';
        component.onClose(mockCell);
        
        expect(component.activeDropdownCellId).toBeNull();
      });

      it('should set reopenDropdownCell to the provided cell', () => {
        const mockCell = { key: 'cell-123' };
        component.onClose(mockCell);
        
        expect(component.reopenDropdownCell).toBe(mockCell);
      });
      
      it('should reset search term and update filtered contacts when panel is not open', () => {
        const mockCell = { key: 'cell-123' };
        component.searchTerm = 'test';
        
        component.onClose(mockCell);
        
        expect(component.searchTerm).toBe('');
        expect(component.updateSearch).toHaveBeenCalledWith('');
      });
      
      it('should not reset search term when contacts panel is open', () => {
        const isPanelOpenSignal = signal<boolean>(true);
        contactsFacade.isPanelOpen = isPanelOpenSignal;
        
        const mockCell = { key: 'cell-123' };
        component.searchTerm = 'test';
        
        component.onClose(mockCell);
        
        expect(component.searchTerm).toBe('test');
        expect(component.updateSearch).not.toHaveBeenCalled();
      });
    });

    it('should generate unique cell ID', () => {
      const mockCell = { key: 'cell-123' };
      expect(component.getCellUniqueId(mockCell)).toBe('cell-123');
    });
  });
  
  describe('onOpen', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      
      component.searchInput = {
        nativeElement: {
          focus: jest.fn()
        }
      } as any;
      
      component.updateSearch = jest.fn();
      jest.spyOn(component as any, 'updateDropdownMap');
    });
    
    afterEach(() => {
      jest.useRealTimers();
    });
    
    it('should set activeDropdownCellId, update dropdown map, and focus on search input', () => {
      const mockCell = { key: 'cell-123' };
      component.onOpen(mockCell);
      
      expect(component.activeDropdownCellId).toBe('cell-123');
      expect(component.searchInput.nativeElement.focus).not.toHaveBeenCalled();
      
      jest.advanceTimersByTime(50);
      expect((component as any).updateDropdownMap).toHaveBeenCalled();
      expect(component.searchInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('focusNextCell', () => {
    let mockDropdown;
    
    beforeEach(() => {
      mockDropdown = {
        isOpen: true,
        close: jest.fn()
      };
      
      component.searchTerm = 'test';
      component.updateSearch = jest.fn();
      component.activeDropdownCellId = 'cell-123';
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(mockDropdown);
    });
    
    it('should close any open dropdown and reset search state', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };
      
      component.focusNextCell(mockCell);
      
      expect(mockDropdown.close).toHaveBeenCalled();
      expect(component.searchTerm).toBe('');
      expect(component.updateSearch).toHaveBeenCalledWith('');
      expect(component.activeDropdownCellId).toBeNull();
    });
    
    it('should navigate to the next cell in the same row', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };
      
      component.focusNextCell(mockCell);
      
      expect(mockCell.component.getCellElement).toHaveBeenCalledWith(1, 3);
      expect(mockCell.component.focus).toHaveBeenCalled();
      expect(mockCell.component.editCell).toHaveBeenCalledWith(1, 3);
    });
    
    it('should navigate to the first cell of the next row if at the end of current row', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(3),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 2
      };
      
      component.focusNextCell(mockCell);
      
      expect(mockCell.component.getCellElement).toHaveBeenCalledWith(1, 0);
      expect(mockCell.component.focus).toHaveBeenCalled();
      expect(mockCell.component.editCell).toHaveBeenCalledWith(1, 0);
    });
    
    it('should not navigate if at the last cell of the last row', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(3),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}]),
          getCellElement: jest.fn(),
          focus: jest.fn(),
          columnOption: jest.fn(),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };
      
      component.focusNextCell(mockCell);
      
      expect(mockCell.component.getCellElement).not.toHaveBeenCalled();
      expect(mockCell.component.focus).not.toHaveBeenCalled();
      expect(mockCell.component.editCell).not.toHaveBeenCalled();
    });
    
    it('should not start editing if the next cell is not editable', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: false }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };
      
      component.focusNextCell(mockCell);
      
      expect(mockCell.component.getCellElement).toHaveBeenCalledWith(1, 3);
      expect(mockCell.component.focus).toHaveBeenCalled();
      expect(mockCell.component.editCell).not.toHaveBeenCalled();
    });
    
    it('should handle when dropdown is not available', () => {
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(null);
      
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };
      
      // Should not throw error
      expect(() => component.focusNextCell(mockCell)).not.toThrow();
      
      // State should still be reset
      expect(component.searchTerm).toBe('');
      expect(component.updateSearch).toHaveBeenCalledWith('');
      expect(component.activeDropdownCellId).toBeNull();
    });
    
    it('should handle when cell element is not available', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue(null),
          focus: jest.fn(),
          columnOption: jest.fn(),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };
      
      component.focusNextCell(mockCell);
      
      expect(mockCell.component.getCellElement).toHaveBeenCalledWith(1, 3);
      expect(mockCell.component.focus).not.toHaveBeenCalled();
      expect(mockCell.component.editCell).not.toHaveBeenCalled();
    });
  });

  describe('focusPreviousCell', () => {
    let mockDropdown;

    beforeEach(() => {
      mockDropdown = {
        isOpen: true,
        close: jest.fn()
      };
      component.searchTerm = 'test';
      component.updateSearch = jest.fn();
      component.activeDropdownCellId = 'cell-123';
      jest.spyOn(component as any, 'getDropdownForActiveCell').mockReturnValue(mockDropdown);
    });

    it('should close any open dropdown and reset search state', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };

      component.focusPreviousCell(mockCell);

      expect(mockDropdown.close).toHaveBeenCalled();
      expect(component.searchTerm).toBe('');
      expect(component.updateSearch).toHaveBeenCalledWith('');
      expect(component.activeDropdownCellId).toBeNull();
    });

    it('should navigate to the previous cell in the same row', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(5),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 2
      };

      component.focusPreviousCell(mockCell);

      expect(mockCell.component.getCellElement).toHaveBeenCalledWith(1, 1);
      expect(mockCell.component.focus).toHaveBeenCalled();
      expect(mockCell.component.editCell).toHaveBeenCalledWith(1, 1);
    });

    it('should navigate to the last cell of the previous row if at the start of current row', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(3),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}, {}]),
          getCellElement: jest.fn().mockReturnValue({}),
          focus: jest.fn(),
          columnOption: jest.fn().mockReturnValue({ allowEditing: true }),
          editCell: jest.fn()
        },
        rowIndex: 1,
        columnIndex: 0
      };

      component.focusPreviousCell(mockCell);

      expect(mockCell.component.getCellElement).toHaveBeenCalledWith(0, 2);
      expect(mockCell.component.focus).toHaveBeenCalled();
      expect(mockCell.component.editCell).toHaveBeenCalledWith(0, 2);
    });

    it('should not navigate if at the first cell of the first row', () => {
      const mockCell = {
        component: {
          columnCount: jest.fn().mockReturnValue(3),
          getVisibleRows: jest.fn().mockReturnValue([{}, {}]),
          getCellElement: jest.fn(),
          focus: jest.fn(),
          columnOption: jest.fn(),
          editCell: jest.fn()
        },
        rowIndex: 0,
        columnIndex: 0
      };

      component.focusPreviousCell(mockCell);

      expect(mockCell.component.getCellElement).not.toHaveBeenCalled();
      expect(mockCell.component.focus).not.toHaveBeenCalled();
      expect(mockCell.component.editCell).not.toHaveBeenCalled();
    });
  });

  describe('dropdown handling', () => {
    let mockSelectComponent;

    beforeEach(() => {
      mockSelectComponent = {
        element: {
          closest: jest.fn().mockImplementation((selector) => {
            if (selector === '[data-cell-id]') {
              return {
                getAttribute: jest.fn().mockReturnValue('cell-123')
              };
            }
            return null;
          })
        },
        open: jest.fn(),
        isOpen: false
      };
      
      component.ngSelectComponents = {
        first: mockSelectComponent,
        forEach: jest.fn((callback) => {
          callback(mockSelectComponent, 0);
        }),
        changes: new BehaviorSubject(null)
      } as any;
    });
    
    it('should update dropdown map when view initializes', () => {
      const updateMapSpy = jest.spyOn(component as any, 'updateDropdownMap');
      
      component.ngAfterViewInit();
      expect(updateMapSpy).toHaveBeenCalled();
    });

    it('should update dropdown map when select components change', () => {
      const updateMapSpy = jest.spyOn(component as any, 'updateDropdownMap');
      
      component.ngAfterViewInit();
      const changesSubscriber = (component.ngSelectComponents.changes as BehaviorSubject<any>).subscribe(() => {
      });
      
      (component.ngSelectComponents.changes as BehaviorSubject<any>).next([mockSelectComponent]);
      
      expect(updateMapSpy).toHaveBeenCalled();
      changesSubscriber.unsubscribe();
    });

    it('should return first dropdown when no active cell ID is set', () => {
      component.activeDropdownCellId = null;
      component.ngAfterViewInit();
      
      const dropdown = (component as any).getDropdownForActiveCell();
      expect(dropdown).toBe(mockSelectComponent);
    });

    it('should return correct dropdown for active cell ID', () => {
      component.activeDropdownCellId = 'cell-123';
      component.ngAfterViewInit();
      
      const dropdown = (component as any).getDropdownForActiveCell();
      expect(dropdown).toBe(mockSelectComponent);
    });
    
    it('should return active dropdown through contactSelect getter', () => {
      component.activeDropdownCellId = 'cell-123';
      component.ngAfterViewInit();
      
      expect(component.contactSelect).toBe(mockSelectComponent);
      
      component.activeDropdownCellId = null;
      expect(component.contactSelect).toBe(component.ngSelectComponents.first);
    });
    
    it('should handle non-existent cell ID in contactSelect getter', () => {
      component.activeDropdownCellId = 'non-existent-cell';
      component.ngAfterViewInit();
      
      expect(component.contactSelect).toBe(component.ngSelectComponents.first);
    });

    it('should open dropdown on cell focus in', () => {
      jest.useFakeTimers();
      const mockEvent = { 
        target: document.createElement('div'),
        stopPropagation: jest.fn()
      } as any as FocusEvent;
      
      const mockCell = { key: 'cell-123' };
      component.ngAfterViewInit();
      component.onCellFocusIn(mockCell, mockEvent);
      
      expect(component.activeDropdownCellId).toBe('cell-123');
      
      jest.advanceTimersByTime(60);
      expect(mockSelectComponent.open).toHaveBeenCalled();
      
      jest.useRealTimers();
    });

    it('should not reopen dropdown when already focused within dropdown', () => {
      const ngSelectDiv = document.createElement('div');
      ngSelectDiv.className = 'ng-select';
      
      const mockEvent = { 
        target: document.createElement('div'),
        stopPropagation: jest.fn()
      } as any as FocusEvent;
      
      mockEvent.target['closest'] = jest.fn().mockReturnValue(ngSelectDiv);
      
      const mockCell = { key: 'cell-123' };
      component.onCellFocusIn(mockCell, mockEvent);
      
      expect(component.activeDropdownCellId).not.toBe('cell-123');
    });
  });
});
