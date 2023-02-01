import { Component } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { AssignPopupRequest, ContractorList } from '@hcworkspace/sxui/manage-contractors/model';
@Component({
  selector: 'mep-contractor-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="action-icons-wrapper"
    >
    <div *transloco="let t; read: 'manageContractors.contractorsListGrid'">
      <div class="icon-wrapper">
        <a><img src="/assets/images/edit.svg" /></a>
      </div>
      <div class="icon-wrapper">
        <a id="assign{{ cell.rowIndex }}" (click)="onAssignClick(cell.data)"><img src="/assets/images/assign.svg" /></a>
        <dx-tooltip target="#assign{{ cell.rowIndex }}" showEvent="dxhoverstart" hideEvent="dxhoverend" position="top">
          <div *dxTemplate="let data of 'content'">
            <p>{{ t('pointofContact') }}</p>
          </div>
        </dx-tooltip>
      </div>
      <div class="icon-wrapper">
        <a><img src="/assets/images/file-upload.svg" /></a>
      </div>
      </div>
    </div>
  `,
})
export class ContractorActionsCellTemplateComponent {
  constructor(private manageContractorsFacade: ManageContractorsFacade) {}

  onAssignClick(data: ContractorList) {
    const assignPopupRequest: AssignPopupRequest = {
      flag: true,
      data
    };
    this.manageContractorsFacade.openAssignPopUp(assignPopupRequest);
  }
}
