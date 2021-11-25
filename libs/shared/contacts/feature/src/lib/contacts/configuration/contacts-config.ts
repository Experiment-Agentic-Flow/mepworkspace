import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ContactsColumnDefinition } from './contacts-column-definition';

@Injectable({
    providedIn: 'root',
  })
export class ContactsConfig {
    options: MEPGridOptions;

    constructor(private columnDefinitions: ContactsColumnDefinition) {
        this.options = createGridOptions({
          columns: this.getGridColumns(),
          toolbarOptions: createToolbarOptions(),
        });
      }

      private getGridColumns() {
        return [
          this.columnDefinitions.name,
          this.columnDefinitions.email,
          this.columnDefinitions.company,
        ];
      }
}
