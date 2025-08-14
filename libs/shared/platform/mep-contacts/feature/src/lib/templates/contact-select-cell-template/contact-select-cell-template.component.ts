import { ChangeDetectionStrategy, Component, Input, QueryList, ViewChildren, AfterViewInit, DestroyRef, ViewChild, ElementRef, effect } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { map } from 'rxjs';
import { ContactsFacade, ContactSelectionService } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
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

export class ContactSelectCellTemplateComponent extends BaseCellTemplateComponent implements AfterViewInit {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  @ViewChildren(NgSelectComponent) ngSelectComponents: QueryList<NgSelectComponent>;
  @ViewChild('searchInput') searchInput: ElementRef<HTMLInputElement>;

  private cellDropdowns = new Map<string, NgSelectComponent>();

  get contactSelect(): NgSelectComponent {
    return this.getDropdownForActiveCell();
  }

  activeDropdownCellId: string = null;
  filteredContacts: Contact[] = [];
  searchTerm: string = '';
  isContactPanelOpen = false;
  reopenDropdownCellId: string = null;
  useCell: any;

  constructor(
    private contactsFacade: ContactsFacade, 
    private contactSelectionService: ContactSelectionService,
    private destroyRef: DestroyRef
  ) {
    super();
    this.contactsFacade.loadContacts();

    this.contactsFacade.contacts$.pipe(
      takeUntilDestroyed(),
      map(contacts => {
        if (!contacts) return [];
        return [...contacts].sort((a, b) => this.compareContacts(a, b));
      })
    ).subscribe(contacts => {
      this.filteredContacts = contacts;
    });

    this.contactsFacade.isPanelOpen$.pipe(
      takeUntilDestroyed()
    ).subscribe(isOpen => {
      this.isContactPanelOpen = isOpen;
    });
    
    // Listen for contact saved events from the selection service
    this.contactSelectionService.contactSaved$.pipe(
      takeUntilDestroyed()
    ).subscribe(contact => {
      // Get the current cell info
      // const cellInfo = this.contactSelectionService.getCurrentCellInfo();
      // if (cellInfo) {
        // console.log('Contact saved, applying to cell:', cellInfo);
        // this.onContactChange(contact, cellInfo);
        this.onContactChange(contact, this.useCell);
      // }
    });
    
    // Listen for panel closed events from the selection service
    this.contactSelectionService.panelClosed$.pipe(
      takeUntilDestroyed()
    ).subscribe(() => {
      // const cellInfo = this.contactSelectionService.getCurrentCellInfo();
      // if (cellInfo) {
        // console.log('Panel closed, reopening dropdown for cell:', cellInfo);
        // Set the active dropdown cell ID to reopen the right dropdown
        // this.activeDropdownCellId = this.getCellUniqueId(cellInfo);
        
        // Use setTimeout to ensure panel is fully closed
        setTimeout(() => {
          // Trigger dropdown open
          // this.onOpen(cellInfo);
          // this.onOpen(this.useCell);
          this.onCellFocusIn(this.useCell)
        }, 100);
      // }
    });
  }

