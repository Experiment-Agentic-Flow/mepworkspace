import { Component } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import {
  AssignPopupRequest,
  UploadPopupRequest,
  EditPopupRequest,
  Contractor,
} from '@hcworkspace/sxui/manage-contractors/model';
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
          <a id="edit{{ cell.rowIndex }}" (click)="onEditClick(cell.data)" [attr.data-test-field]="'editRelationship'"
            ><img src="/assets/images/edit.svg"
          /></a>
          <dx-tooltip target="#edit{{ cell.rowIndex }}" showEvent="dxhoverstart" hideEvent="dxhoverend" position="top">
            <div *dxTemplate="let data of 'content'">
              <p>{{ t('editRelationship') }}</p>
            </div>
          </dx-tooltip>
        </div>
        <div class="icon-wrapper">
          <a
            id="assign{{ cell.rowIndex }}"
            (click)="onAssignClick(cell.data)"
            [attr.data-test-field]="'assignPointOfContact'"
            ><img src="/assets/images/assign.svg"
          /></a>
          <dx-tooltip
            target="#assign{{ cell.rowIndex }}"
            showEvent="dxhoverstart"
            hideEvent="dxhoverend"
            position="top"
          >
            <div *dxTemplate="let data of 'content'">
              <p>{{ t('pointofContact') }}</p>
            </div>
          </dx-tooltip>
        </div>
        <div class="icon-wrapper">
          <a
            id="upload{{ cell.rowIndex }}"
            (click)="onUploadClick(cell.data)"
            [attr.data-test-field]="'uploadPriceFile'"
            ><img src="/assets/images/file-upload.svg"
          /></a>
          <dx-tooltip
            target="#upload{{ cell.rowIndex }}"
            showEvent="dxhoverstart"
            hideEvent="dxhoverend"
            position="top"
          >
            <div *dxTemplate="let data of 'content'">
              <p>{{ t('uploadPriceFile') }}</p>
            </div>
          </dx-tooltip>
        </div>
      </div>
    </div>
  `,
  standalone: false,
})
export class ContractorActionsCellTemplateComponent {
  constructor(private manageContractorsFacade: ManageContractorsFacade) {}

  onAssignClick(data: Contractor) {
    const assignPopupRequest: AssignPopupRequest = {
      flag: true,
      data: JSON.parse(JSON.stringify(data)),
    };
    this.manageContractorsFacade.openAssignPopUp(assignPopupRequest);
  }

  onUploadClick(data: Contractor) {
    const uploadPopupRequest: UploadPopupRequest = {
      flag: true,
      data,
    };
    this.manageContractorsFacade.openUploadPopUp(uploadPopupRequest);
  }

  onEditClick(data: Contractor) {
    const editPopupRequest: EditPopupRequest = {
      flag: true,
      data: JSON.parse(JSON.stringify(data)),
    };
    this.manageContractorsFacade.openEditPopUp(editPopupRequest);
  }
}
