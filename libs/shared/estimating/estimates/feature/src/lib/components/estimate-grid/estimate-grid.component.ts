import {
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  output,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-estimate-grid',
  templateUrl: './estimate-grid.component.html',
  styleUrls: ['./estimate-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateGridComponent implements OnChanges, OnDestroy {
  @Input() gridOptions: MEPGridOptions;
  @Input() dataSource: EstimateInfo[] = [];
  @Input() hideCreateEstimateButton = true;
  @Input() hideCopyEstimateButton = true;
  @Input() hideEditEstimateButton = true;
  @Input() hideCopyEstimateWithTakeoffButton = true;

  @Output() rowDoubleClickEvent: EventEmitter<Estimate> = new EventEmitter<Estimate>();
  @Output() createEstimateEvent: EventEmitter<void> = new EventEmitter();
  @Output() editEstimateEvent: EventEmitter<Estimate> = new EventEmitter<Estimate>();
  @Output() copyEstimateEvent: EventEmitter<Estimate> = new EventEmitter<Estimate>();
  copyEstimateWithTakeoffEvent = output<Estimate>();

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  @ContentChild('displayMessage') public displayMessage: TemplateRef<any>;

  toolbarItems: MEPToolbarItem[] = [];
  hasEstimates = false;

  readonly hideCreateEstimateButton$ = new BehaviorSubject(true);
  readonly hideCopyEstimateButton$ = new BehaviorSubject(true);
  readonly hideEditEstimateButton$ = new BehaviorSubject(true);
  readonly hideCopyEstimateWithTakeoffButton$ = new BehaviorSubject(true);
  private readonly selectedRowsBehavior = new BehaviorSubject<Estimate[]>([]);
  readonly unsubscribe$ = new Subject<void>();

  constructor(
    private dialogService: MepDialogService,
    private estimatesFacade: EstimatesFacade,
    private translocoService: TranslocoService
  ) {
    this.setToolbarItems();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.dataSource) {
      const allEstimates: Estimate[] = changes.dataSource.currentValue;

      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: allEstimates,
        }),
      });

      this.hasEstimates = allEstimates.length > 0;
    }

    if (changes.gridOptions) {
      this.configureGridOptions();
    }

    if (changes.hideCreateEstimateButton) {
      this.hideCreateEstimateButton$.next(Boolean(changes.hideCreateEstimateButton.currentValue));
    }

    if (changes.hideCopyEstimateButton) {
      this.hideCopyEstimateButton$.next(Boolean(changes.hideCopyEstimateButton.currentValue));
    }

    if (changes.hideEditEstimateButton) {
      this.hideEditEstimateButton$.next(Boolean(changes.hideEditEstimateButton.currentValue));
    }

    if (changes.hideCopyEstimateWithTakeoffButton) {
      this.hideCopyEstimateWithTakeoffButton$.next(Boolean(changes.hideCopyEstimateWithTakeoffButton.currentValue));
    }
  }

  private configureGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'estimateGridToolbar' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        hideItem$: this.hideCopyEstimateWithTakeoffButton$,
        disableItem$: this.selectedRowsBehavior.pipe(map((rows) => !(rows.length > 0))),
        id: 'copyEstimateWithTakeoff',
        dataProductId: 'duplicateEstimateButton',
        tooltipText$: this.copyTooltip(),
        templateCssClass: 'theme-input-icon ticons ticons-file_copy action-icon',
        itemClicked: (action: MEPToolbarItem) => {
          this.copyEstimateWithTakeoff();
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        hideItem$: this.hideCopyEstimateButton$,
        disableItem$: this.selectedRowsBehavior.pipe(map((rows) => !(rows.length > 0))),
        id: 'copyEstimate',
        dataProductId: 'duplicateEstimateButton',
        tooltipText$: this.copyTooltip(),
        templateCssClass: 'theme-input-icon ticons ticons-file_copy action-icon icon-small',
        iconOnly: true,
        itemClicked: (action: MEPToolbarItem) => {
          this.copyEstimate();
        },
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteEstimate',
        disableItem$: this.selectedRowsBehavior.pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteEstimate(this.selectedRowsBehavior?.value[0]);
        },
      },
      {
        ...defaultEditToolbarItem,
        id: 'editEstimate',
        hideItem$: this.hideEditEstimateButton$,
        disableItem$: this.selectedRowsBehavior.pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.editEstimate();
        },
      },
      {
        ...defaultCreateToolbarItem,
        hideItem$: this.hideCreateEstimateButton$,
        disableItem$: of(false),
        id: 'createEstimate',
        dataProductId: 'createEstimateButton',
        text: this.translocoService.translate('mepEstimates.estimates.createEstimate'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createEstimate();
        },
      },
    ];
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('mepEstimates.estimates.grid.search'),
    };

    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  private onRowDblClick = (e) => {
    const estimate = e.data as Estimate;
    this.rowDoubleClickEvent.emit(estimate);
  };

  private onSelectionChanged(e) {
    this.selectedRowsBehavior.next(e.selectedRowsData || []);
  }

  private createEstimate() {
    this.createEstimateEvent.next();
  }

  private editEstimate() {
    this.editEstimateEvent.next({ ...this.selectedRowsBehavior?.value[0] });
  }

  private copyEstimate() {
    this.copyEstimateEvent.next({ ...this.selectedRowsBehavior?.value[0] });
  }

  private copyEstimateWithTakeoff() {
    const selectedEstimate = this.selectedRowsBehavior?.value[0];

    const gridDataSource = this.mepGrid?.dxGrid?.instance.getDataSource();
    const freshEstimate = gridDataSource?.items()?.find((e) => e.id === selectedEstimate.id);

    this.copyEstimateWithTakeoffEvent.emit(freshEstimate || selectedEstimate);
  }

  private deleteEstimate(estimate: Estimate) {
    const deleteTitleAndBtnTranslation = this.translocoService.translate(
      `mepEstimates.estimates.grid.deleteConfirmation`
    );
    const dialogOptions = createDialogOptions({
      title: deleteTitleAndBtnTranslation,
      message: this.translocoService.translate(`mepEstimates.estimates.grid.deleteConfirmationMessage`),
      primaryButtonText: deleteTitleAndBtnTranslation,
      secondaryButtonText: this.translocoService.translate(`mepEstimates.cancel`),
      dialogWidth: '380px',
      useInnerHTML: true,
      wrapperClass: 'delete-items-dialog',
    });
    const deleteDialog = this.dialogService.deleteConfirmation(dialogOptions);

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.estimatesFacade.deleteEstimate(estimate.id);
        this.mepGrid?.dxGrid?.instance.deselectAll();
      }
    });
  }

  private copyTooltip() {
    return this.selectedRowsBehavior.pipe(
      takeUntil(this.unsubscribe$),
      map((rows) =>
        rows.length > 0
          ? this.translocoService.translate('mepEstimates.estimates.copyButtonTooltip')
          : this.translocoService.translate('mepEstimates.estimates.disabledCopyButtonTooltip')
      )
    );
  }

  private setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCreateToolbarItem,
        id: 'createEstimate',
        dataProductId: 'createEstimateButton',
        hideItem$: this.hideCreateEstimateButton$,
        disableItem$: of(false),
        text: this.translocoService.translate('mepEstimates.estimates.createEstimate'),
      }),
    ] as MEPToolbarItem[];
  }

  onActionItemClicked(action: string) {
    switch (action) {
      case 'create': {
        this.createEstimate();
        break;
      }
      default: {
        break;
      }
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
