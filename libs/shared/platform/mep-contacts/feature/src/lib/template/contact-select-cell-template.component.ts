import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { map, Observable } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import dxDataGrid from 'devextreme/ui/data_grid';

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


  // Track which specific dropdown is open by cell ID
  activeDropdownCellId: string | null = null;
  isRowInvalid: boolean = false;
  invalidRowId: string | null = null;
  lastActiveCellId: string | null = null;

  constructor() {
    super();
  }
  
  // @Output() createContact = new EventEmitter<any>();
  // @Output() contactSelected = new EventEmitter<{contact: Contact, cell: any}>();
  
  private contactsFacade = inject(ContactsFacade);
  // Keep a reference to the contacts signal for synchronous access
  contactOptions = this.contactsFacade.contacts();
  
  // Create an observable with sorted contacts that auto-unsubscribes
  contacts$: Observable<Contact[]> = this.contactsFacade.contacts$.pipe(
    map(contacts => {
      if (!contacts) return [];
      // Create a sorted copy of the contacts array
      return [...contacts].sort((a, b) => this.compareContacts(a, b));
    }),
    takeUntilDestroyed() // This is correct usage - in a field initializer
  );
  
  // For custom search in the header
  searchTerm = '';
  filteredContacts: Contact[] = [];
  
  // Store reference to the current active cell
  currentActiveCell: any = null;
  
  ngOnInit(): void {
    // Load contacts and sort them by our custom compare function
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
    console.log('onContactChange called with contact:', contact);
    console.log('cell data before update:', cell.data);

    // if (event) {
    //   event.stopPropagation();
    //   event.preventDefault();
    // }
    
    if (contact) {
      // this.contactSelected.emit({ contact, cell });
      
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
    const gridInstance: dxDataGrid = cell.component;
    const test = gridInstance.hasEditData()
    console.log('-------------------------Grid has edit data:', test);
    // Handle dropdown open event
    console.log('Dropdown opened with cell:', cell);

    // const row = cell?.row;
    // if (row) {
    //   for (const cell of row.cells) {
    //     if (cell.validationStatus !== 'valid') {
    //       console.warn('Row has invalid cells, cannot open dropdown:', row);
    //       // Prevent dropdown from opening
    //       this.activeDropdownCellId = null;
    //       this.isRowInvalid = true;
    //       return;
    //     }
    //   }
    // }
    console.log('Dropdown opened with cell:', cell);

    console.log('CHECK', gridInstance.isRowSelected(cell.rowIndex));
    
    // Check if any row in the grid is currently in an invalid state
    // const hasInvalidRows = this.hasInvalidRows(gridInstance);
    
    // // If there are invalid rows and it's not the current row, prevent dropdown from opening
    // if (hasInvalidRows && !this.isCurrentRowInvalid(gridInstance, cell.rowIndex)) {
    //   console.warn('Cannot open dropdown - another row has validation errors');
      
    //   // Prevent dropdown from opening by setting activeDropdownCellId to null
    //   this.activeDropdownCellId = null;
      
    //   // Close the dropdown that was just opened
    //   setTimeout(() => {
    //     const ngSelectElement = document.querySelector('.ng-select.ng-select-opened');
    //     if (ngSelectElement) {
    //       (ngSelectElement as HTMLElement).click();
    //     }
    //   }, 0);
      
    //   return;
    // }
    
    // Set the current active cell when the dropdown is opened
    if (cell) {
      // Store the cell ID to identify which dropdown is open
      this.activeDropdownCellId = this.getCellUniqueId(cell);
      // this.lastActiveCellId = this.activeDropdownCellId;

      if (cell.row.cells.some((c: any) => c.validationStatus !== 'valid')) {
        console.log('Cell is already in edit mode:', cell.row.cells.find((c: any) => c.validationStatus !== 'valid'));
      }

      this.currentActiveCell = cell;
      console.log('Current active cell set in onOpen:', this.currentActiveCell);
    } else {
      console.warn('No cell provided to onOpen');
    }
    
    // Reset search term when opening the dropdown
    this.searchTerm = '';
    this.updateSearch('');

          ///////
    const row = cell?.row;
    if (row) {
      for (const cell of row.cells) {
        if (cell.validationStatus !== 'valid') {
          console.warn('onOPEN Row has invalid cells, cannot open dropdown:', row);
          // Prevent dropdown from opening
          // this.activeDropdownCellId = null;
          this.lastActiveCellId = this.activeDropdownCellId;
          this.invalidRowId = this.activeDropdownCellId;
          this.isRowInvalid = true;
          return;
        }
      }
    }
    ///////
    
    // Focus on the search input after dropdown opens
    setTimeout(() => {
      const searchInput = document.querySelector('.ng-dropdown-panel .search-input') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    }, 100);
  }

  onClear(cell: any): void {
    // Clear the selected contact for the cell
    if (cell) {
      cell.data = null;
      cell.component.refresh();
      // /(click)="clear(item)" 
    }
  }

  //(click)="onClick(cell); $event.stopPropagation()"
  onClick(cell: any): void {
    // this.onOpen(cell);
    // cell.refresh();
    console.log('Dropdown clicked with onClick:');
    if (cell) {
      // Store the cell ID to identify which dropdown is open
      // this.activeDropdownCellId = this.getCellUniqueId(cell);

      ///////
      const row = cell?.row;
      if (row) {
        for (const cell of row.cells) {
          if (cell.validationStatus !== 'valid') {
            console.warn('onCLICK Row has invalid cells, cannot open dropdown:', row);
            // Prevent dropdown from opening
            // this.activeDropdownCellId = null;
            // this.invalidRowId = this.activeDropdownCellId;
            this.isRowInvalid = true;
            this.contactSelect.open();
            return;
          }
        }
      }
    }
  }

  onClose(cell: any): void {
    // Reset the active dropdown cell ID
    this.activeDropdownCellId = null;
  }
  
  // Helper method to get a unique ID for a cell
  getCellUniqueId(cell: any): string {
    if (!cell) return '';
    // Create a unique ID using row and column indexes
    // return `${cell.rowIndex}-${cell.columnIndex}`;
    return `${cell.key}`;
  }

  onAddSearchTermAsContact(name: string, unusedCell: any, event?: Event): void {
    this.activeDropdownCellId = null;
    console.log('onAddSearchTermAsContact called with search term:', name);
    
    if (event) {
      event.stopPropagation();
    }
    
    // First try using the stored currentActiveCell
    if (this.currentActiveCell) {
      console.log('Using stored active cell:', this.currentActiveCell);
      this.applySearchTermToCell(name, this.currentActiveCell);
      return;
    }
    
    // If currentActiveCell is not set, try to find an active cell in edit mode
    console.log('No active cell stored, trying to find one...');
    
    // Find all cells for the supplier column
    const allCells = document.querySelectorAll('[data-test-field="supplier"]');
    console.log('Found', allCells.length, 'supplier cells');
    
    let activeCell: any = null;
    
    allCells.forEach((cellElement) => {
      // Get the cell data
      const cellData = (cellElement as any).dxTemplateData;
      if (cellData) {
        console.log('Checking cell:', cellData);
        if (cellData.isEditing) {
          activeCell = cellData;
          console.log('Found editing cell:', cellData);
          return;
        }
      }
    });
    
    if (!activeCell) {
      console.error('No active cell found for adding search term');
      
      // As a last resort, use the first supplier cell
      if (allCells.length > 0) {
        const firstCell = (allCells[0] as any).dxTemplateData;
        if (firstCell) {
          console.log('Using first available cell as fallback:', firstCell);
          // Try to put it in edit mode
          try {
            firstCell.component.editCell(firstCell.rowIndex, firstCell.column.dataField);
            activeCell = firstCell;
          } catch (error) {
            console.error('Failed to put cell in edit mode:', error);
          }
        }
      }
      
      if (!activeCell) {
        console.error('No suitable cell found at all, cannot continue');
        return;
      }
    }
    
    // Apply the search term to the found cell
    this.applySearchTermToCell(name, activeCell);
    
    // Store this cell for future use
    this.currentActiveCell = activeCell;
  }
  
  // Helper method to apply search term to a cell
  private applySearchTermToCell(name: string, cell: any): void {
    // Create a display object with all necessary properties for proper display
    const displayObj = {
      // Store the ID as a standard property (null for manually added values)
      contactId: null,
      // Store the display name for easy access (IMPORTANT: this is used for display)
      supplierName: name,
      // Add toString method that DevExtreme might use for rendering
      toString: () => name,
      // Add display property that some templates might look for
      display: name,
      // Add text property that grid might use for display
      text: name,
      // Add value property to match with the column's customizeText
      value: name
    };
    
    // Update the cell value with our display object
    try {
      console.log('Updating cell value with:', displayObj);
      
      // First ensure the cell is in edit mode
      if (!cell.isEditing && cell.component && cell.component.editCell) {
        try {
          cell.component.editCell(cell.rowIndex, cell.column.dataField);
          // Add a short delay to ensure edit mode is applied
          setTimeout(() => this.updateCellDisplay(cell, displayObj, name), 50);
          return;
        } catch (error) {
          console.warn('Error setting cell to edit mode:', error);
          // Continue with update even if edit mode failed
        }
      }
      
      this.updateCellDisplay(cell, displayObj, name);
    } catch (error) {
      console.error('Error updating cell value:', error);
    }
  }
  
  // Handle the actual cell value update and display refresh
  private updateCellDisplay(cell: any, displayObj: any, name: string): void {
    try {
      // Update the cell value using the grid API
      cell.component.cellValue(cell.rowIndex, cell.column.dataField, displayObj);
      
      // Also update the data object directly
      if (cell.data) {
        cell.data.supplier = displayObj;
      }
      
      // Force the cell to exit edit mode and redraw
      if (cell.component) {
        // First, try to end editing on this specific cell
        try {
          cell.component.closeEditCell();
        } catch (e) {
          console.warn('Error closing edit cell:', e);
        }
        
        // Force a refresh of the specific cell
        try {
          cell.component.repaintRows([cell.rowIndex]);
        } catch (e) {
          console.warn('Error repainting row:', e);
        }
      }
      
      // Close the dropdown
      const ngSelectElement = document.querySelector('.ng-select.ng-select-opened');
      if (ngSelectElement) {
        (ngSelectElement as HTMLElement).click();
      }
      
      console.log('Successfully updated cell value to:', name);
      
      // After updating and closing the dropdown, let's ensure the display is updated
      // by forcing a manual update of the DOM element if needed
      setTimeout(() => {
        // Try to find the actual cell element in the DOM
        const cellElement = document.querySelector(`[data-test-row="${cell.rowIndex}"][data-test-field="${cell.column.dataField}"]`);
        if (cellElement) {
          // Force a repaint on the cell element
          (cellElement as HTMLElement).style.display = 'none';
          setTimeout(() => {
            (cellElement as HTMLElement).style.display = '';
          }, 0);
        }
      }, 100);
    } catch (error) {
      console.error('Error in updateCellDisplay:', error);
    }
  }
  
  // Handle cell clicking to ensure the dropdown is interactive
  onCellClick(cell: any, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    console.log('Cell clicked', cell);
    
    const gridInstance: dxDataGrid = cell.component;
    
    // Check if any row is in an invalid state before proceeding
    if (this.hasInvalidRows(gridInstance) && !this.isCurrentRowInvalid(gridInstance, cell.rowIndex)) {
      console.warn('Cannot open dropdown - another row has validation errors');
      return;
    }
    
    // Store reference to the current active cell
    this.currentActiveCell = cell;
    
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
   * Checks if any rows in the grid have validation errors
   * @param gridInstance The DevExtreme DataGrid instance
   * @returns True if any row has validation errors, false otherwise
   */
  private hasInvalidRows(gridInstance: dxDataGrid): boolean {
    if (!gridInstance) return false;
    
    try {
      // Check if the grid is in edit mode - this is more reliable
      const isEditing = gridInstance.hasEditData();
      
      if (isEditing) {
        // Get the current editing row key
        const editRowKey = gridInstance.option('editing.editRowKey');
        return editRowKey !== undefined;
      }
      
      return false;
    } catch (error) {
      console.warn('Error checking for invalid rows:', error);
      return false; // Default to false if we can't determine
    }
  }
  
  /**
   * Checks if the specified row has validation errors
   * @param gridInstance The DevExtreme DataGrid instance
   * @param rowIndex The index of the row to check
   * @returns True if the specified row has validation errors, false otherwise
   */
  private isCurrentRowInvalid(gridInstance: dxDataGrid, rowIndex: number): boolean {
    if (!gridInstance) return false;
    
    try {
      // Get the editing options
      const editingOptions = gridInstance.option('editing');
      if (!editingOptions) return false;
      
      // Check if this specific row is being edited
      const editRowKey = gridInstance.option('editing.editRowKey');
      
      if (editRowKey !== undefined) {
        // Get the key for the current row
        const visibleRows = gridInstance.getVisibleRows();
        if (visibleRows && visibleRows[rowIndex]) {
          const rowData = visibleRows[rowIndex].data;
          const currentRowKey = gridInstance.keyOf(rowData);
          
          // Compare the keys
          return JSON.stringify(editRowKey) === JSON.stringify(currentRowKey);
        }
      }
      
      // Alternative check - see if any cell in this row is being edited
      const editColumnIndex = gridInstance.option('editing.editColumnIndex');
      const visibleRows = gridInstance.getVisibleRows();
      const isRowEdited = editColumnIndex !== undefined && 
                          visibleRows && 
                          visibleRows[rowIndex] && 
                          visibleRows[rowIndex].isEditing;
                          
      return !!isRowEdited;
    } catch (error) {
      console.warn('Error checking if current row is invalid:', error);
      return false;
    }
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
