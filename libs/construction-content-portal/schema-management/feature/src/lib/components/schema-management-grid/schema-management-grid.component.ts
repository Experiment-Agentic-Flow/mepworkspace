import { SchemaManagementModel } from '@hcworkspace/construction-content-portal/schema-management/model';
import { Component, OnInit } from '@angular/core';
import schemaManagementMock from './../../assets/json/schema-management.json';

@Component({
  selector: 'mep-schema-management-grid',
  templateUrl: './schema-management-grid.component.html',
  styleUrls: ['./schema-management-grid.component.scss']
})
export class SchemaManagementGridComponent implements OnInit {
  readonly translationBaseSelector = 'schemaManagement';
  public schemaManagementData: SchemaManagementModel[];

  constructor() { }

  ngOnInit(): void {
    //Using Mock data until API's are ready
    this.schemaManagementData = schemaManagementMock;
  }

}
