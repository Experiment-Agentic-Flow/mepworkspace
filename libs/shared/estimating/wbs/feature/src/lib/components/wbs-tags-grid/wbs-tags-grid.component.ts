import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges, ViewChild, signal } from '@angular/core';

import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Observable, Subject, map, takeUntil } from 'rxjs';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  MEPGridComponent,
  MEPToolbarOptions,
  MepGridApi,
  RowMove,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-wbs-tags-grid',
  templateUrl: './wbs-tags-grid.component.html',
  styleUrls: ['./wbs-tags-grid.component.scss'],
  imports: [SharedUserInterfaceMepGridModule],
})
export class WbsTagsGridComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() gridOptions: MEPGridOptions;

  /**
   * Gates the grid's reorder mode (drag affordance + reorder toolbar item). When `false`, the reorder
   * toolbar item is hidden entirely and tags display in natural-sort order (AC7).
   */
  @Input() reorderEnabled = false;

  /** Emits the moved row's neighbor bounds whenever a drag-to-reorder completes. */
  @Output() onRowMoved = new EventEmitter<RowMove>();

  readonly createTagDisabled$ = new BehaviorSubject(false);
  readonly disableDeleteTag$ = new BehaviorSubject(true);
  private readonly reorderEnabledState = signal(false);
  private readonly unsubscribe$ = new Subject<void>();
  private mepGridApi: MepGridApi;
  isCellEditing = false;
  rowIndex: number;

  constructor(
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {}

  ngOnInit() {
    this.reorderEnabledState.set(this.reorderEnabled);
    this.setGridOptions();
    this.setupNoDataInfoGraphic();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['reorderEnabled']) {
      this.reorderEnabledState.set(this.reorderEnabled);
    }
  }

  private setupNoDataInfoGraphic() {
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/shared/images/no-items.svg',
      title: this.translocoService.translate('wbs.grid.noItems'),
      message: this.translocoService.translate('wbs.grid.noItemsDescription'),
      showOnlyOnInitialLoad: false,
    };
  }

  onCellClick(e) {
    if (this.mepGridApi.isNewRowActive()) {
      e.event.stopImmediatePropagation();
      if (e.component.hasEditData()) {
        e.component.saveEditData();
      }
    }
  }

  onGridApiReady(gridApi) {
    this.mepGridApi = gridApi;
  }

  refreshDataSource(): void {
    this.mepGrid?.dxGrid?.instance?.refresh();
  }

  onEditCanceled(e) {
    this.createTagDisabled$.next(false);
    this.disableDeleteTag$.next(true);
    this.isCellEditing = false;
  }

  onEditingStart(e) {
    if (e.data?.id != null) {
      return;
    }
    this.createTagDisabled$.next(true);
    this.disableDeleteTag$.next(false);
    this.isCellEditing = true;
  }

  onSelectionChanged(e) {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    this.rowIndex = dxGridInstance.getRowIndexByKey(e?.selectedRowsData[0]?.id);
    this.disableDeleteTag$.next(this.isCellEditing || !e?.selectedRowsData || e.selectedRowsData.length === 0);
  }

  onSaved() {
    this.createTagDisabled$.next(false);
    this.disableDeleteTag$.next(true);
    this.isCellEditing = false;
  }

  private deleteTooltip(): Observable<string> {
    return this.disableDeleteTag$.pipe(
      takeUntil(this.unsubscribe$),
      map((deleteTagDisabled) =>
        deleteTagDisabled
          ? this.translocoService.translate('wbs.selectTagToDelete')
          : this.translocoService.translate('wbs.deleteTag')
      )
    );
  }

  private getToolbarOptions() {
    const toolBarOptions: MEPToolbarOptions = createToolbarOptions({
      visible: true,
      elementAttr: { id: 'wbsGridToolbar' },
      items: [
        {
          ...defaultDeleteToolbarItem,
          id: 'deleteWbsTag',
          disableItem$: this.disableDeleteTag$,
          tooltipText$: this.deleteTooltip(),
          itemClicked: (action: MEPToolbarItem) => {
            this.deleteTag();
          },
        },
        {
          ...defaultCreateToolbarItem,
          id: 'createWbsTag',
          dataProductId: 'addTagFromMyContent',
          text: this.translocoService.translate('wbs.grid.toolbar.createTag'),
          disableItem$: this.createTagDisabled$,
          itemClicked: (action: MEPToolbarItem) => {
            this.mepGrid?.dxGrid?.instance?.deselectAll();
            this.mepGrid?.dxGrid?.instance.addRow();
          },
        },
      ],
      showColumnPicker: false,
      showColumnGrouping: false,
      reorderItems: {
        isVisible: this.reorderEnabledState.asReadonly(),
        isDisabled: signal(false),
        disabledText: signal(this.translocoService.translate('wbs.grid.toolbar.reorderDisabledHint')),
      },
    });
    return toolBarOptions;
  }

  private setGridOptions() {
    this.gridOptions.toolbarOptions = this.getToolbarOptions();
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onSaved = () => this.onSaved();
    this.gridOptions.onEditCanceled = (event) => this.onEditCanceled(event);
    this.gridOptions.onEditingStart = (event) => this.onEditingStart(event);
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
  }

  private deleteTag() {
    if (this.mepGridApi.isNewRowActive()) {
      this.mepGrid.dxGrid.instance.cancelEditData();
    } else {
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate('wbs.deleteTag'),
        message: this.translocoService.translate('wbs.deleteTagDialogDescription'),
        primaryButtonText: this.translocoService.translate('wbs.yesDeleteTag'),
        secondaryButtonText: this.translocoService.translate('wbs.noCancel'),
        dialogWidth: '445px',
        useInnerHTML: true,
      });

      const result = this.dialogService.customDialog(dialogOptions);
      result.afterClosed$.subscribe((deleteConfirmed) => {
        if (deleteConfirmed) {
          this.mepGrid?.dxGrid?.instance.deleteRow(this.rowIndex);
        }
      });
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
