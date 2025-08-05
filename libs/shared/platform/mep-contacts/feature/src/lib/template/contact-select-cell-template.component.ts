import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { map } from 'rxjs';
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
  
  ngOnInit(): void {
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
  
  // Determines currently selected contact
  compareContactIds = (contact1: any, contact2: any): boolean => {
    if (!contact1 || !contact2) return false;

    const id1 = contact1.contactId ? contact1.contactId : 
               (contact1.supplierName ? contact1.supplierName : contact1);
               
    const id2 = contact2.contactId ? contact2.contactId : 
                (contact2.supplierName ? contact2.supplierName : contact2);
                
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
