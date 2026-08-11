import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import dxCheckBox, { InitializedEvent, ValueChangedEvent } from 'devextreme/ui/check_box';
import dxDataGrid, { EditorPreparingEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { catchError, map, switchMap, take, takeUntil } from 'rxjs/operators';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { cloneDeep } from 'lodash';
import { DrawingsRenameReviewGridExtensionMethods } from './configuration/drawing-rename-review-grid-extension-methods';
import { DrawingsRenameReviewGridColumnDefinition } from './configuration/drawings-rename-review-grid-column-definition';
import { DrawingsRenameReviewGridConfig } from './configuration/drawings-rename-review-grid.config';

@Component({
  selector: 'mep-drawings-rename-review-grid',
  templateUrl: './drawings-rename-review-grid.component.html',
  styleUrls: ['./drawings-rename-review-grid.component.scss'],
  providers: [DrawingsRenameReviewGridConfig, DrawingsRenameReviewGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingsRenameReviewGridComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  selectAllCheckBox!: dxCheckBox;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  private checkBoxUpdating = false;
  private currentEditedCell: DrawingRename;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private gridConfig: DrawingsRenameReviewGridConfig,
    private drawingsRenameReviewPopupFacade: DrawingsRenameReviewPopupFacade,
    private drawingsApi: DrawingsApi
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
  }

  private onEditingStart(e: { data: DrawingRename }) {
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
      checkIfNameAndNumberIsUnique: this.uniqueDrawingNameAndNumberValidator.bind(this),
      saveNewDrawingNameAndNumber: this.saveNewDrawingNameAndNumber.bind(this),
    });
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.height = '100%';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.onEditorPreparing = this.onEditorPreparing.bind(this);
    this.gridOptions.onEditingStart = this.onEditingStart.bind(this);
    this.gridOptions.onSelectionChanged = this.onSelectionChanged.bind(this);
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = true;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.showColumnLines = false;
  }

  saveNewDrawingNameAndNumber(cell: any, newDrawingName: string, newNumberText: string) {
    this.mepGrid.dxGrid.instance.cellValue(cell.rowIndex, 'extractedDrawingName', newDrawingName);
    this.mepGrid.dxGrid.instance.cellValue(cell.rowIndex, 'extractedNumberText', newNumberText);
    this.drawingsRenameReviewPopupFacade.drawingNameAndNumberOverwritten(cell.data, newDrawingName, newNumberText);
  }

  uniqueDrawingNameAndNumberValidator = (
    drawingNameControl: AbstractControl,
    drawingNumberControl: AbstractControl
  ): Observable<ValidationErrors | null> => {
    const drawingName = drawingNameControl.value?.trim();
    const drawingNumber = drawingNumberControl.value?.trim();

    return combineLatest([
      this.checkIfNameAndNumberExistsInAutoRenameResult(drawingName, drawingNumber),
      this.checkIfNameAndNumberExistsInEstimate(drawingName, drawingNumber),
    ]).pipe(
      map(([nameExistsInAutoRenameResult, nameExistsInEstimate]) => {
        return nameExistsInAutoRenameResult || nameExistsInEstimate ? { duplicateNameAndNumber: true } : null;
      }),
      catchError(() => of(null))
    );
  };

  private checkIfNameAndNumberExistsInAutoRenameResult(name: string, number: string): Observable<boolean> {
    const drawingNameAndNumberToCheck = number ? `${number} - ${name}` : name;

    return this.drawingsRenameReviewPopupFacade.renameDrawings$.pipe(
      switchMap((renameDrawings: DrawingRename[]) => {
        const renameDrawingsWithoutCurrentEditedCell = renameDrawings.filter(
          (renameDrawing) => renameDrawing.id !== this.currentEditedCell.id
        );
        const found = renameDrawingsWithoutCurrentEditedCell.find((rd) => {
          const renamedDrawingNameAndNumber = rd.extractedNumberText
            ? `${rd.extractedNumberText} - ${rd.extractedDrawingName}`
            : rd.extractedDrawingName;

          return renamedDrawingNameAndNumber === drawingNameAndNumberToCheck;
        });
        return found ? of(true) : of(false);
      })
    );
  }

  private checkIfNameAndNumberExistsInEstimate(name: string, numberText: string): Observable<boolean> {
    const normalizedName = this.normalizeInputValue(name);
    const normalizedNumberText = this.normalizeInputValue(numberText);

    return this.drawingsApi.allActiveAndInactiveDrawings$.pipe(
      take(1),
      map((drawings) => {
        return drawings.some((drawing) => {
          return (
            drawing.id !== this.currentEditedCell.id &&
            this.normalizeInputValue(drawing.name) === normalizedName &&
            this.normalizeInputValue(drawing.numberText) === normalizedNumberText
          );
        });
      })
    );
  }

  private normalizeInputValue(value?: string) {
    return value?.trim() ?? '';
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
