import { Component } from '@angular/core';
import { AbstractControl, Validators } from '@angular/forms';
@Component({
  selector: 'mep-correspondence-contacts-template',
  template: `
    <div
      *dxTemplate="let cell of 'correspondenceContactsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'settings.settings'">
        <dx-tag-box
          [elementAttr]="{ id: 'contactEmailValueTagbox'}"
          [items]="cell.data.contactList"
          [acceptCustomValue]="true"
          [openOnFieldClick]="false"
          customItemCreateEvent="Enter"
          [value]="cell.column.selectedContacts"
          placeholder="{{ t('enterEmails') }}"
          [disabled]="!cell.data.typeValue"
          (onSelectionChanged)="onSelectionChanged($event, cell)"
          (onCustomItemCreating)="onCustomEmailCreating($event, cell)"
        >
        </dx-tag-box>
      </div>
    </div>
  `,
})
export class CorrespondenceContactsTemplateComponent {

  onSelectionChanged(event: any, cell) {
    if (event.removedItems.length) {
      cell.data.contactList = cell.data.contactList.filter((item) => item != event.removedItems[0]);
      cell.data.selectedContacts = cell.data.selectedContacts.filter((item) => item != event.removedItems[0]);
    }
  }

  onCustomEmailCreating(item, cell) {
    const newContact = item.text;
    const isValidEmail = this.validateEmails(item.text);
    const isUniqueEmail = cell.data.contactList.some((contact) => contact === newContact);
    if (!isUniqueEmail && isValidEmail) {
      cell.data.contactList.unshift(newContact);
      cell.data.selectedContacts.unshift(newContact);
      item.customItem = newContact;
    } else {
      item.text = null;
      item.customItem = null;
    }
  }

  validateEmails(emails: string) {
    return (emails.split(',')
      .map(email => Validators.email(<AbstractControl>{ value: email }))
      .find(_ => _ !== null) === undefined);
  }
}
