import { Component, EventEmitter, Input, Output } from '@angular/core';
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
      <div class="mapped-to" *transloco="let t; read: translationBaseSelector">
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
            (change)="updateMappedToColumn()"
            >
            <ng-template ng-footer-tmp *ngIf="isAddNewButtonVisible">
              <button id="btnCreateNewProjectOption" class="theme-button-ghost" (click)="onAddNewPropertyDialogOpen(cell)">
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

  @Output() emitMappedToValue: EventEmitter<any> = new EventEmitter();
  @Input() isAddNewButtonVisible: boolean = true;
  readonly translationBaseSelector = 'jobManagement';
  public mappedTo: MappedToModel[];
  public closeDropdown = null;

  constructor(private jobManagamentFacade: JobManagementFacade) {
    this.mappedTo = mappedToMock;
  }

  public onAddNewPropertyDialogOpen(cell) {
    let newPropertyDialog = {
      flag: true,
      jobConfigData: cell.data,
    }
    this.jobManagamentFacade.handleAddNewPropertyDialog(newPropertyDialog);
    // Manually closing ng-select dropdown on button click inside dropdown
    this.closeDropdown = false;
    setTimeout(() => {
      // Resetting the 'isOpen' dropdown value
      this.closeDropdown = null;
    }, 500);
  }

  public updateMappedToColumn() {
    this.emitMappedToValue.emit();
  }
}
