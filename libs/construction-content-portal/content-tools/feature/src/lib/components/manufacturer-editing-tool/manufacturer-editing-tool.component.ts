import { Component, OnInit } from '@angular/core';
import { ManufacturerEditingTool } from '@hcworkspace/construction-content-portal/content-tools/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import manufacturerEditingToolMockData from '../../assets/json/manufacturer-editing-tool.json';

@Component({
  selector: 'mep-manufacturer-editing-tool',
  templateUrl: './manufacturer-editing-tool.component.html',
  styleUrls: ['./manufacturer-editing-tool.component.scss']
})

export class ManufacturerEditingToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  dataSource: DataSource;
  currentManufacturer: ManufacturerEditingTool;
  
  constructor() {}

  ngOnInit(): void {
    const data = manufacturerEditingToolMockData;
    this.dataSource = new DataSource({
      store: new ArrayStore({
        data,
        key: 'id',
      }),
      group: 'city',
      searchExpr: ['manufacturerName'],
    });
    this.currentManufacturer = data[0];
  }
  listSelectionChanged = (e) => {
    this.currentManufacturer = e.addedItems[0];
  };
}
