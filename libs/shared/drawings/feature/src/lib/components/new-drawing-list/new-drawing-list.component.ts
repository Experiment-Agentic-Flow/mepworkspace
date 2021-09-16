import { Component, OnInit, ViewChild } from '@angular/core';
import {Observable, combineLatest, BehaviorSubject} from 'rxjs';
import {of} from 'rxjs/internal/observable/of';
import { map, take, takeWhile } from 'rxjs/operators';
import { NewDrawingListGridConfig } from './configuration/new-drawing-list-grid.config';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingsFacade, Drawing, Scale  } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-new-drawing-list',
  templateUrl: './new-drawing-list.component.html',
  styleUrls: ['./new-drawing-list.component.scss']
})
export class NewDrawingListComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  alive = true;
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  drawings: Drawing[];
  newDrawingName: string;
  oldDrawingName: string;
  scalesData: Array<Scale> = [];
  scalesMenuData;
  scaleMultiplier = null;
  selectAll = false;
  disableScaleMenu$ = new BehaviorSubject(true);
  constructor(
    private drawingsFacade: DrawingsFacade,
    private newDrawingsListGridConfig: NewDrawingListGridConfig,
    private scalesService: ScalesService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private router: Router) {
    this.configureGridOptions();
    this.stateService.userId$
    .pipe(
      take(1),
      map((userId) => `new-drawing-grid-user-state-${userId}`)
    )
    .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));
  }

  ngOnInit(): void {
    this.drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [...all.filter((d) => d.isDigitalDrawing), ...converting,])
    );

    this.drawings$.pipe(
      takeWhile(() => this.alive),
    //Todo: We wouldn't need this map() when has 'hasAnnotation' and 'scale' has been implemented.
      map(allDrawings => {
        return allDrawings.map(drawing => {
          return {
            ...drawing
          }
        })
      }),
    ).subscribe(allDrawings => {
      if (allDrawings.length > 0) {
        this.drawingsFacade.getDrawingsWithAnnotations(allDrawings[0].estimateId);
      }
      this.gridOptions.dataSource = allDrawings;
      this.drawings = allDrawings;
       allDrawings.find((item) =>{
        if(!item.scale){
          item.scaleId = this.translocoService.translate('drawingsFeature.newDrawingList.noScaleSelected');
        }
      });
    });

    this.drawingsFacade.drawingsWithAnnotations$.pipe(takeWhile(() => this.alive)).subscribe((drawingIds) => {
      const allDrawings = this.gridOptions.dataSource as Drawing[];
      allDrawings.forEach((drawing) => {
          drawing.hasAnnotations = drawingIds.includes(drawing.id);
      });
    });

    this.scalesService.scales$.subscribe(scaleData => {
      this.scalesData = scaleData;
      this.scalesMenuData = this.scalesData.map(scale => {
        return {
          id: scale.id,
          text: scale.name,
          itemClicked: (e) => console.log('Scales MenuClicked:', e)
        };
      })
    }
    );
  }

  private configureGridOptions() {
    this.gridOptions = this.newDrawingsListGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.selection.contextMenuItems = [
      {
        text: this.translocoService.translate('drawingsFeature.newDrawingList.selectContextMenu.all'),
        menuType: 'all'
      },
      {
        text: this.translocoService.translate('drawingsFeature.newDrawingList.selectContextMenu.hasAnnotations'),
        menuType: 'hasAnnotations'
      }
    ];
    this.gridOptions.selection.menuItemClick = (e) => this.onMenuItemClick(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('drawingsFeature.newDrawingList.search'),
    };
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onCellClick =(event) => this.onCellClick(event);
  }

  onToolbarPreparing(e) {
//    const items: [{ location: string; template: string; text?: string; name?: string }] = e.toolbarOptions.items;
    const items = e.toolbarOptions.items;

    const index = items.findIndex(item => item.name === 'searchPanel');
    items[index].location = 'before';
    items.unshift(
        {
          id: 'setScaleOnDrawingsMenuButton',
          location: 'after',
          template: 'commonButtonAction',
          disableItem$: this.disableScaleMenu$,
          tooltipText: this.translocoService.translate('drawingsFeature.newDrawingList.setScale'),
          templateCssClass: 't-input-icon t-input-icon-new ticons ticons-scale action-icon',
          itemClicked: (e) => console.log(e),
        },
        {
          location: 'after',
          template: 'deleteAction',
          tooltipText: this.translocoService.translate('deleteButton'),
          itemClicked: (_) => console.log('delete action clicked')
        },
        {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate('drawingsFeature.newDrawingList.uploadDrawing')
      },
    );
  }

  onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];
    } else if (updatePropertyName === 'scaleId') {
      const selectedScale = this.scalesData.find((item) => item.id === event.newData[updatePropertyName]);
      this.drawingsFacade.editDrawingScale(event.key, selectedScale, event.oldData[updatePropertyName]);
      const previousValue = this.scalesData.find((item) => item.id === event.oldData[updatePropertyName]);
      const previousScale = previousValue || selectedScale;
      this.updateAnnotations(selectedScale, previousScale, event.key);
    } else if (updatePropertyName === 'status') {
      this.drawingsFacade.editDrawingStatus(event.key, event.newData[updatePropertyName], event.oldData[updatePropertyName]);
    }
  };

  onRowUpdated = (event) => {
    if (this.newDrawingName) {
      this.drawingsFacade.editDrawingName(event.data.id, this.newDrawingName, this.oldDrawingName);
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
    }
  };

  updateAnnotations(newScale, oldScale, activeDrawingId) {
    const scaleMultiplier = this.calculateScaleMultiplierRatio(newScale, oldScale);
    this.updateAnnotationsForScaleChange(activeDrawingId, scaleMultiplier);
    this.updateEstimateItemsForScaleChange(activeDrawingId, scaleMultiplier);
  }

  updateAnnotationsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.scaleMultiplier = scaleMultiplier;
      this.stateService.updateAnnotationsScale(drawingId, scaleMultiplier);
    }
  }

  calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) =>
    this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);

  getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    const imageDpiValue = 96;
    const inchToCmFactorValue = 2.54;
    const scaleMultiplier = scale.drawingLength / scale.screenLength / imageDpiValue;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * inchToCmFactorValue : scaleMultiplier;
  }

  updateEstimateItemsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.stateService.updateEstimateItemsScale(drawingId, scaleMultiplier);
    }
  }

  private onEditorPreparing(e: any) {
    if (e.parentType === "dataRow" && e.dataField === "status") {
      e.editorOptions.searchEnabled = false;
      e.editorOptions.placeholder = this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none')
    }
    else if (e.parentType === "dataRow" && e.dataField === "scaleId") {
      e.editorOptions.searchEnabled = false;
      e.editorOptions.placeholder = this.translocoService.translate('drawingsFeature.newDrawingList.noScaleSelected');
    }
  }

  onCellClick(e: any) {
    if (e.rowType === "data" && e.column.dataField === "thumbnailPath") {
      this.router.navigate(['/graphical-takeoff'], { state: { selectedDrawingId: e.key} });
    }
  }


 //Emits when a context menu item next to the header checkbox is selected
 onMenuItemClick({itemData: { menuType }}: any): void {
    if(this.mepGrid === undefined || this.mepGrid.dxGrid === undefined){
      return;
    }

    const grid = this.mepGrid.dxGrid.instance;

    switch (menuType){
      case 'all': {
        this.selectAll = true;
        grid.selectAll();
        break;
      }
      case 'hasAnnotations': {
        grid.getDataSource().store()
          .load()
          .then((result) => {
            const keys = result.filter(x => x.hasAnnotation === true).map((data) => data.id);
            grid.selectRows(keys, false);
          });
        break;
      }
    }
    //Doing this just to kick off the change detection.
   this.gridOptions = {...this.gridOptions, selection: {...this.gridOptions.selection, selectAll: this.selectAll }}
  }

  //Emits when the header checkbox's value is changed.
  onHeaderCheckboxSelectionValueChanged({value: selectAllChecked}: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({selectedRowKeys, component}: any) {
    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
      this.disableScaleMenu$.next(false);
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
      this.disableScaleMenu$.next(true);
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
      this.disableScaleMenu$.next(false);
    }

    this.disableScaleMenu$.next(this.selectAll === false)

// I personally don't like this but Angular change detection does not kick in
// when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll
      }
    }

  }

  setScaleOnSelectedDrawings({itemData:{id: scaleId}}){
    if(this.mepGrid === undefined || this.mepGrid.dxGrid === undefined){
      return;
    }

    const grid = this.mepGrid.dxGrid.instance;
    const selectedDrawingIds = grid.getSelectedRowKeys();
    const selectedScaleObj = this.scalesData.find(x => x.id === scaleId);

    if(selectedDrawingIds.length && selectedScaleObj){
      selectedDrawingIds.map(drawingId => {
        const oldScale = this.drawings.find(d => d.id === drawingId)?.scale
        this.drawingsFacade.editDrawingScale(drawingId, selectedScaleObj,null);
        this.updateAnnotations(selectedScaleObj, oldScale, drawingId);
      })
    }


    console.log(scaleId, selectedDrawingIds);

  }
}
