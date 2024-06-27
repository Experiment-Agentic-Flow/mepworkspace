import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChange, SimpleChanges, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { NewVersionDrawingsGridExtensionMethods } from './configuration/new-version-drawings-grid-extension-methods';
import { ExtendedDrawing } from '../../models/extended-drawing';
import { CellHoverChangedEvent, FocusedRowChangedEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-new-version-drawings-grid',
  templateUrl: './new-version-drawings-grid.component.html',
  styleUrls: ['./new-version-drawings-grid.component.scss'],
})
export class NewVersionDrawingsGridComponent implements OnInit, OnChanges {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() allowLinking = false;  
  @Input() drawings: ExtendedDrawing[];
  @Output() drawingLinkClicked = new EventEmitter<Drawing>();

  gridOptions: MEPGridOptions;
  hoveredRow: ExtendedDrawing;
  focusedRow: ExtendedDrawing;  
  selectAll = false;

  constructor( 
    private newVersionDrawingsGridConfig: NewVersionDrawingsGridConfig,
    private translocoService: TranslocoService,
  ) {
  }

  ngOnInit(): void {
    this.configureGridOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    let change = changes.drawings as SimpleChange;
    if (this.gridOptions && change && change.previousValue !== change.currentValue) {
      this.gridOptions.dataSource = this.drawings;
      if (this.focusedRow)
        this.focusedRow = this.drawings.find(d => d.id === this.focusedRow.id);
      if (this.hoveredRow)
        this.hoveredRow = this.drawings.find(d => d.id === this.hoveredRow.id);
    }

    change = changes.allowLinking as SimpleChange;
    if (change && change.previousValue !== change.currentValue) {
      const allowLinking = change.currentValue == true;
      if (this.focusedRow)
        this.focusedRow.showLinkButton = allowLinking;
      if (this.hoveredRow)
        this.hoveredRow.showLinkButton = allowLinking;
    }       
  }

  private configureGridOptions() {
    this.gridOptions = this.newVersionDrawingsGridConfig.getGridOptions(); 
    this.gridOptions.dataSource = this.drawings;   
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;       
    this.gridOptions.hoverStateEnabled = true;   
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onCellHoverChanged = this.onCellHoverChanged.bind(this);
    this.gridOptions.onFocusedRowChanged = this.onFocusedRowChanged.bind(this);            
    this.gridOptions.onSelectionChanged = this.onSelectionChanged.bind(this);
    this.gridOptions.searchPanel = {
      visible: true,      
      placeholder: this.translocoService.translate(`${featureScopeName}.newDrawingList.search`),
    };
    this.gridOptions.extensionMethods = createExtensionMethods(<NewVersionDrawingsGridExtensionMethods>{
      linkDrawingsClicked: (event) => this.onLinkDrawingsClicked(event.data),
    });
  }

  // We handle all hovering and selecting and displaying of the "Link" button here, and we 
  // use the @Input allowLinking to decide if we are in a state where linking is permitted

  onCellHoverChanged(e: CellHoverChangedEvent) {
    const mouseOut = (e.eventType === 'mouseout');

    if (mouseOut) {
      if (this.hoveredRow && this.hoveredRow != this.focusedRow)
        this.hoveredRow.showLinkButton = false;
      
      this.hoveredRow = undefined;
    } else {
      const newHoveredRow = e.data as ExtendedDrawing;

      this.hoveredRow = newHoveredRow;
      if (this.hoveredRow && this.allowLinking)
        this.hoveredRow.showLinkButton = true;
    }
  } 

  onSelectionChanged(e: SelectionChangedEvent) {
    this.updateFocusRow(e.selectedRowsData[0] as ExtendedDrawing);
  }
    
  onFocusedRowChanged(e: FocusedRowChangedEvent) {
    this.updateFocusRow(e.row.data as ExtendedDrawing);
  }  

  updateFocusRow(focusedRow: ExtendedDrawing) {
    if (focusedRow && focusedRow != this.focusedRow) { // have we changed the focus row to a diff drawing?
      if (this.focusedRow && this.focusedRow != this.hoveredRow) // is the current focus row different from the hover row?
        this.focusedRow.showLinkButton = false;

      if (this.allowLinking)
        focusedRow.showLinkButton = true;
      
      this.focusedRow = focusedRow;
    }          
  }

  // notify the parent that Link was clicked
  onLinkDrawingsClicked(drawing: ExtendedDrawing){
    this.drawingLinkClicked.emit(drawing);
  }
}
