import { SchemaManagementModel } from '@hcworkspace/construction-content-portal/schema-management/model';
import { Component, OnInit, ViewChild } from '@angular/core';
import schemaManagementMock from './../../assets/json/schema-management.json';
import { DxDataGridComponent } from 'devextreme-angular';
@Component({
  selector: 'mep-schema-management-grid',
  templateUrl: './schema-management-grid.component.html',
  styleUrls: ['./schema-management-grid.component.scss'],
})
export class SchemaManagementGridComponent implements OnInit {
  @ViewChild(DxDataGridComponent, { static: false }) datagrid: DxDataGridComponent;
  readonly translationBaseSelector = 'schemaManagement';
  public schemaManagementData: SchemaManagementModel[];
  public disableFilterBtn: boolean = false;

  constructor() {}

  ngOnInit(): void {
    //Using Mock data until API's are ready
    this.schemaManagementData = schemaManagementMock;
  }

  public clearFilters(): void {
    this.datagrid.instance.clearFilter();
  }

  public onContentReady(e) {
    e.component.getCombinedFilter() ? (this.disableFilterBtn = true) : (this.disableFilterBtn = false);
  }
}
