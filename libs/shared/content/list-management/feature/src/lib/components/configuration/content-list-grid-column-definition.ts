import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';


@Injectable({
    providedIn: 'root',
})
export class ContentListGridColumnDefinition {
    name = createColumnOptions({
        dataField: 'name',
        caption: 'Name',
        cssClass: 'read-only-cell',
        minWidth: 100,
        width: '25%',
        allowSearch: true,
    });
}
