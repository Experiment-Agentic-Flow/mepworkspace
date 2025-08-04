import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { map, Observable } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@jsverse/transloco';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';

@Component({
  selector: 'mep-contact-select-cell-template',
  templateUrl: './contact-select-cell-template.component.html',
  styleUrls: ['./contact-select-cell-template.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    DxTemplateModule,
    TranslocoModule,
    SharedUserInterfaceDirectivesModule
  ]
})

export class ContactSelectCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  @ViewChild('contactSelect') contactSelect: NgSelectComponent;
  @ViewChild('contactSearch') contactSearchInput: ElementRef<HTMLInputElement>;
  
  private contactsFacade = inject(ContactsFacade);

  activeDropdownCellId: string = null;
  filteredContacts: Contact[] = [];
  searchTerm: string = '';
  
  contacts$: Observable<Contact[]> = this.contactsFacade.contacts$.pipe(
    takeUntilDestroyed(),
    map(contacts => {
      if (!contacts) return [];
      return [...contacts].sort((a, b) => this.compareContacts(a, b));
    })
  );
  
  ngOnInit(): void {
    this.contactsFacade.loadContacts();
    
    // Set initial filtered contacts from current contacts
    const initialContacts = this.contactsFacade.contacts();
    if (initialContacts && initialContacts.length > 0) {
      this.filteredContacts = [...initialContacts].sort((a, b) => this.compareContacts(a, b));
    }
    
    
    // Subscribe to contacts$ to ensure filteredContacts is always updated
    this.contacts$.subscribe(contacts => {
      this.filteredContacts = contacts;
      
      // Ensure the selected contact is in the filtered contacts
      // This helps with initial display when a contact is already selected
      this.ensureSelectedContactIsIncluded();
    });
  }
  
  // Update search results as user types
  updateSearch(term: string): void {
    this.searchTerm = term;
    
    const contacts = this.contactsFacade.contacts();
    if (!contacts) return;
    
    if (!term) {
      // If no search term, show all contacts
      this.filteredContacts = [...contacts].sort((a, b) => this.compareContacts(a, b));
    } else {
      // Filter contacts based on search term
      const searchTermLower = term.toLowerCase();
      this.filteredContacts = contacts.filter(contact => {
        // Search in company, name, and email
        const companyMatch = contact.company ? contact.company.toLowerCase().includes(searchTermLower) : false;
        const firstNameMatch = contact.firstName ? contact.firstName.toLowerCase().includes(searchTermLower) : false;
        const lastNameMatch = contact.lastName ? contact.lastName.toLowerCase().includes(searchTermLower) : false;
        const emailMatch = contact.email ? contact.email.toLowerCase().includes(searchTermLower) : false;
        
        // Also search in the formatted name
        const formattedName = this.getContactFormattedName(contact).toLowerCase();
        const formattedMatch = formattedName.includes(searchTermLower);
        
        const result = companyMatch || firstNameMatch || lastNameMatch || emailMatch || formattedMatch;
        
        if (companyMatch) {
          console.log('Match in company for term', term, ':', contact.company);
        }
        
        return result;
      }).sort((a, b) => this.compareContacts(a, b));
      
      console.log(`Found ${this.filteredContacts.length} contacts for term "${term}"`);
    }
    
    // Always ensure selected contact is included in filtered results
    this.ensureSelectedContactIsIncluded();
  }
  
  // Ensure that the currently selected contact is included in filteredContacts
  ensureSelectedContactIsIncluded(): void {
    // Check for cells with selected contacts
    const allCells = document.querySelectorAll('[data-test-field="supplier"]');
    
    allCells.forEach(cellElement => {
      // Get the cell data
      const cell = (cellElement as any).dxTemplateData;
      if (!cell || !cell.data) return;
      
      // Get the contact ID from the supplier data
      // It could be a string ID, or our custom object with contactId property
      let contactId;
      const supplierData = cell.data.supplier;
      
      if (!supplierData) return;
      
      if (typeof supplierData === 'string') {
        contactId = supplierData;
      } else if (typeof supplierData === 'object') {
        contactId = supplierData.contactId || supplierData.id || supplierData.value;
      } else {
        return; // Unrecognized format
      }
      
      if (!contactId) return;
      
      // Check if the contact is already in filteredContacts
      const isIncluded = this.filteredContacts.some(c => c.id === contactId);
      if (isIncluded) return;
      
      // If not included, find the contact in the full list and add it
      const allContacts = this.contactsFacade.contacts();
      if (!allContacts) return;
      
      const contact = allContacts.find(c => c.id === contactId);
      if (contact) {
        // Add the missing contact to filtered contacts
        this.filteredContacts = [...this.filteredContacts, contact];
      }
    });
  }
  
  onContactChange(contact: Contact, cell: any, event?: Event): void {
    this.activeDropdownCellId = null;
    
    if (contact) {
      // this.contactSelected.emit({ contact, cell });
      
      // Update the cell value through the grid API
      if (cell.component) {
        // First ensure the grid is in edit mode for this cell
        if (!cell.isEditing) {
          try {
            cell.component.editCell(cell.rowIndex, cell.column.dataField);
          } catch (error) {
            console.warn('Error setting cell to edit mode:', error);
          }
        }
        
        // Format the contact name
        const formattedName = this.getContactFormattedName(contact);

        // Create a custom object with both ID and display value
        const displayObj = {
          contactId: contact.id,
          supplierName: formattedName,
          toString: () => formattedName,
          value: contact.id
        };
        
        // Update the cell value with our display object
        cell.component.cellValue(cell.rowIndex, cell.column.dataField, displayObj);
        
        // Also update cell.data for direct data binding
        if (cell.data) {
          cell.data.supplier = displayObj;
        }
      }
    }
  }

  onCreateNewContact(): void {
    // Add functionality to create a new contact HON-33073
  }

  getContactFormattedName(contact: Contact | any) {
    // Handle our custom objects created by onAddSearchTermAsContact
    if (contact && contact.supplierName !== undefined) {
      return contact.supplierName;
    }

    // If contact is a string (which can happen for manually entered values)
    if (typeof contact === 'string') {
      return contact;
    }
    
    // Handle standard Contact objects
    if (contact) {
      const fullName = [contact.firstName, contact.lastName].join(' ').trim();
      const formattedName = fullName ? `${contact.company} (${fullName})` : contact.company;
      return formattedName?.trim() || '';
    }

    return '';
  }

  searchContactFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const fullName = [item.firstName, item.lastName].join(' ').toLocaleLowerCase();
    const company = item.company?.toLocaleLowerCase();
    const email = item.email?.toLocaleLowerCase();

    return fullName.indexOf(term) > -1 || company?.indexOf(term) > -1 || email?.indexOf(term) > -1;
  }
  
  compareContacts(a: Contact, b: Contact): number {
    const nameA = this.getContactFormattedName(a).toLowerCase();
    const nameB = this.getContactFormattedName(b).toLowerCase();
    return nameA.localeCompare(nameB);
  }
  
  // Compare function for ng-select to match selected contact with options
  compareContactIds = (contact1: any, contact2: any): boolean => {
    // Safety check - if either is falsy, they're not equal
    if (!contact1 || !contact2) return false;
    
    // Get IDs from both objects, handling different formats
    const id1 = typeof contact1 === 'string' ? contact1 : 
               (contact1.id ? contact1.id : 
               (contact1.contactId ? contact1.contactId : 
               (contact1.value ? contact1.value : contact1)));
               
    const id2 = typeof contact2 === 'string' ? contact2 : 
               (contact2.id ? contact2.id : 
               (contact2.contactId ? contact2.contactId : 
               (contact2.value ? contact2.value : contact2)));
    
    return id1 === id2;
  }
  
  onOpen(cell: any): void {
    this.activeDropdownCellId = this.getCellUniqueId(cell);
    this.searchTerm = '';
    this.updateSearch('');
  }

  onClose(): void {
    this.activeDropdownCellId = null;
  }
  
  getCellUniqueId(cell: any): string {
    return `${cell.key}`;
  }

  onAddSearchTermAsContact(name: string, cell: any): void {
    this.activeDropdownCellId = null;

    const displayObj = {
      contactId: null,
      supplierName: name,
      toString: () => name,
      value: name
    };

    cell.component.cellValue(cell.rowIndex, cell.column.dataField, displayObj);

    if (cell.data) {
      cell.data.supplier = displayObj;
    }
  }
}
