import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CompareDrawingsListGridConfig } from './configuration/compare-drawings-list-grid-config';

@Component({
  selector: 'mep-compare-drawings-list',
  templateUrl: './compare-drawings-list.component.html',
  styleUrls: ['./compare-drawings-list.component.scss']
})
export class CompareDrawingsListComponent implements OnInit {

  gridOptions: MEPGridOptions;
  _drawingsList: Drawing[] = [];

  @ViewChild(MEPGridComponent, { static: false }) mepGrid: MEPGridComponent;

  @Output() drawingSelectedForComparison = new EventEmitter<Drawing>();

  @Input()
  set drawingsList(value: Drawing[]) {
    this._drawingsList = value;
    this.gridOptions = {...this.gridOptions, dataSource: this._drawingsList };
    this.clearRowSelection();   
  }

  get drawingsList(): Drawing[] {
    return this._drawingsList;
  }


  constructor(
    private compareDrawingsListGridConfig: CompareDrawingsListGridConfig
  ) {}

  ngOnInit() {
    this.getGridConfigs();
  }

  getGridConfigs() {
    this.gridOptions = this.compareDrawingsListGridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawingsList;
    this.gridOptions.onRowPrepared = (event) => this.onRowPrepared(event);
    this.gridOptions.onSelectionChanged =  (event) =>  this.onSelectionChanged(event);
  }

  onRowPrepared(e) {
    if (e.rowType === 'data') {
      if (!e.data?.scale || e.data?.hasAnnotations) {
        e.rowElement.classList.add('disable-data-row');
      }
    }
  }

  onSelectionChanged(e) {
    if (e.selectedRowKeys.length > 0) {
      this.drawingSelectedForComparison.emit(e.selectedRowsData[0]);
    }
  }

  clearRowSelection() {
    this.mepGrid?.dxGrid?.instance.deselectAll();
  }
}
