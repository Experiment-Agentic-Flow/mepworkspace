import {
  Component,
  EventEmitter,
  HostListener,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { CoreTakeoffFacade, EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  CustomItemDataSourceBuilderService,
  CustomItemGridFacade,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-custom-item-takeoff-grid',
  templateUrl: './custom-item-grid.component.html',
  styleUrls: ['./custom-item-grid.component.scss'],
  providers: [CustomItemGridFacade, CustomItemDataSourceBuilderService],
  standalone: false,
})
export class CustomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('noDataTextTemplate') noDataTextTemplate: TemplateRef<any>;

  gridOptions: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  dataSource: DataSource;
  @Input() deselectRow: Observable<boolean>;
  @Input() isGridEditingDisabled = false;
  @Input() isToolbarVisible = true;
  @Input() gridStoreKey = 'custom-items-grid';

  @Output() createCustomItem = new EventEmitter();
  @Output() takeoffSelectedCustomItem = new EventEmitter<EstimateLineItem>();
  @Output() selectionChanged = new EventEmitter<EstimateLineItem[]>();
  @Output() replaceSelectedRowClicked = new EventEmitter<EstimateLineItem>();

  private readonly toastService = inject(MepToastService);
  private readonly itemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>(undefined);

  constructor(
    private customItemGridConfigFactory: CustomItemGridConfigFactory,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private customItemGridFacade: CustomItemGridFacade,
    private viewContainerRef: ViewContainerRef
  ) {
    this.stateService.contentViewType$.pipe(takeUntil(this.unsubscribe$)).subscribe((viewType) => {
      this.gridOptions = this.customItemGridConfigFactory.getGridOptions(viewType);
      this.setUpGridOptions();
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.addNoDataText({
      component: this.mepGrid.dxGrid.instance,
    });
  }

  ngOnInit() {
    this.dataSource = this.customItemDataSourceBuilderService.getDataSource();
    this.dataSource.on('loadError', this.onLoadError.bind(this));

    this.gridOptions.onRowUpdated = (e) => {
      if (e.error) {
        this.toastService.error(this.translocoService.translate('takeoffCustomItemsFeature.changeNotSavedMessage'));
      } else {
        this.itemUpdateNotificationsService.notifyEstimateItemUpdate();
      }
    };

    this.stateService.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `${this.gridStoreKey}-user-state-${userId}`;
      this.gridOptions.columns.forEach((column) => {
        column.allowEditing = !this.isGridEditingDisabled;
      });
    });
    this.gridOptions.dataSource = this.dataSource;
    this.gridOptions.toolbarOptions.visible = this.isToolbarVisible;
    this.deselectRow?.pipe(takeUntil(this.unsubscribe$)).subscribe((deselectRow) => {
      if (deselectRow) {
        this.mepGrid.dxGrid?.instance.deselectAll();
      }
    });

    this.coreTakeoffFacade.takeoffCreated$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.refreshGrid();
    });

    this.customItemGridFacade.refreshCustomItems$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.refreshGrid();
    });

    combineLatest([this.stateService.isDeleteTakeoffSuccessfully$, this.stateService.deleteErrorInformation$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(
          ([isDeleteTakeoffSuccessfully, deleteErrorInformation]) =>
            isDeleteTakeoffSuccessfully || deleteErrorInformation?.errorMessage != null
        )
      )
      .subscribe(() => {
        this.refreshGrid();
      });
  }

  setUpGridOptions() {
    this.gridOptions.onRowPrepared = this.onRowPrepared.bind(this);
    this.gridOptions.remoteOperations = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.selectTextOnEditStart = true;
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.keyboardNavigation.editOnKeyPress = true;
    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: EstimateLineItem[] }) => {
      this.selectedRows.next(e.selectedRowsData);
      this.selectionChanged.emit(e.selectedRowsData);
    };
    this.gridOptions.errorRowEnabled = false;
    this.gridOptions.onDataErrorOccurred = (grid) => {
      grid.component.cancelEditData();
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'replace',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows?.length > 0))),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows?.length > 0
                ? this.translocoService.translate('takeoffCustomItemsFeature.enabledReplaceButtonTooltip')
                : this.translocoService.translate('takeoffCustomItemsFeature.disabledReplaceButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.replaceSelectedRow();
        },
        visible: true,
        imageSrc: 'assets/estimation/images/icon-replace.svg',
      },
      {
        ...defaultSecondaryButtonToolbarItem,
        text: this.translocoService.translate('takeoffCustomItemsFeature.customItem.createItem'),
        itemClicked: (_) => this.createCustomItem.emit(),
      },
      {
        ...defaultCreateToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows?.length > 0))),
        text: this.translocoService.translate('takeoffCustomItemsFeature.customItem.takeoff'),
        itemClicked: (_) => {
          const selectedCustomItem = this.selectedRows.value[0];
          this.takeoffSelectedCustomItem.emit(selectedCustomItem);
        },
      },
    ];

    this.gridOptions.editing.trimValues = true;

    this.gridOptions.onContentReady = (event) => {
      // Using requestAnimationFrame to ensure DOM is stable after grid dimension updates
      // This aligns with mep-grid's internal requestAnimationFrame for updateDimensions()
      requestAnimationFrame(() => {
        this.addNoDataText(event);
      });
    };
  }

  onRowPrepared(e) {
    if (e.rowType === 'data') {
      e.data.sizesOriginal = Object.assign([], e.data.sizes);
      e.data.itemDescriptionOriginal = e.data.itemDescription;
    }
  }

  ngOnDestroy(): void {
    this.dataSource.off('loadError', this.onLoadError);
    this.unsubscribe$.next();
  }

  replaceSelectedRow() {
    this.replaceSelectedRowClicked.emit(this.selectedRows.value[0]);
  }

  clearRowSelection() {
    this.mepGrid.dxGrid?.instance.deselectAll();
  }

  private onLoadError(error: any) {
    this.toastService.error(error.message);
  }

  private refreshGrid() {
    this.mepGrid.dxGrid?.instance.refresh();
  }

  private addNoDataText(event: any) {
    if (!this.dataSource || this.dataSource.items().length === 0) {
      const noDataSpan = event.component.element().querySelector('.dx-datagrid-nodata');

      this.viewContainerRef.clear();
      const view = this.viewContainerRef.createEmbeddedView(this.noDataTextTemplate);

      view.rootNodes.forEach((node) => {
        noDataSpan.appendChild(node);
      });
    }
  }
}
