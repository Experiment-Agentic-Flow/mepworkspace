import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ConnectFileOrFolderItem, Drawing, DrawingsSelectionOptions } from '@hcworkspace/shared/estimating/drawings/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CompareDrawingsListGridConfig } from './configuration/compare-drawings-list-grid-config';
import { Subject, combineLatest, takeUntil } from 'rxjs';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { DrawingGridColumnDefinition } from '@hcworkspace/shared/estimating/drawings/feature';

@Component({
  selector: 'mep-compare-drawings-list',
  templateUrl: './compare-drawings-list.component.html',
  styleUrls: ['./compare-drawings-list.component.scss'],
  providers: [CompareDrawingsListGridConfig, DrawingGridColumnDefinition],
  standalone: false
})
export class CompareDrawingsListComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent, { static: false }) mepGrid: MEPGridComponent;

  @Output() drawingSelectedForComparison = new EventEmitter<Drawing>();
  
  private readonly unsubscribe$ = new Subject<void>();
  activeDrawingsFilesAndFolders$ = this.drawingsFacade.activeDrawingsFilesAndFolders$;
  currentActiveDrawings$ = this.drawingsFacade.currentActiveDrawings$;
  unmanagedActiveDrawings$ = this.drawingsFacade.unmanagedActiveDrawings$;
  currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;

  constructor(
    private compareDrawingsListGridConfig: CompareDrawingsListGridConfig,
    private drawingsFacade: DrawingsFacade,
    private translocoService: TranslocoService,
  ) {}

  onUnmanagedDrawingSelection() {    
    this.drawingsFacade.setCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged });
  }

  ngOnInit() {

    this.getGridConfigs();
    combineLatest([this.drawingsFacade.currentActiveDrawings$, this.drawingsFacade.selectedDrawing$])
      .pipe(takeUntil(this.unsubscribe$)).subscribe(([currentActiveDrawings, selectDrawing]) => {
      const updatedDrawingsList = currentActiveDrawings.filter((d) => d.isDigitalDrawing && d.id !== selectDrawing.id) ?? [];
      this.gridOptions = { ...this.gridOptions, dataSource: updatedDrawingsList };
    });
  }

  getGridConfigs() {
    this.gridOptions = this.compareDrawingsListGridConfig.getGridOptions();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'drawingCompareList' };
    this.gridOptions.searchPanel = { 
      visible: true, 
      width: 240, 
      placeholder: this.translocoService.translate('sharedDrawingCompareFeature.compareDrawingsList.searchPlaceholder'),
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

  onFolderSelectionChanged(folder: ConnectFileOrFolderItem) {
    if (!folder || !folder.selected) {
      this.onSelectAll();
      return;
    }

    this.drawingsFacade.setCurrentDrawingsSelection({
      type: DrawingsSelectionOptions.folder,
      id: folder.id,
      name: folder.name,
    });
  }

  onSelectAll() {
    this.drawingsFacade.setCurrentDrawingsSelection({ type: DrawingsSelectionOptions.all });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
