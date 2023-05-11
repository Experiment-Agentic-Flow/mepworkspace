import { Component, OnInit } from '@angular/core';
import mockData from '../../assets/json/edit-classification.json';
import { EditClassificationModel } from '@hcworkspace/construction-content-portal/content-tools/model';

@Component({
  selector: 'mep-edit-classification',
  templateUrl: './edit-classification.component.html',
  styleUrls: ['./edit-classification.component.scss']
})
export class EditClassificationComponent implements OnInit {

  public editClassificationDataSource: EditClassificationModel[];
  readonly translationBaseSelector = 'contentTools';
  public moveRequestPopupFlag: boolean = false;
  public moveRequestSelectedSource: string;
  public moveToItems = [];
  public selectedMoveTo: string;

  constructor() {}

  ngOnInit(): void {
    this.editClassificationDataSource = mockData;
  }

  public cellPrepared(e) {
    if (e.rowType === "data") {
      if (e.data.isGroup) {
        e.cellElement.style.cssText = "border: none";
        e.cellElement.style.borderBottom = "1px solid #ddd";
      }
    }
  }

  public isEditIconVisible(e) {
    return e.row.data.isGroup ? false : true;
  }

  public getStatusColorClass = (status: string) => {
    return 'edit-classification-' + status.replace(/\s/g, "").toLocaleLowerCase();
  }

  public onMoveRequest(row) {
    this.moveRequestSelectedSource = row.data.name;
    this.moveRequestPopupFlag = true;
  }

  public onMoveRequestDialogClose() {
    this.moveRequestPopupFlag = false;
  }

  public onSubmitMoveRequest() {
    //ToDo
  }

}
