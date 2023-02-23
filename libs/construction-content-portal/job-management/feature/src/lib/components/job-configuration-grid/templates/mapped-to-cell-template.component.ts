import { Component } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MappedToModel } from '@hcworkspace/construction-content-portal/job-management/model';
import mappedToMock from './../../../assets/json/mappedToHeaders.json'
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
            bindLabel="name"
            bindValue="name"
            [clearable]="false"
            [searchable]="true"
            [appendTo]="'body'"
            [isOpen]="closeDropdown"
            [(ngModel)]="cell.data.mappedTo"
            placeholder="{{t('select')}}"
            (mousewheel)="mousewheel($event)"
            >
            <ng-template ng-footer-tmp>
              <button id="btnCreateNewProjectOption" class="t-button ghost-button" (click)="onAddNewPropertyDialogOpen(cell.rowIndex)">
                <i class="ticons ticons-add small-icon"></i>
                <span>{{t('addNewHeaderMap')}}</span>
              </button>
            </ng-template>
          </ng-select>
      </div>
    </div>
  `,
})
export class MappedToCellTemplateComponent {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public mappedTo: MappedToModel[];
  public closeDropdown = null;

  constructor(private jobManagamentFacade: JobManagementFacade) {
    this.mappedTo = mappedToMock;
  }

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewPropertyDialogOpen(idx: number) {
    let newPropertyDialog = {
      selectedIndex: idx,
      flag: true
    }
    this.jobManagamentFacade.handleAddNewPropertyDialog(newPropertyDialog);
    // Manually closing ng-select dropdown on button click inside dropdown
    this.closeDropdown = false;
    setTimeout(() => {
    // Resetting the 'isOpen' dropdown value 
      this.closeDropdown = null;
    }, 500);
  }
}
