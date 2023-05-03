import { Component, OnInit } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import propertyHeaderDataSource from '../../assets/json/property-header-editing-tool.json';

@Component({
  selector: 'mep-property-header-editing-tool',
  templateUrl: './property-header-editing-tool.component.html',
  styleUrls: ['./property-header-editing-tool.component.scss']
})
export class PropertyHeaderEditingToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public dataSource: DataSource;
  currentManufacturer;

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
    this.currentManufacturer = data[0];
  }

  listSelectionChanged = (e) => {
    this.currentManufacturer = e.addedItems[0];
  };

  public getStatusColorClass = (status: string) => {
    console.log('property-header-' + status.replace(/\s/g, "").toLocaleLowerCase())
    return 'property-header-' + status.replace(/\s/g, "").toLocaleLowerCase();
  }

}
