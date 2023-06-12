import { Component, OnInit } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import propertyHeaderDataSource from '../../assets/json/property-header-editing-tool.json';
import { PropertyHeaderEditingTool, ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
@Component({
  selector: 'mep-property-header-editing-tool',
  templateUrl: './property-header-editing-tool.component.html',
  styleUrls: ['./property-header-editing-tool.component.scss']
})

export class PropertyHeaderEditingToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public dataSource: DataSource;
  public currentPropertyHeader: PropertyHeaderEditingTool;
  public newHeaderPopupFlag: boolean = false;
  public newPropertyHeaderValue: string;
  public duplicateIndicator:boolean = false;

  constructor() { }

  ngOnInit(): void {
    const data = propertyHeaderDataSource;
    this.dataSource = new DataSource({
      store: new ArrayStore({
        data,
        key: 'id',
      }),
      group: 'city',
      searchExpr: ['propertyHeader'],
    });
    this.currentPropertyHeader = data[0];
  }

  public newPropertyChangeEvent(e){
    this.duplicateIndicator = false;
    this.newPropertyHeaderValue = e.target.value;
  }

  public listSelectionChanged = (e) => {
    this.currentPropertyHeader = e.addedItems[0];
  };

  public getStatusColorClass = (status: string) => {
    return 'property-header-' + status.replace(/\s/g, "").toLocaleLowerCase();
  }

  public onEditCellValue(data) {
    data.changes[0].key.status = ApprovalStatusEnum.PendingApproval;
  }

  public onAddNewHeader(){
    this.newHeaderPopupFlag = true;
    this.newPropertyHeaderValue = "";
    this.duplicateIndicator = false;
  }

  public onSubmitNewPropertyHeaderValue() {
    let newHeaderValue = {
      id: this.currentPropertyHeader.productDetails.length+1,
      value: this.newPropertyHeaderValue,
      status: ApprovalStatusEnum.PendingApproval
    }
    let existItem = this.currentPropertyHeader.productDetails.find(x=>x.value==newHeaderValue.value);
    if(existItem) {
      this.duplicateIndicator = true;
    }
    else {
      this.currentPropertyHeader.productDetails.push(newHeaderValue);
      this.newHeaderPopupFlag = false;
    }
  }

  public onAddNewPropertyHeaderValueDialogClose(){
    this.newHeaderPopupFlag = false;
  }

  public isEditIconDisabled(e) {
    return e.row.data.status === ApprovalStatusEnum.PendingApproval ? true : false;
  }

}
