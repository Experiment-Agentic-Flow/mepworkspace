import { Component, OnInit } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { NewDrawingListGridConfig } from './configuration/new-drawing-list-grid.config';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingsFacade, Drawing } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-new-drawing-list',
  templateUrl: './new-drawing-list.component.html',
  styleUrls: ['./new-drawing-list.component.scss']
})
export class NewDrawingListComponent implements OnInit {
  alive = true;
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  newDrawingName: string;
  oldDrawingName: string;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private newDrawingsListGridConfig: NewDrawingListGridConfig,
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
      map(allDrawings => {
        return allDrawings.map(drawing => {
          return {
            ...drawing,
            hasAnnotation: '',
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
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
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

  private onEditorPreparing(e: any) {
    if (e.parentType === "dataRow" && e.dataField === "status") {
      e.editorOptions.searchEnabled = false;
    }
  }
  onCellClick(e: any) {
    if (e.rowType === "data" && e.column.dataField === "thumbnailPath") {
      // this.drawingsFacade.selectDrawing(e.key['id']);
      this.router.navigate(['/graphical-takeoff'], { state:{ id:e.key['id'],  waitForResolver: true} });
    }
  }
}
