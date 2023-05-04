import { Component, OnInit } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import propertyValueDataSource from '../../assets/json/property-value-editing-tool.json';

@Component({
  selector: 'mep-property-value-editing-tool',
  templateUrl: './property-value-editing-tool.component.html',
  styleUrls: ['./property-value-editing-tool.component.scss']
})
export class PropertyValueEditingToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public dataSource: DataSource;
  currentManufacturer;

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
    this.currentManufacturer = data[0];
  }

  listSelectionChanged = (e) => {
    this.currentManufacturer = e.addedItems[0];
  };

  public getStatusColorClass = (status: string) => {
    console.log('property-value-' + status.replace(/\s/g, "").toLocaleLowerCase())
    return 'property-value-' + status.replace(/\s/g, "").toLocaleLowerCase();
  }

}
