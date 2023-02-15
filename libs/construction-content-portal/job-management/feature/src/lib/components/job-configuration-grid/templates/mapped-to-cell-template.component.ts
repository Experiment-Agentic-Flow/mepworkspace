import { Component } from '@angular/core';
@Component({
  selector: 'mep-mapped-to-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'mappedToTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div id="modalContainer" class="mapped-to" *transloco="let t; read: translationBaseSelector">
          <ng-select
            class="mapped-to-dropdown"
            [items]="mappedTo"
            [multiple]="false"
            [clearable]="false"
            [searchable]="true"
            [appendTo]="'body'"
            [(ngModel)]="cell.data.mappedTo"
            placeholder="{{t('select')}}"
            (mousewheel)="mousewheel($event)"
            >
            <ng-template ng-footer-tmp>
              <button id="btnCreateNewProjectOption" class="t-button ghost-button">
                <i class="ticons ticons-add small-icon"></i>
                <span>{{t('addNewProperty')}}</span>
              </button>
            </ng-template>
          </ng-select>
      </div>
    </div>
  `,
})
export class MappedToCellTemplateComponent {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public mappedTo = ["Header 1", "Header 2", "Header 3", "Derived Header", "Derived Value", "Derived UOM"]

  constructor() {}

  public mousewheel(event: any) {
    event.stopPropagation();
  }
}
