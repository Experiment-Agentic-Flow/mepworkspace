import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { RowUpdatedEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';

@Component({
  selector: 'mep-previous-drawings',
  templateUrl: './previous-drawings.component.html',
  styleUrls: ['./previous-drawings.component.scss'],
})
export class PreviousDrawingsComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  private previousDrawings: Drawing[];
  newDrawingName: string;
  oldDrawingName: string;
  newDrawingVersionText: string;
  oldDrawingVersionText: string;  

  @Input() key: string;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private previousDrawingsGridConfig: PreviousDrawingsGridConfig,
  ) {
  }

  ngOnInit(): void {
    this.drawings$ = combineLatest([
      this.drawingsFacade.currentActiveAndInactiveDrawings$,
      this.drawingsFacade.convertingDrawings$,
    ]).pipe(
      map(([all, converting]) => [
        ...all.filter((d) => d.isDigitalDrawing),
        ...(converting as Drawing[]),
      ])
    );

    this.drawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawings) => {
      const previousDrawings = [...drawings]
      this.previousDrawings = previousDrawings.filter((d) => d.activeVersionId === this.key);
      this.previousDrawings = this.previousDrawings.map(drawing => { 
        const previousDrawing = { ...drawing } as PreviousDrawing; 
        //This is to fix an error on editing: 'name is a readonly property on an object'.
        previousDrawing.name1  = drawing.name;
  
        return previousDrawing;
      });
      this.configureGridOptions();
    });
  }

  private configureGridOptions() {
    this.gridOptions = {...this.previousDrawingsGridConfig.getGridOptions()};
    this.gridOptions.dataSource = this.previousDrawings;
    this.gridOptions.editing.mode = 'cell';    
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.showBorders = false;
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
  }

  onRowUpdating = (event: RowUpdatingEvent<Drawing, string>) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];
    } else if (updatePropertyName === 'versionText') {
      this.newDrawingVersionText = event.newData[updatePropertyName];
      this.oldDrawingVersionText = event.oldData[updatePropertyName];
    }
  };

  onRowUpdated = (event: RowUpdatedEvent<Drawing, string>) => {
    if (this.newDrawingName) {
      this.drawingsFacade.editDrawingName(event.data.id, this.newDrawingName, this.oldDrawingName);
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
    } else if (this.newDrawingVersionText != this.oldDrawingVersionText) {
      this.drawingsFacade.editDrawingVersionText(event.data.id, this.newDrawingVersionText, this.oldDrawingVersionText);
      this.newDrawingVersionText = undefined;
      this.oldDrawingVersionText = undefined;
    }
  };

  private onEditorPreparing({ parentType, editorOptions, row, dataField }: any) {
    if (parentType === 'dataRow' && row.data?.isConverting) {
      editorOptions.disabled = true;
    } else if (parentType === 'dataRow' && dataField === 'name') {
      editorOptions.maxLength = 250;
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
  
}
export interface PreviousDrawing extends Drawing {
  name1: string;
}

