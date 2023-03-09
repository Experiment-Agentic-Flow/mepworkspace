import { Component } from "@angular/core";

@Component({
    selector:'mep-response-actions-cell-template',
    template:`
    <div
      *dxTemplate="let cell of 'responseActionsCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="icon-wrapper">
        <a id="alt{{ cell.rowIndex }}"><img src="/assets/images/alternate-management.svg"/>
        </a>
      </div>
    </div>
    `
})
export class ResponseActionsCellTemplateComponent{
    constructor(){}
}