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
        discriminator: board.discriminator,
        description: board.description,
      };
    });
  });

  private extraGridColumns = computed<BulkEditColumnOptions[]>(() => mapExtraColumnsToGridOptions(this.extraColumnsSignal()));
  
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
        dataField: 'discriminator',
        caption: this.translocoService.translate('bulkedit.distributionBoard.columns.discriminator'),
        cssClass: 'column-header',
        dataType: 'string',
        sortOrder: 'asc',
        sortIndex: 0,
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
}
