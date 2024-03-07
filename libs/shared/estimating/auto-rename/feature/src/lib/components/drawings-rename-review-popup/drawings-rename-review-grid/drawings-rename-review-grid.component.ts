import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { catchError, map, switchMap, takeUntil } from 'rxjs/operators';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import dxDataGrid, { EditorPreparingEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
import dxCheckBox, { InitializedEvent, ValueChangedEvent } from 'devextreme/ui/check_box';
import { AbstractControl, ValidationErrors } from '@angular/forms';

import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { EstimatesApi} from '@hcworkspace/shared/estimating/estimates/api';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';

import { DrawingsRenameReviewGridColumnDefinition } from './configuration/drawings-rename-review-grid-column-definition';
import { DrawingsRenameReviewGridConfig } from './configuration/drawings-rename-review-grid.config';
import { DrawingsRenameReviewGridExtensionMethods } from './configuration/drawing-rename-review-grid-extension-methods';
import * as cloneDeep from 'lodash/cloneDeep';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';


@Component({
  selector: 'mep-drawings-rename-review-grid',
  templateUrl: './drawings-rename-review-grid.component.html',
  styleUrls: ['./drawings-rename-review-grid.component.scss'],
  providers: [DrawingsRenameReviewGridConfig, DrawingsRenameReviewGridColumnDefinition],
})
export class DrawingsRenameReviewGridComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  selectAllCheckBox!: dxCheckBox;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  private checkBoxUpdating = false;
  private estimateId: string;
  private currentEditedCell: DrawingRename;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private gridConfig: DrawingsRenameReviewGridConfig,
    private drawingsRenameReviewPopupFacade: DrawingsRenameReviewPopupFacade,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();

    this.drawingsRenameReviewPopupFacade.renameDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((renameDrawings) => {
        let cloneRenameDrawings = cloneDeep(renameDrawings);
        this.gridOptions.dataSource = cloneRenameDrawings;
      });

    this.drawingsRenameReviewPopupFacade.selectedRenameDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedRenameDrawings) => {
        this.gridOptions.selectedRowKeys = selectedRenameDrawings.map(
          (selectedRenameDrawing) => selectedRenameDrawing.id
        );
      });

    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimateId) => {
      this.estimateId = estimateId;
    });
  }

  private onEditorStart(e: { data: DrawingRename }) {
    this.currentEditedCell = e.data;
  }

  //#region Conditional Row Selection Referred from: https://github.com/DevExpress-Examples/devextreme-datagrid-disable-selecting-certain-rows/blob/23.1.3%2B/Angular/src/app/app.component.ts
  private isSelectable(item: DrawingRename) {
    return !!item.extractedDrawingName;
  }

  private isSelectAll = (dataGrid: dxDataGrid) => {
    const selectableItems = (this.gridOptions.dataSource as DrawingRename[]).filter(this.isSelectable);
    const selectedRowKeys = dataGrid.option('selectedRowKeys');

    if (!selectedRowKeys?.length) {
      return false;
    }
    return selectedRowKeys.length >= selectableItems.length ? true : undefined;
  };

  private onEditorPreparing(
    e: EditorPreparingEvent<DrawingRename, string> & {
      type?: string;
    }
  ) {
    if (e.type !== 'selection') {
      return;
    }

    if (e.parentType === 'dataRow' && e.row && !this.isSelectable(e.row.data)) {
      e.editorOptions.disabled = true;
    }

    if (e.parentType === 'headerRow') {
      const dataGrid = e.component;
      e.editorOptions.value = this.isSelectAll(dataGrid);
      e.editorOptions.onInitialized = (e: InitializedEvent) => {
        if (e.component) {
          this.selectAllCheckBox = e.component;
        }
      };
      e.editorOptions.onValueChanged = (e: ValueChangedEvent) => {
        if (!e.event) {
          if (e.previousValue && !this.checkBoxUpdating) {
            e.component.option('value', e.previousValue);
          }
          return;
        }

        if (this.isSelectAll(dataGrid) === e.value) {
          return;
        }

        e.value ? dataGrid.selectAll() : dataGrid.deselectAll();
        e.event.preventDefault();
      };
    }
  }

  private onSelectionChanged(e: SelectionChangedEvent<DrawingRename, string>) {
    const deselectRowKeys: string[] = [];
    const dataGrid = e.component;
    e.selectedRowsData.forEach((item) => {
      if (!this.isSelectable(item)) {
        deselectRowKeys.push(dataGrid.keyOf(item));
      }
    });
    if (deselectRowKeys.length) {
      dataGrid.deselectRows(deselectRowKeys);
    }
    this.checkBoxUpdating = true;
    this.selectAllCheckBox.option('value', this.isSelectAll(dataGrid));
    this.checkBoxUpdating = false;
    const selectedRowsData = cloneDeep(dataGrid.getSelectedRowsData());
    this.drawingsRenameReviewPopupFacade.renameDrawingsSelected(selectedRowsData);
  }
  //#endregion

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.extensionMethods = createExtensionMethods(<DrawingsRenameReviewGridExtensionMethods>{
      checkIfNameIsUnique: this.uniqueNameValidator.bind(this),
      saveNewDrawingName: this.saveNewDrawingName.bind(this),
    });
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.height = '100%';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.onEditorPreparing = this.onEditorPreparing.bind(this);
    this.gridOptions.onEditingStart = this.onEditorStart.bind(this);
    this.gridOptions.onSelectionChanged = this.onSelectionChanged.bind(this);
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = true;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.showColumnLines = false;
  }

  saveNewDrawingName(cell: any, newValue: string) {
    this.mepGrid.dxGrid.instance.cellValue(cell.rowIndex, 'extractedDrawingName', newValue);
    this.drawingsRenameReviewPopupFacade.drawingNameOverwritten(cell.data, newValue);
  }

  uniqueNameValidator = (control: AbstractControl): Observable<ValidationErrors | null> => {
    return combineLatest([
      this.checkIfNameExistsInAutoRenameResult(control.value),
      this.checkIfNameExistsInEstimate(control.value),
    ]).pipe(
      map(([nameExistsInAutoRenameResult, nameExistsInEstimate]) => {
        return nameExistsInAutoRenameResult || nameExistsInEstimate ? { nameExists: true } : null;
      }),
      catchError(() => of(null))
    );
  };

  private checkIfNameExistsInAutoRenameResult(name: string): Observable<boolean> {
    return this.drawingsRenameReviewPopupFacade.renameDrawings$.pipe(
      switchMap((renameDrawings: DrawingRename[]) => {
        const renameDrawingsWithoutCurrentEditedCell = renameDrawings.filter(
          (renameDrawing) => renameDrawing.id !== this.currentEditedCell.id
        );
        const found = renameDrawingsWithoutCurrentEditedCell.find(
          (renameDrawing) => renameDrawing.extractedDrawingName === name
        );
        return found ? of(true) : of(false);
      })
    );
  }

  private checkIfNameExistsInEstimate(name: string): Observable<boolean> {
    return this.drawingsApi.checkDrawingNameExists(this.estimateId, name);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
