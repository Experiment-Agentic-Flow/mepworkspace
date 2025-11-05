import { 
  ChangeDetectionStrategy, 
  Component, 
  Input, 
  QueryList, 
  ViewChildren, 
  AfterViewInit, 
  DestroyRef, 
  ViewChild, 
  ElementRef, 
  effect 
} from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { map } from 'rxjs';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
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
  contactSaved: boolean = false;
  filteredContacts: Contact[] = [];
  reopenDropdownCell = null;
  searchTerm: string = '';

  constructor(
    private contactsFacade: ContactsFacade, 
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

    effect(() => {
      const contact = this.contactsFacade.contactSaved();

      if (contact) {
        this.contactSaved = true;
        this.onContactChange(contact, this.reopenDropdownCell);
        this.contactsFacade.closePanel();
      }
    });

    effect(() => {
      const isOpen = this.contactsFacade.isPanelOpen();

      if (this.reopenDropdownCell && !this.contactSaved && !isOpen) {
        this.onCellFocusIn(this.reopenDropdownCell);
      } else {
        this.contactSaved = false;
      }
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
    this.contactsFacade.openPanel();
    const dropdown = this.getDropdownForActiveCell();
    if (dropdown && dropdown.isOpen) {
      dropdown.close();
    }
  }

  onClose(cell: any): void {
    this.reopenDropdownCell = cell;
    
    if (!this.contactsFacade.isPanelOpen()) {
      this.searchTerm = '';
      this.updateSearch('');
    }
    this.activeDropdownCellId = null;
  }

  onOpen(cell: any): void {
    this.activeDropdownCellId = this.getCellUniqueId(cell);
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
    
    this.activeDropdownCellId = this.getCellUniqueId(cell);
    this.updateDropdownMap();
    
    // Use a short delay to let any other focus handling complete
    setTimeout(() => {
      const dropdown = this.getDropdownForActiveCell();
      
      var isOpen = false;

      // Reliably check if dropdown is open across versions and code optimizations
      
      if(typeof((dropdown as any)?.isOpen) === 'function') {
        isOpen = (dropdown as any).isOpen();
      }
      else if(typeof(dropdown?.isOpen) === 'boolean') {
        isOpen = dropdown.isOpen;
      }

      if (dropdown && !isOpen) {
        dropdown.open();
      }
    }, 50);
  }
  
  onSearchInputKeyDown(event: KeyboardEvent, cell: any): void {
    if (event.key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      if (event.shiftKey) {
        this.focusPreviousCell(cell);
      } else {
        this.focusNextCell(cell);
      }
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
    const dropdown = this.getDropdownForActiveCell();
    if (dropdown && dropdown.isOpen) {
      dropdown.close();
    }
    this.searchTerm = '';
    this.updateSearch('');
    this.activeDropdownCellId = null;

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

  focusPreviousCell(cell: any) {
    const dropdown = this.getDropdownForActiveCell();
    if (dropdown && dropdown.isOpen) {
      dropdown.close();
    }
    this.searchTerm = '';
    this.updateSearch('');
    this.activeDropdownCellId = null;

    const prevColumnIndex = cell.columnIndex - 1;
    let prevRowIndex = cell.rowIndex;
    let prevColIndex = prevColumnIndex;

    // Try to navigate to previous cell in the same row
    if (prevColumnIndex >= 0) {
      prevRowIndex = cell.rowIndex;
      prevColIndex = prevColumnIndex;
    }
    // If at the start of the row, move to the last cell of the previous row
    else if (cell.rowIndex - 1 >= 0) {
      prevRowIndex = cell.rowIndex - 1;
      prevColIndex = cell.component.columnCount() - 1;
    } else {
      return;
    }

    // Focus the previous cell and begin editing
    const prevCellElement = cell.component.getCellElement(prevRowIndex, prevColIndex);
    if (prevCellElement) {
      cell.component.focus(prevCellElement);
      cell.component.editCell(prevRowIndex, prevColIndex);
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
