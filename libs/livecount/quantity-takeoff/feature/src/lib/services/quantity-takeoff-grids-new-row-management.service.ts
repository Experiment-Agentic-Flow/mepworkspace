import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConnectFileItem, QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import dxDataGrid, { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { Guid } from 'guid-typescript';
import { filter, Subject, withLatestFrom } from 'rxjs';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { QuantityTakeoffAnnotationLinkingInfo } from '../models/quantity-takeoff-annotation-linking-info.model';
import { QuantityTakeoffFieldAnnotationInfo } from '../models/quantity-takeoff-field-annotation-info.model';
import { effect, Injectable } from '@angular/core';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { QuantityTakeoffGridsCoordinatorService } from './quantity-takeoff-grids-coordinator.service';
import { AddTakeoffWorkflow } from '../models/add-takeoff-workflow.enum';

/**
 * Manages the data and validation for a single new row being added to the takeoff grids.
 * Handles all row-level business logic including quantity cells, annotations, and validation.
 *
 * Responsibilities:
 * - Store new row data state
 * - Validate row data (required fields, business rules)
 * - Manage quantity cell changes
 * - Manage annotation link changes
 * - Execute commit/cancel operations
 * - Transform data for API submission
 */
@Injectable()
export class QuantityTakeoffGridsNewRowManagementService {
  private newRowGridInstance: dxDataGrid;
  private isNewRowValidSubject = new Subject<boolean>();
  private currentAnnotationLinkingInfo: QuantityTakeoffAnnotationLinkingInfo;

  private selectedDrawing: Drawing;
  private annotationGroups: AnnotationGroup[] = [];

  readonly isNewRowValid$ = this.isNewRowValidSubject.asObservable();

  constructor(
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private drawingsApi: DrawingsApi,
    private annotationsApi: AnnotationsApi,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffGridsCoordinatorService: QuantityTakeoffGridsCoordinatorService
  ) {
    this.initializeAnnotationWorkflowSubscriptions();

    this.quantityTakeoffManagerFacade.show3DView$
      .pipe(
        withLatestFrom(this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$),
        filter(([_, activeWorkflow]) => activeWorkflow !== AddTakeoffWorkflow.None),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.newRowGridInstance.repaintRows([0]); // Repaint only the new row
      });
  }

  setNewRowGridInstance(gridInstance: dxDataGrid) {
    this.newRowGridInstance = gridInstance;
  }

  validateNewRow(e: EditorPreparingEvent) {
    if (e.parentType === 'dataRow' && !e.row.data.id) {
      this.validateNewRowData(e.row.data);

      const defaultValueChangeHandler = e.editorOptions.onValueChanged;
      e.editorOptions.onValueChanged = (args) => {
        defaultValueChangeHandler(args);

        this.validateNewRowData(e.row.data);
      };
    }
  }

  private validateNewRowData(rowData: Partial<ConnectFileItem>) {
    this.isNewRowValidSubject.next(!!rowData?.itemDescription && rowData.itemDescription.trim().length > 0);
  }

  linkAnnotationToField(fieldName: string, quantityAnnotationType: QuantityAnnotationType) {
    this.removeNewRowPendingAnnotationCellData();
    this.initializeFieldForLinkAnnotation(fieldName, quantityAnnotationType);

    const annotationGroupType = this.getAnnotationGroupTypeFromQuantityAnnotationType(
      this.currentAnnotationLinkingInfo.quantityAnnotationType
    );

    if (annotationGroupType) {
      this.sharedGraphicalTakeoffApi.startTakeoff({
        takeoffId: this.currentAnnotationLinkingInfo.quantityTakeoffId,
        itemDescription: undefined,
        annotationGroupType,
        isLinkToEstimatingStep: false,
        presentation: 'secondary',
      });
    }
  }

  private getAnnotationGroupTypeFromQuantityAnnotationType(annotationType: QuantityAnnotationType) {
    switch (annotationType) {
      case 'count': {
        return AnnotationGroupType.manualCountTakeoff;
      }
      case 'length': {
        return AnnotationGroupType.lengthTakeoff;
      }
      case 'area': {
        return AnnotationGroupType.areaTakeoff;
      }
    }
  }

  removeLinkedAnnotationFromField(fieldName: string, annotationId: string) {
    this.annotationGroups = this.annotationGroups.filter((group) => group.id !== annotationId);
    this.annotationsApi.discardPendingAnnotationGroups([annotationId]);

    this.updateOrRemoveNewRowQuantityCellAnnotationInfo(fieldName, 'remove');
  }

  commitNewRowChanges() {
    this.removeNewRowPendingAnnotationCellData();
    this.sharedGraphicalTakeoffApi.cancelRun(true);

    if (this.annotationGroups.length > 0) {
      this.annotationsApi.discardPendingAnnotationGroups(this.annotationGroups.map((group) => group.id));
      this.annotationsApi.persistGroups({
        groupsToSave: this.annotationGroups,
        groupIdsToDelete: [],
      } as AnnotationGroupPersistenceData);

      // Clear the annotation groups after persisting
      this.annotationGroups = [];
    }

    this.newRowGridInstance.saveEditData();
  }

  cancelNewRowChanges() {
    this.sharedGraphicalTakeoffApi.cancelRun(true);

    if (this.annotationGroups.length > 0) {
      this.annotationsApi.discardPendingAnnotationGroups(this.annotationGroups.map((group) => group.id));
      this.annotationGroups = [];
    }

    this.newRowGridInstance.cancelEditData();
  }

  private extractInsertedRowData(): Partial<ConnectFileItem> {
    // Find the inserted row (DevExtreme keeps inserted rows in editData)
    const editingChanges = this.newRowGridInstance.option('editing')?.changes;
    const insertedRow = editingChanges.find((e) => e.type === 'insert');
    return insertedRow.data;
  }

  private initializeFieldForLinkAnnotation(fieldName: string, quantityAnnotationType: QuantityAnnotationType) {
    this.currentAnnotationLinkingInfo = {
      quantityTakeoffId: Guid.create().toString(),
      fieldName: fieldName,
      quantityAnnotationType: quantityAnnotationType,
    };

    this.updateOrRemoveNewRowQuantityCellAnnotationInfo(this.currentAnnotationLinkingInfo.fieldName, 'update', {
      quantityTakeoffId: this.currentAnnotationLinkingInfo.quantityTakeoffId,
      pendingAnnotation: true,
      value: null,
    });
  }

  private updateOrRemoveNewRowQuantityCellAnnotationInfo(
    fieldName,
    operation: 'update' | 'remove',
    annotationInfo: Partial<QuantityTakeoffFieldAnnotationInfo> = {}
  ): void {
    const newRowData = this.extractInsertedRowData();

    if (newRowData) {
      if (operation === 'remove') {
        delete newRowData[fieldName];
      } else {
        const activeQuantityCellData = newRowData[fieldName] || {};

        newRowData[fieldName] = {
          ...activeQuantityCellData,
          ...annotationInfo,
        };

        if (!!newRowData[fieldName].annotationId) {
          newRowData[fieldName].hasAnnotation = true;
        }
      }

      this.newRowGridInstance.repaintRows([0]); // Repaint only the new row
    }
  }

  private removeNewRowPendingAnnotationCellData() {
    const newRowData = this.extractInsertedRowData();

    if (!!newRowData) {
      Object.keys(newRowData).forEach((fieldName) => {
        const cellData = newRowData[fieldName];

        if (!!cellData?.pendingAnnotation) {
          delete newRowData[fieldName];
        }
      });

      this.newRowGridInstance.repaintRows([0]); // Repaint only the new row
    }
  }

  private initializeAnnotationWorkflowSubscriptions() {
    this.setupQuantityUpdateEffect();

    this.drawingsApi.selectedDrawing$
      .pipe(withLatestFrom(this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$), takeUntilDestroyed())
      .subscribe(([drawing, workflow]) => {
        const previousSelectedDrawingId = this.selectedDrawing?.id;
        const previousSelectedDrawingScaleId = this.selectedDrawing?.scaleId;

        this.selectedDrawing = drawing;

        // Workaround: Clear pending annotations only when drawing changes or scale changes from a valid value.
        // Do not clear when scale is initially set (e.g., from 'Not Set' to a specific scale ID) on first annotation click,
        // as the canvas has not yet canceled the annotation drawing at this point.
        if (
          workflow !== AddTakeoffWorkflow.None &&
          (previousSelectedDrawingId !== drawing.id ||
            (!!previousSelectedDrawingScaleId &&
              previousSelectedDrawingScaleId !== 'Not Set' &&
              previousSelectedDrawingScaleId !== drawing.scaleId))
        ) {
          this.removeNewRowPendingAnnotationCellData();
        }
      });

    this.sharedGraphicalTakeoffApi.cancelRunSuccess$
      .pipe(
        withLatestFrom(this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$),
        filter(
          ([data, workflow]) =>
            workflow !== AddTakeoffWorkflow.None &&
            (data.isExternal === false || (data.isExternal === undefined && !!data.groupId))
        ),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.removeNewRowPendingAnnotationCellData();
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(
        withLatestFrom(this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$),
        filter(([_, workflow]) => workflow !== AddTakeoffWorkflow.None),
        takeUntilDestroyed()
      )
      .subscribe(([data, _]) => {
        const groupToSave = data.groupsToSave[0];

        this.annotationGroups.push(groupToSave);
        this.annotationsApi.setPendingAnnotationGroups([groupToSave]);

        const annotationInfo = {
          annotationId: groupToSave.id,
          pendingAnnotation: false,
          drawingId: groupToSave.drawingId,
        } as QuantityTakeoffFieldAnnotationInfo;

        if (this.currentAnnotationLinkingInfo.quantityAnnotationType === 'area') {
          annotationInfo.value = groupToSave.annotations[0][this.currentAnnotationLinkingInfo.quantityAnnotationType];
        }

        this.updateOrRemoveNewRowQuantityCellAnnotationInfo(
          this.currentAnnotationLinkingInfo.fieldName,
          'update',
          annotationInfo
        );
        // Reset the current annotation group in the annotations API
        this.annotationsApi.resetCurrentAnnotationGroup();
        this.sharedGraphicalTakeoffApi.cancelRun(true);
        this.currentAnnotationLinkingInfo = null;
      });
  }

  private setupQuantityUpdateEffect(): void {
    effect(() => {
      const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();

      // NOTE: Angular effects only track (subscribe to) signals that are read
      // during the effect's execution. Therefore the desired signal
      // (here `this.sharedGraphicalTakeoffApi.takeoffInProgressQty()`) must be
      // accessed at least once inside this effect so the reactive system will
      // subscribe to its changes. If `currentAnnotationLinkingInfo` is null on
      // the effect's initial run, the early return below prevents the signal
      // from being read and the effect will not receive future signal updates.
      // To avoid this, initialize `currentAnnotationLinkingInfo` before this
      // effect runs or ensure the signal is read unconditionally so the effect
      // can track its changes even when linking info is not yet available.
      if (!this.currentAnnotationLinkingInfo) {
        return;
      }

      // Determine which quantity value to update based on annotation type
      const quantity = this.getQuantityUpdateFromProgress(qty);

      if (quantity) {
        this.updateOrRemoveNewRowQuantityCellAnnotationInfo(this.currentAnnotationLinkingInfo.fieldName, 'update', {
          value: quantity,
        });
      }
    });
  }

  private getQuantityUpdateFromProgress(qty: Quantities): number {
    switch (this.currentAnnotationLinkingInfo.quantityAnnotationType) {
      case QuantityAnnotationType.count:
        return qty.countedCount;

      case QuantityAnnotationType.length:
        return qty.countedLength;

      default:
        return null;
    }
  }
}
