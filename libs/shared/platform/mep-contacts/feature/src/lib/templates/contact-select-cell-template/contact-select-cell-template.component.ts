import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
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

export class ContactSelectCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  activeDropdownCellId: string = null;
  filteredContacts: Contact[] = [];
  searchTerm: string = '';
  
  constructor(private contactsFacade: ContactsFacade) {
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
  
  onContactChange(contact: Contact, cell: any): void {
    this.activeDropdownCellId = null;
    
    if (contact && cell.component) {
      const formattedName = this.getContactFormattedName(contact);

      const displayObj = {
        contactId: contact.id,
        supplierName: formattedName,
        toString: () => formattedName,
        value: contact.id
      };
      
      cell.component.cellValue(cell.rowIndex, cell.column.dataField, displayObj);
      
      if (cell.data) {
        cell.data.supplier = displayObj;
      }
    }
  }

  onCreateNewContact(): void {
    // TODO: Implement contact creation functionality (HON-33073)
  }

  onClose(): void {
    this.activeDropdownCellId = null;
  }

  onOpen(cell: any): void {
    this.activeDropdownCellId = this.getCellUniqueId(cell);
    this.searchTerm = '';
    this.updateSearch('');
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
}
