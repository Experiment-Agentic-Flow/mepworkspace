import { Component, OnInit, ViewChild } from '@angular/core';
import { EditClassificationModel, ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import { DxTreeListComponent } from 'devextreme-angular';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import mockData from '../../assets/json/edit-classification.json';
import componentGroupsMock from '../../assets/json/component-groups.json';
import productClassesMock from '../../assets/json/product-classes.json';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-edit-classification',
  templateUrl: './edit-classification.component.html',
  styleUrls: ['./edit-classification.component.scss']
})
export class EditClassificationComponent implements OnInit {
  @ViewChild(DxTreeListComponent, { static: false }) treeList: DxTreeListComponent;

  public editClassificationDataSource: EditClassificationModel[];
  readonly translationBaseSelector = 'contentTools';
  public moveRequestPopupFlag: boolean = false;
  public addNewPopupFlag: boolean = false;
  public moveRequestSelectedSource: string;
  public moveToItems = [];
  public selectedMoveTo: string;
  public addNewGroupPopupTitle: string;
  public addNewGroupPopupLabel: string;
  public newGroupValue: string;
  public newGroupObj: EditClassificationModel;
  public dialogFns: DialogFnsType = { alert, custom };
  public popoverVisible: boolean = false;
  public selectedRow;
  public popoverTarget: string;
  public selectedParentName: string;
  public approvalStatusEnum = ApprovalStatusEnum;

  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.editClassificationDataSource = mockData;
  }

  public cellPrepared(e) {
    if (e.rowType === "data" && e.data.isGroup) {
      e.cellElement.style.cssText = "border: none";
      e.cellElement.style.borderBottom = "1px solid #ddd";
    }
  }

  public isEditIconVisible(e) {
    return e.row.data.isGroup ? false : true;
  }

  public getStatusColorClass = (status: string) => {
    return 'edit-classification-' + status.replace(/\s/g, "").toLocaleLowerCase();
  }

  public onMoveRequest() {
    this.popoverVisible = !this.popoverVisible;
    this.selectedMoveTo = null;
    this.selectedRow.data.type === "Product Class"
      ? this.moveToItems =  JSON.parse(JSON.stringify(componentGroupsMock))
      : this.moveToItems =  JSON.parse(JSON.stringify(productClassesMock))
    this.moveRequestSelectedSource = this.selectedRow.data.name;

    let mainIdx = this.editClassificationDataSource.findIndex(r=>r.id === this.selectedRow.data.headId)
    let parentName = this.editClassificationDataSource[mainIdx].name;
    this.selectedParentName = parentName;
    let moveIdx = this.moveToItems.findIndex(r=>r.name === parentName);
    this.moveToItems.splice(moveIdx, 1);
    this.moveRequestPopupFlag = true;
    this.newGroupObj = this.selectedRow.data;
  }

  public onMoveRequestDialogClose() {
    this.moveRequestPopupFlag = false;
  }

  public onSubmitMoveRequest() {
    let idx = this.editClassificationDataSource.findIndex(r=>r.name === this.selectedMoveTo);
    let id = this.editClassificationDataSource[idx].id
    this.newGroupObj.headId = id;
    this.newGroupObj.status = ApprovalStatusEnum.MoveApprovalPending;
    this.newGroupObj.movedFrom = this.selectedParentName;
    this.moveRequestPopupFlag = false;
    this.treeList.instance.refresh();
  }

  public onAddNewGroup(cellData) {
    this.newGroupObj = cellData.data;
    this.addNewGroupPopupTitle = cellData.data.name;
    this.addNewGroupPopupLabel = cellData.data.type;
    this.addNewPopupFlag = true;
    this.newGroupValue = "";
  }

  onaddNewDialogClose() {
    this.addNewPopupFlag = false;
  }

  onSubmitAddNewRequest() {
    let newGroup = {
      id: this.editClassificationDataSource.length + 1,
      headId: this.newGroupObj.headId,
      name: this.newGroupValue,
      isGroup: false,
      type: this.newGroupObj.type,
      count: "",
      status: ApprovalStatusEnum.PendingApproval
    }
    this.editClassificationDataSource.push(newGroup);
    this.addNewPopupFlag = false;
  }

  public onEditCellValue(data) {
    data.changes[0].data.status = ApprovalStatusEnum.PendingApproval;
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentTools.confirmation`),
        messageHtml: this.translocoService.translate(`contentTools.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentTools.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentTools.yes`),
            onClick: () => {
              return true;
            },
          }
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }

  public onMoreItemsClick(data){
    this.selectedRow = data;
    this.popoverTarget = `#moveItem${data.rowIndex}`
    this.popoverVisible =!this.popoverVisible;
  }
}
