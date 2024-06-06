import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Subject, takeUntil } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { NewVersionDrawingsGridExtensionMethods } from './configuration/new-version-drawings-grid-extension-methods';

@Component({
  selector: 'mep-new-version-drawings-grid',
  templateUrl: './new-version-drawings-grid.component.html',
  styleUrls: ['./new-version-drawings-grid.component.scss'],
})
export class NewVersionDrawingsGridComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() selectedDrawings: Drawing[];
  @Output() drawingSelected = new EventEmitter<Drawing>();

  private unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  drawings: Drawing[] = [];
  selectAll = false;
  drawingsSelected: Drawing[];

  constructor( 
    private newVersionDrawingsGridConfig: NewVersionDrawingsGridConfig,
    private drawingsFacade: DrawingsFacade,
    private translocoService: TranslocoService,
  ) {
  }

  ngOnInit(): void {
    this.configureGridOptions();

    this.drawingsFacade.currentActiveDrawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((currentActiveDrawings) => {
      const updatedDrawingsList = currentActiveDrawings.filter((activeDrawing) => {
        return activeDrawing.isDigitalDrawing 
        && !activeDrawing.hasAnnotations
        && !this.selectedDrawings.some(selectedDrawing => selectedDrawing.id === activeDrawing.id);
      });
     
      this.gridOptions = { ...this.gridOptions, dataSource: [...updatedDrawingsList] };
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.newVersionDrawingsGridConfig.getGridOptions();    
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
    if (e.rowType === 'data') {
      console.log('onCellHoverChanged', e);
    }
  }

  onLinkDrawingsClicked(e){
    this.drawingSelected.emit(e.data);
  }

 
  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