  ngAfterViewInit(): void {
    this.updateDropdownMap();
    
    this.ngSelectComponents.changes.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      this.updateDropdownMap();
    });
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

    this.focusNextCell(cell);
  }
  
  onContactChange(contact: Contact, cell: any): void {
    this.activeDropdownCellId = null;
    
    if (cell.component) {
      let displayObj = null;

      if (contact) {
        const formattedName = this.getContactFormattedName(contact);

        displayObj = {
          contactId: contact.id,
          supplierName: formattedName,
          toString: () => formattedName,
          value: contact.id
        };
      }
      cell.component.cellValue(cell.rowIndex, cell.column.dataField, displayObj);
      
      if (cell.data) {
        cell.data.supplier = displayObj;
      }

      this.focusNextCell(cell);
    }
  }

  onCreateNewContact(): void {
    // TODO: Implement contact creation functionality (HON-33073)
    this.contactsFacade.openPanel();
      const dropdown = this.getDropdownForActiveCell();
      if (dropdown && dropdown.isOpen) {
        dropdown.close();
      }
  }

  onClose(cell: any): void {
    // this.activeDropdownCellId = null;

    const wasOpen = this.activeDropdownCellId !== null;
    // this.activeDropdownCellId = null;
    this.useCell = cell;
    
    // If the dropdown was previously open and the panel is also open,
    // prevent the dropdown from responding to panel state changes
    if (wasOpen && this.contactsFacade.isPanelOpen()) {
      this.reopenDropdownCellId = this.activeDropdownCellId;
      // this.useCell = cell;
      // setTimeout(() => {
        // Re-focus the dropdown if needed
        // const dropdown = this.getDropdownForActiveCell();
        // if (dropdown) {
        //   dropdown.open();
        // }
      // }, 0);
    } else {
      // this.activeDropdownCellId = null;
      this.searchTerm = '';
      this.updateSearch('');
    }
    this.activeDropdownCellId = null;
  }

  onOpen(cell: any): void {
    console.log('Dropdown opened for cell:', cell);
    if (this.reopenDropdownCellId !== null) {
      this.activeDropdownCellId = this.reopenDropdownCellId;
      this.reopenDropdownCellId = null;
    } else {
      this.activeDropdownCellId = this.getCellUniqueId(cell);
    }
    // this.searchTerm = '';
    // this.updateSearch('');
    this.updateDropdownMap();
    
    // Focus on search input
    setTimeout(() => {
      if (this.searchInput) {
        this.searchInput.nativeElement.focus();
      }
    }, 50);
  }

  onCellFocusIn(cell: any, event?: FocusEvent): void {  
    // Do not reopen when already focused
    const targetElement = event?.target as HTMLElement;
    if (targetElement?.closest('.ng-select')) {
      return;
    }
    
    // this.activeDropdownCellId = this.getCellUniqueId(cell);
    if (this.reopenDropdownCellId !== null) {
      this.activeDropdownCellId = this.reopenDropdownCellId;
      this.reopenDropdownCellId = null;
    } else {
      this.activeDropdownCellId = this.getCellUniqueId(cell);
    }
    
    this.updateDropdownMap();
    
    // Use a short delay to let any other focus handling complete
    setTimeout(() => {
      const dropdown = this.getDropdownForActiveCell();
      
      if (dropdown && !dropdown.isOpen) {
        dropdown.open();
      }
    }, 50);
  }
  
  onSearchInputKeyDown(event: KeyboardEvent, cell: any): void {
    if (event.key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      
      const dropdown = this.getDropdownForActiveCell();
      if (dropdown && dropdown.isOpen) {
        dropdown.close();
      }
      
      this.focusNextCell(cell);
    }
  }

  compareContacts(a: Contact, b: Contact): number {
    const nameA = this.getContactFormattedName(a).toLowerCase();
    const nameB = this.getContactFormattedName(b).toLowerCase();
    return nameA.localeCompare(nameB);
  }
  
  compareContactIds = (contact1: any, contact2: any): boolean => {
    if (!contact1 || !contact2) return false;

    const id1 = contact1.contactId ? contact1.contactId : contact1.supplierName;
    const id2 = contact2.contactId ? contact2.contactId : contact2.supplierName;

    return id1 === id2;
  }

  focusNextCell (cell: any) {
    const nextColumnIndex = cell.columnIndex + 1;
    let nextRowIndex = cell.rowIndex;
    let nextColIndex = nextColumnIndex;
    
    // Try to navigate to next cell in the same row
    if (nextColumnIndex < cell.component.columnCount()) {
      nextRowIndex = cell.rowIndex;
      nextColIndex = nextColumnIndex;
    } 
    // If at the end of the row, move to the first cell of the next row
    else if (cell.rowIndex + 1 < cell.component.getVisibleRows().length) {
      nextRowIndex = cell.rowIndex + 1;
      nextColIndex = 0;
    } else {
      return;
    }
    
    // Focus the next cell and begin editing
    const nextCellElement = cell.component.getCellElement(nextRowIndex, nextColIndex);
    if (nextCellElement) {
      cell.component.focus(nextCellElement);
      
      const nextColumn = cell.component.columnOption(nextColIndex);
      if (nextColumn && nextColumn.allowEditing !== false) {
        cell.component.editCell(nextRowIndex, nextColIndex);
      }
    }
  }

  getCellUniqueId(cell: any): string {
    return `${cell.key}`;
  }

  getContactFormattedName(contact: Contact | any) {
    if (!contact) return '';
    
    if (contact.supplierName) {
      return contact.supplierName;
    }
    
    const fullName = [contact.firstName, contact.lastName].join(' ').trim();
    const formattedName = fullName ? `${contact.company} (${fullName})` : contact.company;
    return formattedName?.trim() || '';
  }

  updateSearch(term: string): void {
    this.searchTerm = term;
    
    const contacts = this.contactsFacade.contacts();
    if (!contacts) return;
    
    const sortedContacts = (contactsToSort: Contact[]) => 
      [...contactsToSort].sort((a, b) => this.compareContacts(a, b));
    
    if (!term) {
      this.filteredContacts = sortedContacts(contacts);
    } else {
      const searchTermLower = term.toLowerCase();
      this.filteredContacts = sortedContacts(contacts.filter(contact => {
        const companyMatch = contact.company ? contact.company.toLowerCase().includes(searchTermLower) : false;
        const firstNameMatch = contact.firstName ? contact.firstName.toLowerCase().includes(searchTermLower) : false;
        const lastNameMatch = contact.lastName ? contact.lastName.toLowerCase().includes(searchTermLower) : false;

        return companyMatch || firstNameMatch || lastNameMatch;
      }));
    }
  }

  // Get the dropdown component for the active cell
  private getDropdownForActiveCell(): NgSelectComponent {
    if (!this.activeDropdownCellId || !this.cellDropdowns.has(this.activeDropdownCellId)) {
      return this.ngSelectComponents?.first;
    }
    
    return this.cellDropdowns.get(this.activeDropdownCellId);
  }

  // Update mapping of cell IDs to dropdown components
  private updateDropdownMap(): void {
    this.cellDropdowns.clear();
    
    if (this.ngSelectComponents) {
      this.ngSelectComponents.forEach((select, index) => {
        const element = select.element;
        const cellElement = element.closest('[data-cell-id]');
        if (cellElement) {
          const cellId = cellElement.getAttribute('data-cell-id');
          if (cellId) {
            this.cellDropdowns.set(cellId, select);
          }
        }
      });
    }
  }
}
