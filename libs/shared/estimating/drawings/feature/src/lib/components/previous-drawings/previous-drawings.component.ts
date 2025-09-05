import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { RowUpdatedEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-previous-drawings',
  templateUrl: './previous-drawings.component.html',
  styleUrls: ['./previous-drawings.component.scss'],
  standalone: false,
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
  newDrawingNumberText: string;
  oldDrawingNumberText: string;

  private isExportInProgress$ = new BehaviorSubject(false);

  isBusy$ = combineLatest([this.drawingsFacade.busy$, this.isExportInProgress$]).pipe(
    map(([drawingsBusy, isExportInProgress]) => drawingsBusy || isExportInProgress)
  );

  @Input() key: string;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private previousDrawingsGridConfig: PreviousDrawingsGridConfig,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {}

  ngOnInit(): void {
    this.drawings$ = combineLatest([
      this.drawingsFacade.currentActiveAndInactiveDrawings$,
      this.drawingsFacade.convertingDrawings$,
    ]).pipe(map(([all, converting]) => [...all.filter((d) => d.isDigitalDrawing), ...(converting as Drawing[])]));

    this.drawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawings) => {
      const previousDrawings = [...drawings];
      this.previousDrawings = previousDrawings.filter((d) => d.activeVersionId === this.key);
      this.previousDrawings = this.previousDrawings.map((drawing) => {
        //This is to fix an error on editing: 'name is a readonly property on an object'.
        const previousDrawing = { ...drawing } as Drawing;
        return previousDrawing;
      });
      this.configureGridOptions();
    });
  }

  private configureGridOptions() {
    this.gridOptions = { ...this.previousDrawingsGridConfig.getGridOptions() };
    this.gridOptions.dataSource = this.previousDrawings;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'single';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.showBorders = false;
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
  }

  onRowUpdating = (event: RowUpdatingEvent<Drawing, string>) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];

      if (!this.newDrawingNumberText) {
        this.newDrawingNumberText = event.oldData.numberText;
        this.oldDrawingNumberText = event.oldData.numberText;
      }
    } else if (updatePropertyName === 'numberText') {
      this.newDrawingNumberText = event.newData[updatePropertyName];
      this.oldDrawingNumberText = event.oldData[updatePropertyName];

      if (!this.newDrawingName) {
        this.newDrawingName = event.oldData.name;
        this.oldDrawingName = event.oldData.name;
      }
    } else if (updatePropertyName === 'versionText') {
      this.newDrawingVersionText = event.newData[updatePropertyName];
      this.oldDrawingVersionText = event.oldData[updatePropertyName];
    }
  };

  onRowUpdated = (event: RowUpdatedEvent<Drawing, string>) => {
    if (this.newDrawingName !== this.oldDrawingName || this.newDrawingNumberText != this.oldDrawingNumberText) {
      this.drawingsFacade.editDrawingNameAndNumber(
        event.data.id,
        this.newDrawingName,
        this.oldDrawingName,
        this.newDrawingNumberText,
        this.oldDrawingNumberText
      );
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
      this.newDrawingNumberText = undefined;
      this.oldDrawingNumberText = undefined;
    } else if (this.newDrawingVersionText !== this.oldDrawingVersionText) {
      this.drawingsFacade.editDrawingVersionText(event.data.id, this.newDrawingVersionText, this.oldDrawingVersionText);
      this.newDrawingVersionText = undefined;
      this.oldDrawingVersionText = undefined;
    }
  };

  onEditorPreparing({ parentType, editorOptions, row, dataField }: any) {
    if (parentType === 'dataRow' && row.data?.isConverting) {
      editorOptions.disabled = true;
    } else if (parentType === 'dataRow' && dataField === 'name') {
      editorOptions.maxLength = 250;
    }
  }

  onCellClick(e) {
    if (e.rowType === 'data' && e.row.data?.isConverting) return;
    if (e.rowType === 'data' && e.column.dataField === 'downloadPreviousVersion') {
      this.downloadPreviousVersion(e.data);
    }
  }

  downloadPreviousVersion(cellData): void {
    let selectedDrawingIds: string[] = [];
    selectedDrawingIds.push(cellData.id);

    this.isExportInProgress$.next(true);
    this.sharedGraphicalTakeoffApi
      .exportDrawings(selectedDrawingIds, cellData.name)
      .catch((err) => {
        console.error(err);
        this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
      })
      .then(() => {
        this.isExportInProgress$.next(false);
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
