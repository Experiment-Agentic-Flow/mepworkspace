import { Component, Input, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridConfig } from './configuration/new-version-drawings-grid-config';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Subject, takeUntil } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-new-version-drawings-grid',
  templateUrl: './new-version-drawings-grid.component.html',
  styleUrls: ['./new-version-drawings-grid.component.scss'],
})
export class NewVersionDrawingsGridComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() selectedDrawings: Drawing[];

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
    this.gridOptions.dataSource = this.selectedDrawings;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.showColumnLines = false;
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;    
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;   
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.searchPanel = {
      visible: true,      
      placeholder: this.translocoService.translate(`${featureScopeName}.newDrawingList.search`),
    };
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowKeys, component, selectedRowsData }: any) {
    if (selectedRowsData.some((x) => x.isConverting)) {
      return;
    }

    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
    }

    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };

    this.drawingsSelected = selectedRowsData;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
