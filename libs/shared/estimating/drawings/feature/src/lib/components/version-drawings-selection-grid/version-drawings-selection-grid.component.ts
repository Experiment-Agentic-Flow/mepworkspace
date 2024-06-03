import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChange, SimpleChanges, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsSelectionGridConfig } from './configuration/version-drawings-selection-grid.config';
import { VersionDrawingsSelectionGridColumnDefinition } from './configuration/version-drawings-selection-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-version-drawings-selection-grid',
  templateUrl: './version-drawings-selection-grid.component.html',
  styleUrls: ['./version-drawings-selection-grid.component.scss'],
  providers: [VersionDrawingsSelectionGridColumnDefinition, VersionDrawingsSelectionGridConfig],
})
export class VersionDrawingsSelectionGridComponent implements OnInit, OnChanges {
  @Input() drawings: Drawing[];
  @Output() drawingSelected = new EventEmitter<string>();

  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: VersionDrawingsSelectionGridConfig,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    let drawings = changes.drawings as SimpleChange;
    if (this.gridOptions && drawings && drawings.previousValue !== drawings.currentValue) {
      this.gridOptions.dataSource = this.drawings;
    }
  }

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.height = '100%';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selectedRowKeys = [];
    this.gridOptions.showColumnLines = false;
    this.gridOptions.showColumnHeaders = false; // we draw our own header so the serach panel can be between header and grid
    this.gridOptions.onSelectionChanged = this.onSelectionChanges.bind(this);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = []; 
    this.gridOptions.searchPanel = {
      visible: true,
      width: 350,
      placeholder: this.translocoService.translate('drawingsFeature.batchDrawingVersioning.searchPlaceholder'),
    };
  }

  private onSelectionChanges(e: { selectedRowKeys: string[] }) {
    this.drawingSelected.emit(e.selectedRowKeys[0]);
  }
}
