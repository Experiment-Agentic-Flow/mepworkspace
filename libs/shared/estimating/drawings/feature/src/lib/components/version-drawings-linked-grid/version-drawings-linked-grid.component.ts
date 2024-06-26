import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChange, SimpleChanges, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsLinkedGridConfig } from './configuration/version-drawings-linked-grid.config';
import { VersionDrawingsLinkedGridColumnDefinition } from './configuration/version-drawings-linked-grid-column-definition';
import { LinkedDrawingsCellTemplateComponent } from './templates/linked-drawings-cell-template/linked-drawings-cell-template.component';
import { VersionDrawingsLinkedGridExtensionMethods } from './configuration/version-drawings-linked-grid-extension-methods';
import { CellHoverChangedEvent, FocusedRowChangedEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
//import { LinkedDrawingsItemTemplateComponent } from '../version-drawings-linked-drawings/templates/linked-drawings-item-template/linked-drawings-item-template.component';

@Component({
  selector: 'mep-version-drawings-linked-grid',
  templateUrl: './version-drawings-linked-grid.component.html',
  styleUrls: ['./version-drawings-linked-grid.component.scss'],
  providers: [VersionDrawingsLinkedGridColumnDefinition, VersionDrawingsLinkedGridConfig, LinkedDrawingsCellTemplateComponent],
})
export class VersionDrawingsLinkedGridComponent implements OnInit, OnChanges {
  @Input() linkedDrawings: LinkedDrawingItem[] = [];
  @Input() allowUnlinking = true;
  @Output() unlinkDrawingsClicked = new EventEmitter<LinkedDrawingItem>();

  gridOptions: MEPGridOptions;
  hoveredRow: LinkedDrawingItem;
  focusedRow: LinkedDrawingItem;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: VersionDrawingsLinkedGridConfig
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    let change = changes.linkedDrawings as SimpleChange;
    if (this.gridOptions && change && change.previousValue !== change.currentValue) {
      this.gridOptions.dataSource = this.linkedDrawings;
      if (this.focusedRow && ! this.linkedDrawings.find(ld => ld.currentDrawing.id == this.focusedRow.currentDrawing.id))
        this.focusedRow = undefined;
      if (this.hoveredRow && ! this.linkedDrawings.find(ld => ld.currentDrawing.id == this.hoveredRow.currentDrawing.id))
        this.hoveredRow = undefined;
    }
    
    change = changes.allowUnlinking as SimpleChange;
    if (change && change.previousValue !== change.currentValue) {
      const allowUnlinking = change.currentValue == true;
      if (this.focusedRow)
        this.focusedRow.showUnlinkButton = allowUnlinking;
      if (this.hoveredRow)
        this.hoveredRow.showUnlinkButton = allowUnlinking;
    }    
  }

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.dataSource = this.linkedDrawings;
    this.gridOptions.editing.allowUpdating = false;   
    this.gridOptions.keyExpr = 'currentDrawing.id';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;       
    this.gridOptions.selectedRowKeys = [];
    this.gridOptions.showColumnLines = false;
    this.gridOptions.showColumnHeaders = false; // we draw our own header so the search panel can be between header and grid
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = []; 
    this.gridOptions.height = '100%';
    //this.gridOptions.focusedRowEnabled = true;
    this.gridOptions.onCellHoverChanged = (e) => this.onCellHoverChanged(e);
    this.gridOptions.onFocusedRowChanged = (e) => this.onFocusedRowChanged(e);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  
    this.gridOptions.extensionMethods = createExtensionMethods(<VersionDrawingsLinkedGridExtensionMethods>{
      unlinkDrawingsClicked: (event: { data: LinkedDrawingItem }) => this.onUnlinkDrawingsClicked(event),
    });
  }

  onFocusedRowChanged(e: FocusedRowChangedEvent) {
    this.updateFocusRow(e.row.data as LinkedDrawingItem)
  }  

  onSelectionChanged(e: SelectionChangedEvent) {
    console.log("onSelectionChanged rowKey:" + e.selectedRowKeys[0] + "current:" + e.currentSelectedRowKeys[0]);  
    this.updateFocusRow(e.selectedRowsData[0] as LinkedDrawingItem)
  }
    
  updateFocusRow(focusedRow: LinkedDrawingItem) {
    if (focusedRow) {
      if (focusedRow != this.focusedRow) {
        if (this.focusedRow && this.focusedRow != this.hoveredRow)
          this.focusedRow.showUnlinkButton = false;

        if (focusedRow && this.allowUnlinking)
          focusedRow.showUnlinkButton = true;
        
        this.focusedRow = focusedRow;
      } 
    }          
  }


  onCellHoverChanged(e: CellHoverChangedEvent) {
    const mouseOut = (e.eventType === 'mouseout');

    if (mouseOut) {
      if (this.hoveredRow && this.hoveredRow != this.focusedRow)
        this.hoveredRow.showUnlinkButton = false;
      
      this.hoveredRow = undefined;
    } else {
      const newHoveredRow = e.data as LinkedDrawingItem;

      this.hoveredRow = newHoveredRow;
      if (this.hoveredRow && this.allowUnlinking)
        this.hoveredRow.showUnlinkButton = true;
    }
  }

  onUnlinkDrawingsClicked(e: { data: LinkedDrawingItem }){
    if (e.data?.showUnlinkButton) 
      this.unlinkDrawingsClicked.emit(e.data);
  }
}
