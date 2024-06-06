import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { NewVersionDrawingsGridExtensionMethods } from './configuration/new-version-drawings-grid-extension-methods';
import { ExtendedDrawing } from '../../models/extended-drawing';

@Component({
  selector: 'mep-new-version-drawings-grid',
  templateUrl: './new-version-drawings-grid.component.html',
  styleUrls: ['./new-version-drawings-grid.component.scss'],
})
export class NewVersionDrawingsGridComponent implements OnInit{
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() drawings: ExtendedDrawing[];
  @Output() drawingSelected = new EventEmitter<Drawing>();

  gridOptions: MEPGridOptions;
  selectAll = false;
  drawingsSelected: Drawing[]; 

  constructor( 
    private newVersionDrawingsGridConfig: NewVersionDrawingsGridConfig,
    private translocoService: TranslocoService,
  ) {
  }

  ngOnInit(): void {
    this.configureGridOptions();
  }

  private configureGridOptions() {
    this.gridOptions = this.newVersionDrawingsGridConfig.getGridOptions(); 
    this.gridOptions.dataSource = this.drawings;   
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'none';
    this.gridOptions.selection.showRowSelector = true;       
    this.gridOptions.hoverStateEnabled = true;   
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onCellHoverChanged = (e) => this.onCellHoverChanged(e);
    this.gridOptions.searchPanel = {
      visible: true,      
      placeholder: this.translocoService.translate(`${featureScopeName}.newDrawingList.search`),
    };
    this.gridOptions.extensionMethods = createExtensionMethods(<NewVersionDrawingsGridExtensionMethods>{
      linkDrawingsClicked: (event) => this.onLinkDrawingsClicked(event),
    });
  }

  onCellHoverChanged(e) {
    if (e.data){
      this.drawings.forEach((drawing) => {    
        if (drawing.id === e.data.id){
          drawing.showLinkButton = true;
        } else {
          drawing.showLinkButton = false;
        }
      });
    }
  }

  onLinkDrawingsClicked(e){
    this.drawingSelected.emit(e.data);
  }
}
