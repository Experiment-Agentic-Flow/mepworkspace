import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DistributorsGridComponent } from '../distributors-grid.component';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';

@Component({
  selector: 'mep-actions-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <button
        id="editButton"
        type="button"
        class="theme-input-icon ticons ticons-edit action-icon"
        (click)="onClick(cell.data)"
      ></button>
    </div>
  `,
  styles: [
    `
      .theme-input-icon {
        margin-top: 10px;
        position: relative;
        font-size: 20px;
        color: #252a2e;

        &:hover {
          color: #252a2e;
          background-color: #dcedf9;
        }

        &:focus {
          background-color: #dcedf9;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributorActionsCellTemplateComponent {
  constructor(
    private distributorGrid: DistributorsGridComponent,
    private distributorFacade: DistributorManagementFacade
  ) {}

  onClick(selectedRelationship: any) {
    this.distributorFacade.selectedRelationship(selectedRelationship);
    this.distributorGrid.displayEditDialog = true;
  }
}
