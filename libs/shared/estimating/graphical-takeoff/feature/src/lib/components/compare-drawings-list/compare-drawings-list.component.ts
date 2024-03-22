import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConnectFileOrFolderItem, Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CompareDrawingsListGridConfig } from './configuration/compare-drawings-list-grid-config';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'mep-compare-drawings-list',
  templateUrl: './compare-drawings-list.component.html',
  styleUrls: ['./compare-drawings-list.component.scss'],
})
export class CompareDrawingsListComponent implements OnInit {
  gridOptions: MEPGridOptions;
  _drawingsList: Drawing[] = [];

  @ViewChild(MEPGridComponent, { static: false }) mepGrid: MEPGridComponent;

  @Output() drawingSelectedForComparison = new EventEmitter<Drawing>();

  @Input()
  set drawingsList(value: Drawing[]) {
    this._drawingsList = value;
    this.gridOptions = { ...this.gridOptions, dataSource: this._drawingsList };
    this.clearRowSelection();
  }

  get drawingsList(): Drawing[] {
    return this._drawingsList;
  }

  readonly filesOrFolders$ = new BehaviorSubject<ConnectFileOrFolderItem[]>([]);

  constructor(private compareDrawingsListGridConfig: CompareDrawingsListGridConfig) {}

  ngOnInit() {
    this.getGridConfigs();
  }

  getGridConfigs() {
    this.gridOptions = this.compareDrawingsListGridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawingsList;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'drawingCompareList' };
    this.gridOptions.searchPanel = { 
      visible: true, 
      width: 240, 
    }
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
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
