import { Component, OnInit } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import propertyValueDataSource from '../../assets/json/property-value-editing-tool.json';
import { PropertyValueEditingTool, ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';

@Component({
  selector: 'mep-property-value-editing-tool',
  templateUrl: './property-value-editing-tool.component.html',
  styleUrls: ['./property-value-editing-tool.component.scss']
})
export class PropertyValueEditingToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public dataSource: DataSource;
  public currentPropertyValue: PropertyValueEditingTool;
  public newValuePopupFlag: boolean = false;
  public newPropertyValue: string;
  public newPropertyDescription: string;
  public maxLength: number = 100;
  public duplicateIndicator:boolean = false;
  constructor() { }

  ngOnInit(): void {
    const data = propertyValueDataSource;
    this.dataSource = new DataSource({
      store: new ArrayStore({
        data,
        key: 'id',
      }),
      group: 'city',
      searchExpr: ['propertyValue'],
    });
    this.currentPropertyValue = data[0];
    this.newPropertyDescription = "";
  }

  public newPropertyChangeEvent(e){
    this.duplicateIndicator = false;
    this.newPropertyValue = e.target.value;
  }
  public newPropertyDescriptionChangeEvent(e){
    this.newPropertyDescription = e.target.value;
  }
  public listSelectionChanged = (e) => {
    this.currentPropertyValue = e.addedItems[0];
  };
  public getStatusColorClass = (status: string) => {
    return 'property-value-' + status.replace(/\s/g, "").toLocaleLowerCase();
  }
  public onEditCellValue(data) {
    data.changes[0].key.status = ApprovalStatusEnum.PendingApproval;
  }

  public onAddNewValue(){
    this.newValuePopupFlag = true;
    this.newPropertyValue = "";
    this.newPropertyDescription = "";
    this.duplicateIndicator = false;
  }

  public onSubmitNewPropertyValue() {
    let newValueValue = {
      id: this.currentPropertyValue.productDetails.length+1, 
      value: this.newPropertyValue,
      description: this.newPropertyDescription,
      status: ApprovalStatusEnum.PendingApproval
    }
    let existItem = this.currentPropertyValue.productDetails.find(x=>x.value==newValueValue.value);
    if(existItem) {
      this.duplicateIndicator = true;
    }
    else {
      this.currentPropertyValue.productDetails.push(newValueValue);
      this.newValuePopupFlag = false;
    }
  }

  public onAddNewPropertyValueDialogClose(){
    this.newValuePopupFlag = false;
  }

  public isEditIconDisabled(e) {
    return e.row.data.status === ApprovalStatusEnum.PendingApproval ? true : false;
  }
}
