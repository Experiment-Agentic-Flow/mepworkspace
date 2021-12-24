import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { createGridOptions, MEPColumnOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { DrawingGridColumnDefinition } from 'libs/shared/drawings/feature/src/lib/components/drawing-grid/configuration/drawing-grid-column-definition';
import { ScalesWithoutDropdownCellTemplateComponent } from 'libs/shared/drawings/ui/src/lib/components/templates/scales-without-dropdown-cell-template/scales-without-dropdown-cell-template.component';

@Component({
  selector: 'mep-compare-drawings-list',
  templateUrl: './compare-drawings-list.component.html',
  styleUrls: ['./compare-drawings-list.component.scss']
})
export class CompareDrawingsListComponent implements OnInit {

  gridOptions: MEPGridOptions;
  private _drawingsList: Drawing[] = [];

  @ViewChild(MEPGridComponent, { static: false }) mepGrid: MEPGridComponent;

  @Output() drawingSelectedForComparison = new EventEmitter<boolean>();

  @Input()
  set drawingsList(value: Drawing[]) {
    this._drawingsList = value;
    this.gridOptions = {...this.gridOptions, dataSource: this._drawingsList };
  }

  get drawingsList(): Drawing[] {
    return this._drawingsList;
  }


  constructor(
    private columnDefinitions: DrawingGridColumnDefinition,
    private translocoService: TranslocoService,
  ) {}

  ngOnInit() {
    this.getGridConfigs();
  }

  getGridConfigs() {
    this.gridOptions = createGridOptions({
      keyExpr: "id",
      columns: this.getColumns(),
      dataSource: this.drawingsList,
      width: '100%',
      showBorders: true,
      showColumnLines: false,
      showRowLines: true, 
      hoverStateEnabled: true,
      selection: { mode: 'single' },
      editing: { 'allowUpdating': false },
      noDataText: this.translocoService.translate('sharedAnnotations.drawingCompare.noDrawings'),
      onRowPrepared: (event) => this.onRowPrepared(event),
      onSelectionChanged:  (event) =>  this.onSelectionChanged(event)
    })    
  }

  getColumns(): MEPColumnOptions[] {
    const name = { ...this.columnDefinitions.name, width: '35%', sortOrder: undefined };
    const scale = {
      ...this.columnDefinitions.scale,
      dataField: 'scale',
      allowEditing: false,
      showEditorAlways: false,
      cssClass: '',
      lookup: {},
      allowSorting: false,
      width: '25%',
      customCellTemplate: {
        templateName: 'scalesWithoutDropdownCellTemplate',
        component: ScalesWithoutDropdownCellTemplateComponent,
      },
    };
    const hasAnnotations = {...this.columnDefinitions.hasAnnotations, width: '15%'}
    const uploaded = {...this.columnDefinitions.uploaded, width: '25%'}
    return [
      name,
      scale,
      hasAnnotations,
      uploaded
    ]
  }

  onRowPrepared(e) {
    this.clearRowSelection();   
    if (e.rowType === 'data') {
      if (!e.data?.scale || e.data?.hasAnnotations) {
        e.rowElement.classList.add('disable-data-row');
      }
    }
  }

  onSelectionChanged(e) {
    if (e.selectedRowKeys.length > 0) {
      this.drawingSelectedForComparison.emit(true);
    }
  }

  clearRowSelection() {
    this.mepGrid.dxGrid?.instance.deselectAll();
  }
}
