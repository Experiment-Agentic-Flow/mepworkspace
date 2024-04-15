import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import ScrollView from 'devextreme/ui/scroll_view';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, map, take, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { featureScopeName } from '../../transloco.scope';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';
import { AddDrawingsMode } from '../drawing-grid/drawing-grid.component';

@Component({
  selector: 'mep-previous-drawings',
  templateUrl: './previous-drawings.component.html',
  styleUrls: ['./previous-drawings.component.scss'],
})
export class PreviousDrawingsComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  AddDrawingMode = AddDrawingsMode;
  private unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  drawings: Drawing[];
  disableDeleteDrawing$ = new BehaviorSubject(true);
  newDrawingName: string;
  oldDrawingName: string;
  scalesData: Array<Scale> = [];
  scalesMenuData;
  scaleMultiplier = null;
  selectAll = false;
  userId: string = undefined;
  selectedEstimateId: string;
  selectedEstimateName: string;
  currentOrDefaultSortOrder: { sortBy: string; sortOrder: 'asc' | 'desc' } = undefined;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private previousDrawingsGridConfig: PreviousDrawingsGridConfig,
    private scalesService: ScalesService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private readonly stateService: StateService,
    private dialogService: MepDialogService,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    this.drawings$ = combineLatest([
      this.drawingsFacade.currentDrawings$,
      this.drawingsFacade.convertingDrawings$,
    ]).pipe(
      map(([all, converting]) => [
        ...all.filter((d) => d.isDigitalDrawing || (!d.imagePath && !d.pngPath)),
        ...(converting as Drawing[]),
      ])
    );

    this.drawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawings) => {
      this.drawings = drawings;
      this.configureGridOptions();
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.previousDrawingsGridConfig.getGridOptions();
    this.gridOptions.dataSource = this.drawings;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    

    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
    this.gridOptions.showColumnHeaders = false;

    this.gridOptions.onContentReady = ({ component }) => this.setSortingOrderInState(component);
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
  }

  getScalesData(drawing) {
    if (drawing?.hasAnnotations && drawing?.scale?.scaleType !== ScaleType.NoScale) {
      return this.scalesData.filter((x) => x.scaleType !== ScaleType.NoScale);
    }
    return this.scalesData;
  }

  onCellClick(e: any) {
    if (e.rowType === 'data' && e.row.data?.isConverting) return;
    if (e.rowType === 'data' && e.column.dataField === 'thumbnailPath') {
      this.drawingsFacade.selectDrawing(e.key);
      this.router.navigate(['/graphical-takeoff']);
    }
  }

  onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];
    }
  };

  onRowUpdated = (event) => {
    if (this.newDrawingName) {
      this.drawingsFacade.editDrawingName(event.data.id, this.newDrawingName, this.oldDrawingName);
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
    }
  };

  onOptionChanged(e) {
    if (e?.name === 'editing') {
      if (e.value?.length === 1 && e.value[0].data?.status) {
        this.drawingsFacade.editDrawingStatus(e.value[0].key, e.value[0].data.status, e.previousValue[0]?.data.status);
      }
    }
  }

  private onEditorPreparing({ parentType, editorOptions, row, dataField, disabled }: any) {
    if (parentType === 'dataRow' && row.data?.isConverting) {
      editorOptions.disabled = true;
    }
    if (parentType === 'dataRow' && dataField === 'status') {
      editorOptions.searchEnabled = false;
      editorOptions.placeholder = this.translocoService.translate(
        `${featureScopeName}.newDrawingList.drawingStatus.none`
      );
    } else if (parentType === 'dataRow' && dataField === 'scaleId') {
      const scalesData = this.getScalesData(row.data);
      editorOptions.searchEnabled = false;
      const orphanedScale = this.scalesData.find((drawing) => drawing.id === row.data?.scaleId);

      if (
        (row.data?.scale?.scaleType === ScaleType.NoScale && row.data?.hasAnnotations) ||
        (!row.data?.imagePath && !row.data?.pngPath)
      ) {
        editorOptions.disabled = true;
      } else if (row.data?.scale && row.data?.scaleId !== NOT_SET_SCALE_ID && !orphanedScale) {
        editorOptions.dataSource = [row.data?.scale, ...scalesData];
      } else {
        editorOptions.dataSource = scalesData;
      }

      editorOptions.placeholder = this.translocoService.translate(`${featureScopeName}.newDrawingList.noScaleSelected`);
    } else if (parentType === 'dataRow' && dataField === 'name') {
      editorOptions.maxLength = 250;
    }
  }

  setSortingOrderInState(component) {
    // const state = component.state();
    // const col = state.columns.find((c) => c.sortOrder);
    // const { sortBy, sortOrder } = this.currentOrDefaultSortOrder;
    // if (sortBy !== col.name || sortOrder !== col.sortOrder) {
    //   this.currentOrDefaultSortOrder = {
    //     sortBy: col.name,
    //     sortOrder: col.sortOrder,
    //   };
    //   if (col.sortIndex === 0) {
    //     this.drawingsFacade.sortDrawings(col.name, col.sortOrder);
    //   }
    // }
  }
  
}
