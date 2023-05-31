import { Component, OnInit } from '@angular/core';
import mockData from './../../../assets/json/mockdata.json';
import { CorrespondenceContacts } from '@hcworkspace/sxui/settings/model';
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
          [showDropDownButton]="false"
          width="250px"
          [multiline]="true"
          displayExpr="email"
          [hideSelectedItems]="false"
          [value]="seletedEmails"
          [dataSource]="contactsList"
          [searchEnabled]="true"
          #usersList
          valueExpr="id"
          itemTemplate="contacts"
          placeholder="{{ t('enterEmails') }}"
          [disabled]="!cell.data.typeValue"
        >
          <div *dxTemplate="let contact of 'contacts'">
              <div class="contact-name">
                <span id="selectedContactEmails">{{ contact.email }}</span>
            </div>
          </div>
        </dx-tag-box>
      </div>
    </div>
  `,
})
export class CorrespondenceContactsTemplateComponent implements OnInit {
  contactsList: CorrespondenceContacts[] = mockData.contactsList;
  seletedEmails:CorrespondenceContacts[]
  ngOnInit(): void {
  }
}
