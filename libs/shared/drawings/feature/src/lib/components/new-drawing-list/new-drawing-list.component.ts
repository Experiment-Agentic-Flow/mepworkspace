import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { NewDrawingListGridConfig } from './configuration/new-drawing-list-grid.config';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingsFacade, Drawing } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';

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
  newDrawingName: string;
  oldDrawingName: string;
  selectAll = false;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private newDrawingsListGridConfig: NewDrawingListGridConfig,
    private translocoService: TranslocoService,
    private stateService: StateService) {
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
            ...drawing,
            hasAnnotation: Math.random() < 0.5,
            scale: ''
          }
        })
      }),
    ).subscribe(allDrawings => {
      this.gridOptions.dataSource = allDrawings;
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.newDrawingsListGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.sorting.mode = 'single';

    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.selection.selectionValueChanged = (e) => this.onSelectionValueChanged(e);
    this.gridOptions.selection.contextMenuItems = [
      {
        text: this.translocoService.translate('drawingsFeature.newDrawingList.selectContextMenu.all'),
        menuType: 'All'
      },
      {
        text: this.translocoService.translate('drawingsFeature.newDrawingList.selectContextMenu.hasAnnotations'),
        menuType: 'hasAnnotations'
      }
    ];
    this.gridOptions.selection.menuItemClick = (e) => this.onMenuItemClick(e);
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);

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
  }

  onToolbarPreparing(e) {
    const items: [{ location: string; template: string; text?: string; name?: string }] = e.toolbarOptions.items;
    const index = items.findIndex(item => item.name === 'searchPanel');
    items[index].location = 'before';
    items.unshift(
      {
        location: 'after',
        template: 'createAction',
        text: this.translocoService.translate('drawingsFeature.newDrawingList.uploadDrawing')
      });
  }

  onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];
    } else if (updatePropertyName === 'status') {
      this.drawingsFacade.editDrawingStatus(event.key['id'], event.newData[updatePropertyName], event.oldData[updatePropertyName]);
    }
  };

  onRowUpdated = (event) => {
    if (this.newDrawingName) {
      this.drawingsFacade.editDrawingName(event.data.id, this.newDrawingName, this.oldDrawingName);
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
    }
  };

  onEditorPreparing(e: any) {
    if (e.parentType === "dataRow" && e.dataField === "status") {
      e.editorOptions.searchEnabled = false;
    }
  }

 //Emits when a context menu item next to the header checkbox is selected
 onMenuItemClick({itemData: { menuType }}: any): void {
    const grid = this.mepGrid?.dxGrid?.instance;

    switch (menuType){
      case 'All': {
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
  onSelectionValueChanged({value: selectAllChecked}: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onSelectionChanged({selectedRowKeys, component}: any) {
    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
    }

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
}
