import { Component, OnInit, OnDestroy, inject, signal, viewChild, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkEditFacade } from 'libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.facade';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditColumnOptions, BulkEditGridOptions } from 'libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.models';
import { mapExtraColumnsToGridOptions } from '../../utils/extraInfo.utils';
import { ActivatedRoute } from '@angular/router';
import { BulkEditFilterProviderService, BulkEditApplyService } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  
  bulkDistributionBoardsSignal = this.bulkEditFacade.bulkDistributionBoardsSignal;
  bulkDistributionBoardsLoadedSignal = this.bulkEditFacade.bulkDistributionBoardsLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;

  private readonly bulkEditFilterSignal = signal<string[] | undefined>(undefined);

  // Track selected row keys for multi-edit propagation
  selectedRowKeys = signal<string[]>([]);
  bulkEditGrid = viewChild(BulkEditGridComponent);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() => {
    return this.bulkDistributionBoardsSignal().map((board) => {
      return {
        id: board.id,
        name: board.name,
        connectionType: board.connectionType,
        description: board.description,
      };
    });
  });

  private extraGridColumns = computed<BulkEditColumnOptions[]>(() => mapExtraColumnsToGridOptions(this.extraColumnsSignal()));
  private readonly multiEditColumns = ['connectionType'];
  
  private readonly baseGridOptions: BulkEditGridOptions = {
    columnFixing:{
      enabled: true,
    },
    paging: {
      enabled: true,
    },
    scrolling:{
      showScrollbar: 'never'
    },
    editing: {
      mode: 'batch',
      allowUpdating: false,
      allowAdding: false,
      allowDeleting: false,
    },
    onRowUpdating: (event: any) => this.onRowUpdating(event),
    onSelectionChanged: (event: any) => this.onSelectionChanged(event),
    columns:[
      {
        //is id needed?
        dataField: 'id',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.id'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'name',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.name'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.description'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'connectionType',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.connectionType'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
        allowEditing: true,
      }
    ]
  }
    readonly gridOptions = computed<BulkEditGridOptions>(() => {
    const extraCols = this.extraGridColumns();
    const allColumns = [...this.baseGridOptions.columns, ...extraCols].map((column) => ({
      ...column,
      allowEditing: false,
    }));
        return {
      ...this.baseGridOptions,
      columns: allColumns,
    };
  });

  constructor() {
    this.filterProvider.requestFilter('distributionBoard');

    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
      this.bulkEditFilterSignal.set(filter?.include as string[] | undefined);

    if (this.projectId && this.filterProvider.shouldWaitForFilter && filter !== undefined && !this.isWaitingForFilterSignal()) {
         this.loadBulkDistributionBoards();
     }
    });
  }

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId && !this.filterProvider.shouldWaitForFilter) {
      this.loadBulkDistributionBoards();
    }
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
    this.bulkEditFacade.batchUpdateDistributionBoardsSignal() || this.bulkEditFacade.batchApplyDistributionBoardsSignal()
  });

  readonly gridLoadingMessge = computed(() => {
    if(this.bulkEditFacade.batchUpdateDistributionBoardsSignal()) return this.translocoService.translate('bulkedit.window.updatingState');
    if(this.bulkEditFacade.batchApplyDistributionBoardsSignal()) return this.translocoService.translate('bulkedit.window.applyingState');
  });

   /**
   * Fired before a cell edit is committed. Maps grid field changes
   * to a ViewDistributionBoardPatch and calls the batch update endpoint.
   * Also propagates changes to other selected rows if multi-edit applies.
   */
  private onRowUpdating(event: any): void {
    const distributionBoardId = event.key as string;
    if (!distributionBoardId) return;

    const newData = event.newData ?? {};
    const localChanges: Record<string, any> = {};

    // Connection Type
    if ('connectionType' in newData) {
      // No need to patch the connection type using the batchUpdateDistributionBoards endpoint
      // (calling "bulkEditFacade.updateBulkDistributionBoardRow" is sufficient)
      localChanges['connectionType'] = newData.connectionType;
    }
  }

  /**
   * Creates a simple hash string from the relevant fields of a bulk-edit distribution board row.
   * Used to detect whether the row state has changed since we last fetched options.
  */
  private computeRowStateHash(rowData: Record<string, any>): string {
    // Include only the fields that affect which options the backend returns
    // TODO
    const relevantFields = {
      connectionType: rowData['connectionType'] ?? null,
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
      this.bulkEditFacade.getRowLoadOptionsWithCurrentState(this.projectId, distributionBoardId, stateHash, currentState);
    });
  }

  private buildViewDistributionBoardFromRow(rowData: any): ViewDistributionBoard {
    const distributionBoardId = rowData?.id as string;

    // Find the original load from the bulk loads list to get the full ViewDistributionBoard structure
    const originalDistributionBoard = this.bulkDistributionBoardsSignal().find((board) => board.id === distributionBoardId);

    const viewDistributionBoard: ViewDistributionBoard = {
      id: distributionBoardId,
      name: rowData['name'] ?? originalDistributionBoard?.name,
      description: rowData['description'] ?? originalDistributionBoard?.description,
      connectionType: rowData['connectionType'] ?? originalDistributionBoard?.connectionType,
    }

    return viewDistributionBoard;
  }

  /**
   * Fires on every selection changed (e.g. selecting a row via the checkbox from the first column)
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */

  onSelectionChanged(event: any): void {
    //if (this.gridLocked()) //TO ADD THIS LATER to lock screen when batch update/apply is in progress
        event.cancel = true;
        return;

    const keys = (event.selectedRowKeys ?? []) as string[];    
    this.selectedRowKeys.set(keys);     
  }

  private onRowClick(event: any): void {
    if (event.rowType !== 'data') return;

    const distributionBoardId = event.data?.id as string;

    this.ensureRowOptionsLoaded(distributionBoardId, event.data);
  }
}