import { Component, OnInit, OnDestroy, inject, signal, viewChild, computed, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkEditFacade } from 'libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.facade';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import {
  BulkEditColumnOptions,
  BulkEditGridOptions,
  NumberValidation,
} from 'libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.models';
import { mapExtraColumnsToGridOptions } from '../../utils/extraInfo.utils';
import { getConnectionTypeColumn, setupConnectionTypeEditorOptions } from '../common/bulkedit-connectiontype-helper';
import { ActivatedRoute } from '@angular/router';
import {
  BulkEditFilterProviderService,
  BulkEditApplyService,
  DisplayableViewDistributionBoard,
  ViewDistributionBoardPatch,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ViewDistributionBoard } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { firstValueFrom, Observable } from 'rxjs';
import { filter, skipWhile, take, pairwise } from 'rxjs/operators';
import { validateNumber } from '../common/helper';
import { noOfWays } from '@hcworkspace/electricaldomain/distributionboard/data-access';

type ManualDiversityPhaseField = 'manualDiversityL1' | 'manualDiversityL2' | 'manualDiversityL3';

interface BulkEditDistributionBoardRow extends DisplayableViewDistributionBoard {
  manualDiversityL1?: number | null;
  manualDiversityL2?: number | null;
  manualDiversityL3?: number | null;
}

@Component({
  selector: 'ed-bulkedit-distributionboard',
  imports: [CommonModule, TranslocoDirective, BulkEditGridComponent],
  templateUrl: './bulkedit-distributionboard.component.html',
  styleUrls: ['./bulkedit-distributionboard.component.scss'],
})
export class BulkEditDistributionBoardComponent implements OnInit, OnDestroy {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly route = inject(ActivatedRoute);
  private readonly filterProvider = inject(BulkEditFilterProviderService);
  private readonly applyService = inject(BulkEditApplyService);
  private readonly destroyRef = inject(DestroyRef);

  bulkDistributionBoardsSignal = this.bulkEditFacade.bulkDistributionBoardsSignal;
  bulkDistributionBoardsLoadedSignal = this.bulkEditFacade.bulkDistributionBoardsLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;

  private readonly bulkEditFilterSignal = signal<string[] | undefined>(undefined);

  private readonly columnStrings = {
    noOfWays: this.translocoService.translate('bulkedit.distributionBoard.columns.noOfWays'),
    manualDiversity: this.translocoService.translate('bulkedit.distributionBoard.columns.manualDiversity'),
    manualDiversityL1: this.translocoService.translate('bulkedit.distributionBoard.columns.manualDiversityL1'),
    manualDiversityL2: this.translocoService.translate('bulkedit.distributionBoard.columns.manualDiversityL2'),
    manualDiversityL3: this.translocoService.translate('bulkedit.distributionBoard.columns.manualDiversityL3'),
  } as const;

