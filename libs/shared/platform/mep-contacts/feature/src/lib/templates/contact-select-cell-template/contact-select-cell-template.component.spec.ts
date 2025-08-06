import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactSelectCellTemplateComponent } from './contact-select-cell-template.component';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { BehaviorSubject } from 'rxjs';
import { MockModule } from 'ng-mocks';
import { NgSelectModule } from '@ng-select/ng-select';
import { signal } from '@angular/core';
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
  
  beforeEach(async () => {
    contactsFacade = {
      loadContacts: jest.fn(),
      contacts$: contactsSubject.asObservable(),
      contacts: contactsSignal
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
        { provide: ContactsFacade, useValue: contactsFacade }
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(ContactSelectCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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

  describe('onContactChange', () => {
    it('should update cell value when contact is selected', () => {
      const mockCell = {
        component: { cellValue: jest.fn() },
        rowIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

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
    });

    it('should create displayObj with toString method that returns formatted contact name', () => {
      const mockCell = {
        component: { cellValue: jest.fn() },
        rowIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      const contact = mockContacts[0];
      const formattedName = 'Company A (John Smith)';
      component.onContactChange(contact, mockCell);
      
      // Capture the object passed to cellValue
      const displayObj = mockCell.component.cellValue.mock.calls[0][2];
      
      // Test the toString method
      expect(displayObj.toString()).toBe(formattedName);
      expect(typeof displayObj.toString).toBe('function');
    });
  });

  describe('onAddSearchTermAsContact', () => {
    it('should add search term as a custom contact', () => {
      const mockCell = {
        component: { cellValue: jest.fn() },
        rowIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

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
      
      expect(mockCell.data.supplier).toEqual(
        expect.objectContaining({
          contactId: null,
          supplierName: searchTerm
        })
      );
    });

    it('should create displayObj with toString method that returns supplierName', () => {
      const mockCell = {
        component: { cellValue: jest.fn() },
        rowIndex: 0,
        column: { dataField: 'supplier' },
        data: { supplier: null }
      };

      const searchTerm = 'Custom Supplier';
      component.onAddSearchTermAsContact(searchTerm, mockCell);
      
      // Capture the object passed to cellValue
      const displayObj = mockCell.component.cellValue.mock.calls[0][2];
      
      // Test the toString method
      expect(displayObj.toString()).toBe(searchTerm);
      expect(typeof displayObj.toString).toBe('function');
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
    it('should set activeDropdownCellId when dropdown opens', () => {
      const mockCell = { key: 'cell-123' };
      component.onOpen(mockCell);
      
      expect(component.activeDropdownCellId).toBe('cell-123');
      expect(component.searchTerm).toBe('');
    });

    it('should clear activeDropdownCellId when dropdown closes', () => {
      component.activeDropdownCellId = 'cell-123';
      component.onClose();
      
      expect(component.activeDropdownCellId).toBeNull();
    });

    it('should generate unique cell ID', () => {
      const mockCell = { key: 'cell-123' };
      expect(component.getCellUniqueId(mockCell)).toBe('cell-123');
    });
  });
});
