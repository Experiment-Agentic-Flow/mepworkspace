import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { map, Observable } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';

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
  ]
})

/*
  [searchable]="true"
  [clearable]="true"
  bindLabel="email"
  bindValue="id"
  placeholder="{{ t('selectContact') }}"
  [ngModel]="cell.data?.id"
  (change)="onContactChange($event, cell)"
  appendTo="body"
           */
export class ContactSelectCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  
  @Output() createContact = new EventEmitter<any>();
  @Output() contactSelected = new EventEmitter<{contact: Contact, cell: any}>();
  
  private contactsFacade = inject(ContactsFacade);
  // We'll override this in ngOnInit with a sorted version
  contacts$: Observable<Contact[]> = this.contactsFacade.contacts$;
  // Keep a reference to the contacts signal for synchronous access
  contactOptions = this.contactsFacade.contacts();
  
  // For custom search in the header
  searchTerm = '';
  filteredContacts: Contact[] = [];
  
  ngOnInit(): void {
    // Load contacts and sort them by our custom compare function
    this.contactsFacade.loadContacts();
    
    // Set initial filtered contacts from current contacts
    const initialContacts = this.contactsFacade.contacts();
    if (initialContacts && initialContacts.length > 0) {
      this.filteredContacts = [...initialContacts].sort((a, b) => this.compareContacts(a, b));
    }
    
    // Transform the contacts$ observable to sort the contacts and update filteredContacts
    this.contacts$ = this.contactsFacade.contacts$.pipe(
      map(contacts => {
        if (!contacts) return [];
        // Create a sorted copy of the contacts array
        const sortedContacts = [...contacts].sort((a, b) => this.compareContacts(a, b));
        // Update filteredContacts with the complete sorted list
        this.filteredContacts = sortedContacts;
        return sortedContacts;
      })
    );
    
    // Subscribe to contacts$ to ensure filteredContacts is always updated
    this.contacts$.pipe(
      takeUntilDestroyed()
    ).subscribe(contacts => {
      this.filteredContacts = contacts;
      
      // Ensure the selected contact is in the filtered contacts
      // This helps with initial display when a contact is already selected
      this.ensureSelectedContactIsIncluded();
    });
  }
  
  // Update search results as user types
  updateSearch(term: string): void {
    console.log('Searching for:', term);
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
    console.log('onContactChange called with contact:', contact);
    console.log('cell data before update:', cell.data);

    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    
    if (contact) {
      this.contactSelected.emit({ contact, cell });
      
      // Update the cell value through the grid API
      if (cell.component) {
        // Store the contact ID, not just the formatted name
        console.log('Storing contact ID in cell:', contact.id);
        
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
          // Store the ID as a standard property
          contactId: contact.id,
          // Store the display name for easy access
          supplierName: formattedName,
          // Add toString method for immediate display in the grid
          toString: () => formattedName,
          // Add value property to match with the column's customizeText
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
  
  onCreateNewContact(cell: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    
    this.createContact.emit(cell);
  }
  
  getContactFormattedName(contact: Contact): string {
    if (!contact) return '';
    
    // First try to use the company name if available
    if (contact.company) {
      // If we have personal info, include it with the company
      if (contact.firstName || contact.lastName) {
        const personName = [contact.firstName, contact.lastName].filter(Boolean).join(' ');
        return `${contact.company} - ${personName}`;
      } else {
        return contact.company;
      }
    }
    
    // If no company, use person's name
    if (contact.firstName || contact.lastName) {
      return [contact.firstName, contact.lastName].filter(Boolean).join(' ');
    }
    
    // Fall back to email if we have nothing else
    return contact.email || 'Unknown Contact';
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
  
  onOpen(): void {
    // Handle dropdown open event without requiring $event parameter
    // This avoids the "Cannot read properties of undefined (reading 'stopPropagation')" error
    console.log('Dropdown opened');
    
    // Reset search term when opening the dropdown
    this.searchTerm = '';
    this.updateSearch('');
    
    // Focus on the search input after dropdown opens
    setTimeout(() => {
      const searchInput = document.querySelector('.ng-dropdown-panel .search-input') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    }, 100);
  }
  
  // Handle cell clicking to ensure the dropdown is interactive
  onCellClick(cell: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    console.log('Cell clicked');
    
    // Ensure we're in edit mode if needed
    if (cell.component && !cell.isEditing) {
      try {
        cell.component.editCell(cell.rowIndex, cell.column.dataField);
      } catch (error) {
        console.warn('Error setting cell to edit mode:', error);
      }
    }
    
    // After ensuring the cell is in edit mode, toggle the dropdown
    // Wait a moment to ensure edit mode has been applied
    setTimeout(() => {
      const ngSelectElement = event.target instanceof Element ? 
        event.target.closest('.contact-select-wrapper')?.querySelector('.ng-select-container') : null;
      
      if (ngSelectElement) {
        (ngSelectElement as HTMLElement).click();
      }
    }, 0);
  }
  
  /**
   * Gets the formatted name of the selected contact for display in the cell
   * @param cellData The data object for the current cell
   * @returns Formatted contact name or empty string
   */
  getSelectedContactName(cellData: any): string {
    if (!cellData) {
      console.log('cellData is null or undefined');
      return '';
    }
    
    // Check for our custom display object with supplierName property
    if (typeof cellData === 'object' && cellData.supplierName) {
      return cellData.supplierName;
    }
    
    // Check if cellData has a toString method (our custom display object)
    if (typeof cellData === 'object' && cellData.toString !== Object.prototype.toString) {
      try {
        const displayValue = cellData.toString();
        if (displayValue !== '[object Object]') {
          return displayValue;
        }
      } catch (e) {
        console.warn('Error calling toString on cellData', e);
      }
    }
    
    // If cellData is a string and not a contact ID, it might be the display name already
    if (typeof cellData === 'string') {
      // Check if this string might be a contact ID
      const contacts = this.contactsFacade.contacts();
      if (contacts) {
        const contact = contacts.find(c => c.id === cellData);
        if (contact) {
          return this.getContactFormattedName(contact);
        }
      }
      return cellData; // Return as-is if not found as ID
    }
    
    // If cellData is an object that looks like a contact (has id, firstName, etc.)
    if (cellData && typeof cellData === 'object' && cellData.id) {
      // Check if it has enough properties to be treated as a contact
      if (cellData.firstName !== undefined || cellData.lastName !== undefined || 
          cellData.email !== undefined || cellData.company !== undefined) {
        return this.getContactFormattedName(cellData as Contact);
      }
      
      // Otherwise, try to find the contact by ID
      const contactId = cellData.id;
      const contacts = this.contactsFacade.contacts();
      if (contacts) {
        const contact = contacts.find(c => c.id === contactId);
        if (contact) {
          return this.getContactFormattedName(contact);
        }
      }
    }
    
    // If cellData is an object with supplier property (which should be the contact ID)
    if (cellData.supplier) {
      const contactId = cellData.supplier;
      const contacts = this.contactsFacade.contacts();
      if (contacts) {
        const contact = contacts.find(c => c.id === contactId);
        if (contact) {
          return this.getContactFormattedName(contact);
        }
      }
      return cellData.supplierDisplay || ''; // Fall back to display property if available
    }
    
    return '';
  }
}