  // Track selected row keys for multi-edit propagation
  selectedRowKeys = signal<string[]>([]);
  bulkEditGrid = viewChild(BulkEditGridComponent);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() => {
    return this.bulkDistributionBoardsSignal().map((board) => {
      const boardRow = board as BulkEditDistributionBoardRow;

      return {
        id: boardRow.id,
        name: boardRow.name,
        connectionType: boardRow.connectionType,
        connectionTypeDisplay: boardRow.connectionTypeDisplayName ?? '',
        description: boardRow.description,
        noOfWays: boardRow.noOfWays,
        noOfWaysValidation: boardRow.displayableNoOfWays?.validation ?? null,
        manualDiversityL1Available: boardRow.displayableManualDiversity?.l1?.available ?? false,
        manualDiversityL2Available: boardRow.displayableManualDiversity?.l2?.available ?? false,
        manualDiversityL3Available: boardRow.displayableManualDiversity?.l3?.available ?? false,
        manualDiversityL1Validation: boardRow.displayableManualDiversity?.l1?.validation ?? null,
        manualDiversityL2Validation: boardRow.displayableManualDiversity?.l2?.validation ?? null,
        manualDiversityL3Validation: boardRow.displayableManualDiversity?.l3?.validation ?? null,
        manualDiversityL1:
          (boardRow.displayableManualDiversity?.l1?.available ?? false)
            ? (boardRow.manualDiversityL1 ??
              boardRow.diversity?.diversityBreakdownByPhase?.threePhaseOrSinglePhaseA?.manualDiversity ??
              null)
            : null,
        manualDiversityL2:
          (boardRow.displayableManualDiversity?.l2?.available ?? false)
            ? (boardRow.manualDiversityL2 ??
              boardRow.diversity?.diversityBreakdownByPhase?.singlePhaseB?.manualDiversity ??
              null)
            : null,
        manualDiversityL3:
          (boardRow.displayableManualDiversity?.l3?.available ?? false)
            ? (boardRow.manualDiversityL3 ??
              boardRow.diversity?.diversityBreakdownByPhase?.singlePhaseC?.manualDiversity ??
              null)
            : null,
      };
    });
  });

  private extraGridColumns = computed<BulkEditColumnOptions[]>(() =>
    mapExtraColumnsToGridOptions(this.extraColumnsSignal())
  );
  private readonly multiEditColumns = [
    'connectionType',
    'noOfWays',
    'manualDiversityL1',
    'manualDiversityL2',
    'manualDiversityL3',
  ];
  private readonly batchUpdatingDistributionBoards$ = toObservable(
    this.bulkEditFacade.batchUpdateDistributionBoardsSignal
  );
  private readonly distributionBoardRowOptions$ = toObservable(this.bulkEditFacade.distributionBoardRowOptionsSignal);
  private readonly batchApplyingDistributionBoards$ = toObservable(
    this.bulkEditFacade.batchApplyDistributionBoardsSignal
  );
  private readonly baseGridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    columnFixing: {
      enabled: true,
    },
    paging: {
      enabled: true,
    },
    scrolling: {
      showScrollbar: 'never',
    },
    editing: {
      mode: 'cell',
      allowUpdating: true,
    },
    selection: {
      mode: 'multiple',
      showCheckBoxesMode: 'always',
    },
    onRowUpdating: (event: any) => this.onRowUpdating(event),
    onSelectionChanged: (event: any) => this.onSelectionChanged(event),
    onRowClick: (event: any) => this.onRowClick(event),
    onEditingStart: (event: any) => this.onEditingStart(event),
    onEditorPreparing: (event: any) => this.onEditorPreparing(event),
    onCellPrepared: (event: any) => this.onCellPrepared(event),
    columns: [
      //TODO: implement columns width and columns order from left to right
      {
        dataField: 'name',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.name'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
        width: 200,
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.description'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
      },
      getConnectionTypeColumn(this.translocoService.translate('bulkedit.distributionBoard.columns.connectionType')),
      {
        dataField: 'noOfWays',
        caption: this.columnStrings.noOfWays,
        cssClass: 'column-header',
        dataType: 'number',
        validationRules: [
          {
            type: 'custom',
            validationCallback: (options: { data: any; value: any; rule: any }) => {
              if (!options.data?.noOfWaysValidation) return true;
              const validation = options.data?.noOfWaysValidation as NumberValidation | null;
              return validateNumber(
                options.value,
                validation,
                this.columnStrings.noOfWays,
                options.rule,
                this.translocoService
              );
            },
          },
        ],
      },
      {
        caption: this.columnStrings.manualDiversity,
        cssClass: 'column-header manual-diversity-group-header',
        alignment: 'center',
        columns: [
          {
            dataField: 'manualDiversityL1',
            caption: this.columnStrings.manualDiversityL1,
            cssClass: 'column-header manual-diversity-phase-header',
            alignment: 'left',
            dataType: 'number',
            validationRules: [
              {
                type: 'custom',
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  if (!options.data?.manualDiversityL1Available) return true;
                  const validation = options.data?.manualDiversityL1Validation as NumberValidation | null;
                  return validateNumber(
                    options.value,
                    validation,
                    this.columnStrings.manualDiversityL1,
                    options.rule,
                    this.translocoService
                  );
                },
              },
            ],
          },
          {
            dataField: 'manualDiversityL2',
            caption: this.columnStrings.manualDiversityL2,
            cssClass: 'column-header manual-diversity-phase-header',
            alignment: 'left',
            dataType: 'number',
            validationRules: [
              {
                type: 'custom',
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  if (!options.data?.manualDiversityL2Available) return true;
                  const validation = options.data?.manualDiversityL2Validation as NumberValidation | null;
                  return validateNumber(
                    options.value,
                    validation,
                    this.columnStrings.manualDiversityL2,
                    options.rule,
                    this.translocoService
                  );
                },
              },
            ],
          },
          {
            dataField: 'manualDiversityL3',
            caption: this.columnStrings.manualDiversityL3,
            cssClass: 'column-header manual-diversity-phase-header',
            alignment: 'left',
            dataType: 'number',
            validationRules: [
              {
                type: 'custom',
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  if (!options.data?.manualDiversityL3Available) return true;
                  const validation = options.data?.manualDiversityL3Validation as NumberValidation | null;
                  return validateNumber(
                    options.value,
                    validation,
                    this.columnStrings.manualDiversityL3,
                    options.rule,
                    this.translocoService
                  );
                },
              },
            ],
          },
        ],
      },
    ],
  };
  readonly gridOptions = computed<BulkEditGridOptions>(() => {
    const extraCols = this.extraGridColumns();
    const allColumns = [...this.baseGridOptions.columns, ...extraCols];
    return {
      ...this.baseGridOptions,
      columns: allColumns,
    };
  });

  constructor() {
    this.filterProvider.requestFilter('distributionBoard');

    this.filterProvider.filter$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((filter) => {
      this.bulkEditFilterSignal.set(filter?.include as string[] | undefined);

      if (
        this.projectId &&
        this.filterProvider.shouldWaitForFilter &&
        filter !== undefined &&
        !this.isWaitingForFilterSignal()
      ) {
        this.loadBulkDistributionBoards();
      }
    });

    this.batchApplyingDistributionBoards$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => prev === true && curr === false),
        takeUntilDestroyed()
      )
      .subscribe(() => this.bulkEditGrid()?.repaint());

    this.batchUpdatingDistributionBoards$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => prev === true && curr === false),
        takeUntilDestroyed()
      )
      .subscribe(() => this.bulkEditGrid()?.repaint());

    this.repaintOnCompletion(this.batchApplyingDistributionBoards$);
    this.repaintOnCompletion(this.batchUpdatingDistributionBoards$);
  }

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId && !this.filterProvider.shouldWaitForFilter) {
      this.loadBulkDistributionBoards();
    }

    this.applyService.register(() => this.applyDistributionBoardChanges());
  }

  ngOnDestroy(): void {
    this.applyService.unregister();
  }

  private loadBulkDistributionBoards(): void {
    if (this.projectId) {
      this.bulkEditFacade.getBulkDistributionBoards(this.projectId, this.bulkEditFilterSignal());
    }
  }

  readonly gridLocked = computed(() => {
    return (
      this.bulkEditFacade.batchUpdateDistributionBoardsSignal() ||
      this.bulkEditFacade.batchApplyDistributionBoardsSignal()
    );
  });

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchUpdateDistributionBoardsSignal())
      return this.translocoService.translate('bulkedit.window.updatingState');
    if (this.bulkEditFacade.batchApplyDistributionBoardsSignal())
      return this.translocoService.translate('bulkedit.window.applyingState');
    return '';
  });

  /**
   * Creates a simple hash string from the relevant fields of a bulk-edit distribution board row.
   * Used to detect whether the row state has changed since we last fetched options.
   */
  private computeRowStateHash(rowData: Record<string, any>): string {
    // Include only the fields that affect which options the backend returns
    // TODO
    const relevantFields = {
      connectionType: rowData['connectionType'] ?? null,
      noOfWays: rowData['noOfWays'] ?? null,
    };
    return JSON.stringify(relevantFields);
  }

  /**
   * Ensures row options are fetched for the given distribution board row.
   * Deferred via setTimeout to avoid DevExtreme change-detection cycle issues.
   */
  private ensureRowOptionsLoaded(distributionBoardId: string, rowData: any): void {
    const stateHash = this.computeRowStateHash(rowData ?? {});
    const currentState = this.buildViewDistributionBoardFromRow(rowData ?? {});
    setTimeout(() => {
      this.bulkEditFacade.getRowBulkDistributionOptionsWithCurrentState(
        this.projectId,
        distributionBoardId,
        stateHash,
        currentState
      );
    });
  }

  private buildViewDistributionBoardFromRow(rowData: any): ViewDistributionBoard {
    const distributionBoardId = rowData?.id as string;

    // Find the original distribution board from the bulk distribution boards list to get the full ViewDistributionBoard structure
    const originalDistributionBoard = this.bulkDistributionBoardsSignal().find(
      (board) => board.id === distributionBoardId
    );

    const viewDistributionBoard: ViewDistributionBoard = {
      id: distributionBoardId,
      name: rowData['name'] ?? originalDistributionBoard?.name,
      description: rowData['description'] ?? originalDistributionBoard?.description,
      connectionType: rowData['connectionType'] ?? originalDistributionBoard?.connectionType,
      noOfWays: rowData['noOfWays'] ?? originalDistributionBoard?.noOfWays,
    };

    return viewDistributionBoard;
  }

  /**
   * Fires on every selection changed (e.g. selecting a row via the checkbox from the first column)
   *
   * Note: This is blocked when a update/apply batch operation is in progress.
   */

  onSelectionChanged(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const keys = (event.selectedRowKeys ?? []) as string[];
    this.selectedRowKeys.set(keys);
  }

  /**
   * Fires on every row click.
   * In cell-edit mode, DevExtreme suppresses onRowClick when clicking editable cells
   * (the click is consumed by editor activation), so this only fires for non-editable cells.
   * Editable cells are covered by onEditingStart instead.
   *
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  private onRowClick(event: any): void {
    if (event.rowType !== 'data') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const distributionBoardId = event.data?.id as string;
    if (!distributionBoardId) return;

    this.ensureRowOptionsLoaded(distributionBoardId, event.data);
  }

  /**
   * Fires whenever a cell enters edit mode — covers all editable columns
   * (text, number, lookup).
   *
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  private onEditingStart(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const distributionBoardId = event.data?.id as string;
    if (!distributionBoardId) return;

    this.ensureRowOptionsLoaded(distributionBoardId, event.data);
  }

  private onEditorPreparing(event: any): void {
    if (event.parentType !== 'dataRow') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const distributionBoardId = event.row?.data?.id as string | undefined;
    if (!distributionBoardId) return;

    setupConnectionTypeEditorOptions(
      event,
      distributionBoardId,
      () => this.bulkEditFacade.distributionBoardRowOptionsSignal(),
      this.distributionBoardRowOptions$,
      (rowOpt) => rowOpt?.options?.connectionType?.availableOptions
    );

    if (event.dataField === 'manualDiversityL1') {
      const isAvailable = event.row?.data?.manualDiversityL1Available === true;
      if (!isAvailable) {
        event.cancel = true;
      }
      return;
    }

    if (event.dataField === 'manualDiversityL2') {
      const isAvailable = event.row?.data?.manualDiversityL2Available === true;
      if (!isAvailable) {
        event.cancel = true;
      }
      return;
    }

    if (event.dataField === 'manualDiversityL3') {
      const isAvailable = event.row?.data?.manualDiversityL3Available === true;
      if (!isAvailable) {
        event.cancel = true;
      }
    }
  }

  /**
   * Fired for every prepared cell. Applies conditional CSS classes based on row data.
   */
  private onCellPrepared(event: any): void {
    if (event.rowType !== 'data' || !event.data) return;
  }

  /**
   * Fired before a cell edit is committed. Maps grid field changes
   * to a ViewDistributionBoardPatch and calls the batch update endpoint.
   * Also propagates changes to other selected rows if multi-edit applies.
   */
  private onRowUpdating(event: any): void {
    const distributionBoardId = event.key as string;
    if (!distributionBoardId) return;

    const newData = event.newData ?? {};

    const hasManualDiversityChange =
      'manualDiversityL1' in newData || 'manualDiversityL2' in newData || 'manualDiversityL3' in newData;

    if (!('connectionType' in newData) && !('noOfWays' in newData) && !hasManualDiversityChange) return;

    // Step 2. Determine which multi-edit column was changed
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn && selectedKeys.includes(distributionBoardId) && selectedKeys.length > 1;
    const targetIdsCandidate = isMultiEdit ? selectedKeys : [distributionBoardId];
    const targetIds = hasManualDiversityChange
      ? this.resolveTargetIdsForChange(changedMultiEditColumn, targetIdsCandidate)
      : targetIdsCandidate;

    const localChanges: Record<string, any> = {
      ...('manualDiversityL1' in newData ? { manualDiversityL1: newData['manualDiversityL1'] } : {}),
      ...('manualDiversityL2' in newData ? { manualDiversityL2: newData['manualDiversityL2'] } : {}),
      ...('manualDiversityL3' in newData ? { manualDiversityL3: newData['manualDiversityL3'] } : {}),
    };

    // Capture pre-edit states before optimistic local updates.
    const allPreEditViewDistributionBoards = targetIds
      .map((id) => this.bulkDistributionBoardsSignal().find((distributionBoard) => distributionBoard.id === id))
      .map((distributionBoard) => this.stripDisplayProperties(distributionBoard))
      .filter((distributionBoard): distributionBoard is ViewDistributionBoard => distributionBoard !== null);

    // Step 3. Optimistic local updates so the grid reflects the changes immediately.
    for (const id of targetIds) {
      this.bulkEditFacade.updateBulkDistributionBoardRow(id, localChanges);
    }

    // Step 4. Call batch update endpoint with all affected distribution boards.
    const patch: ViewDistributionBoardPatch = {
      ...('connectionType' in newData ? { connectionType: newData.connectionType } : {}),
      ...('noOfWays' in newData ? { noOfWays: newData.noOfWays } : {}),
    };

    if (hasManualDiversityChange) {
      const sourceDistributionBoard = this.bulkDistributionBoardsSignal().find(
        (distributionBoard) => distributionBoard.id === distributionBoardId
      );
      const diversityPatch = this.buildManualDiversityBreakdownPatch(
        sourceDistributionBoard as DisplayableViewDistributionBoard | undefined,
        newData
      );
      if (diversityPatch) {
        patch.diversityBreakdownByPhase = diversityPatch;
      }
    }

    if (allPreEditViewDistributionBoards.length > 0) {
      this.bulkEditFacade.batchUpdateDistributionBoards(this.projectId, allPreEditViewDistributionBoards, patch);
    }
  }

  private resolveTargetIdsForChange(changedColumn: string | undefined, candidateIds: string[]): string[] {
    if (!changedColumn || candidateIds.length === 0) {
      return candidateIds;
    }

    if (changedColumn === 'manualDiversityL1') {
      return candidateIds.filter((id) => this.isManualDiversityAvailable(id, 'manualDiversityL1'));
    }

    if (changedColumn === 'manualDiversityL2') {
      return candidateIds.filter((id) => this.isManualDiversityAvailable(id, 'manualDiversityL2'));
    }

    if (changedColumn === 'manualDiversityL3') {
      return candidateIds.filter((id) => this.isManualDiversityAvailable(id, 'manualDiversityL3'));
    }

    return candidateIds;
  }

  private isManualDiversityAvailable(distributionBoardId: string, phaseField: ManualDiversityPhaseField): boolean {
    const distributionBoard = this.bulkDistributionBoardsSignal().find((board) => board.id === distributionBoardId);
    if (!distributionBoard) {
      return false;
    }

    if (phaseField === 'manualDiversityL1') {
      return distributionBoard.displayableManualDiversity?.l1?.available === true;
    }
    if (phaseField === 'manualDiversityL2') {
      return distributionBoard.displayableManualDiversity?.l2?.available === true;
    }
    return distributionBoard.displayableManualDiversity?.l3?.available === true;
  }

  private buildManualDiversityBreakdownPatch(
    distributionBoard: DisplayableViewDistributionBoard | undefined,
    newData: Record<string, any>
  ): Record<string, any> | null {
    const hasAnyManualChange =
      'manualDiversityL1' in newData || 'manualDiversityL2' in newData || 'manualDiversityL3' in newData;
    if (!hasAnyManualChange || !distributionBoard?.diversity?.diversityBreakdownByPhase) {
      return null;
    }

    return {
      ...('manualDiversityL1' in newData
        ? {
            threePhaseOrSinglePhaseA: {
              manualDiversity: newData['manualDiversityL1'],
            },
          }
        : {}),
      ...('manualDiversityL2' in newData
        ? {
            singlePhaseB: {
              manualDiversity: newData['manualDiversityL2'],
            },
          }
        : {}),
      ...('manualDiversityL3' in newData
        ? {
            singlePhaseC: {
              manualDiversity: newData['manualDiversityL3'],
            },
          }
        : {}),
    };
  }

  private stripDisplayProperties(distributionBoard: any): ViewDistributionBoard | null {
    if (!distributionBoard) return null;

    const {
      connectionTypeDisplayName,
      diversityModeDisplayName,
      diversityBreakdownByPhaseDisplayName,
      demandThresholdDisplayName,
      manualDiversityL1,
      manualDiversityL2,
      manualDiversityL3,
      ...viewDistributionBoard
    } = distributionBoard;

    return viewDistributionBoard as ViewDistributionBoard;
  }

  private async applyDistributionBoardChanges(): Promise<void> {
    const projectId = this.projectId;
    if (!projectId) return;

    if (this.bulkEditFacade.hasValidationErrorsSignal()) {
      return;
    }

    const grid = this.bulkEditGrid()?.gridInstance;
    if (grid?.hasEditData()) {
      try {
        await grid.saveEditData();
        if (this.bulkEditFacade.batchUpdateDistributionBoardsSignal()) {
          await firstValueFrom(
            this.batchUpdatingDistributionBoards$.pipe(
              skipWhile((batchUpdateState) => !batchUpdateState),
              filter((batchUpdateState) => !batchUpdateState),
              take(1)
            )
          );
        }
      } catch (err) {
        throw err;
      }

      if (this.bulkEditFacade.batchUpdateErrorSignal()) {
        console.error(
          'Apply distribution board changes: batch update error',
          this.bulkEditFacade.batchUpdateErrorSignal()
        );
        return;
      }
    }

    const modifiedIds = this.bulkEditFacade.modifiedDistributionBoardIdsSignal();
    if (modifiedIds.length === 0) return;

    const modifiedIdSet = new Set(modifiedIds);
    const proposedStates = this.bulkDistributionBoardsSignal()
      .filter((distributionBoard) => distributionBoard.id != null && modifiedIdSet.has(String(distributionBoard.id)))
      .map((distributionBoard) => this.stripDisplayProperties(distributionBoard))
      .filter((distributionBoard): distributionBoard is ViewDistributionBoard => distributionBoard !== null);

    if (proposedStates.length === 0) return;

    this.bulkEditFacade.batchApplyDistributionBoards(projectId, proposedStates);
  }

  onValidationErrorsChanged(hasErrors: boolean): void {
    this.bulkEditFacade.setValidationErrors(hasErrors);
  }

  private repaintOnCompletion(state$: Observable<boolean>): void {
    state$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => prev === true && curr === false),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.bulkEditGrid()?.repaint());
  }
}
