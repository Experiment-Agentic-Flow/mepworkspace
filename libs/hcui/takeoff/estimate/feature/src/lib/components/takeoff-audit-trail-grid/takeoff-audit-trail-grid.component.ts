import { MepGridContextMenuComponent } from './../../../../../../../../shared/user-interface/mep-grid/src/lib/components/context-menu/mep-grid-context-menu.component';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  createComponent,
  EnvironmentInjector,
  EventEmitter,
  HostListener,
  Injector,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Signal,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  computed,
  effect,
  inject,
  output,
  signal,
  runInInjectionContext,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  AssemblyCategory,
  AssemblyType,
  Catalog,
  CatalogTranslated,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AssemblyTakeoffFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { CountLengthCellTemplateExtensionMethods } from '@hcworkspace/hcui/takeoff/shared/ui';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPGridComponent,
  MEPGridOptions,
  MepGridApi,
  createExtensionMethods,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, OriginTranslated } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorFacade, TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import { cloneDeep } from 'lodash';
import { BehaviorSubject, Observable, Subject, combineLatest, of } from 'rxjs';
import { catchError, delay, filter, map, take, takeUntil, takeWhile, tap, withLatestFrom } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../takeoff-flags';
import { ContentViewTypeService } from '../../services/content-view-type.service';
import { TakeoffAuditTrailGridColumnDefinition } from './configuration/takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import { TakeoffAuditTrailGridExtensionMethods } from './configuration/takeoff-audit-trail-grid-extension-methods';
import { TakeoffAuditTrailGridNaElectricalConfig } from './configuration/takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './configuration/takeoff-audit-trail-grid-na-mechanical.config';
import { TakeoffAuditTrailGridUkConfig } from './configuration/takeoff-audit-trail-grid-uk.config';
import { TakeoffAuditTrailGridToolbarHelperService } from './helpers/takeoff-audit-trail-grid-toolbar-helper.service';
import { ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';
import { TakeoffAuditTrailGridContextMenuDefinition } from './configuration/takeoff-audit-trail-grid-context-menu-definition';

@Component({
  selector: 'mep-takeoff-audit-trail-grid',
  templateUrl: './takeoff-audit-trail-grid.component.html',
  styleUrls: ['./takeoff-audit-trail-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  //imported all configs as providers in order to create a new instance of each of them so the grid options (and columns)
  //will get updated when the component is initialized
  providers: [
    TakeoffAuditTrailGridConfigFactory,
    TakeoffAuditTrailGridNaMechanicalConfig,
    TakeoffAuditTrailGridNaElectricalConfig,
    TakeoffAuditTrailGridUkConfig,
    TakeoffAuditTrailGridColumnDefinition,
    TakeoffAuditTrailGridToolbarHelperService,
    TakeoffAuditTrailGridContextMenuDefinition,
  ],
  standalone: false,
})
export class TakeoffAuditTrailGridComponent implements OnInit, OnDestroy, AfterViewInit {
  mepGridApi = signal<MepGridApi | null>(null);
  isAlive = true;
  gridOptions: MEPGridOptions;

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>([]);
  sourceFilterValues: CatalogTranslated[] = [];
  originValues: OriginTranslated[] = [];

  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};
  estimateWbsTrees: WorkBreakdownTree[] = [];

  isGridLoadPanelDisabled = computed(() => {
    return this.mepGridApi()?.isRowEditing();
  });

  private isSpinnerVisible = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.isSpinnerVisible.asObservable();
  unsubscribe$ = new Subject<void>();
  private showCannotEditAssemblyMessage = new BehaviorSubject<boolean>(false);
  showCannotEditAssemblyMessage$ = this.showCannotEditAssemblyMessage.asObservable();
  isTypicalsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_Typicals);
  isTypicalsGraphicalTakeoffEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_TypicalsGraphicalTakeoff
  );
  disableTypicalButton$ = this.selectedRows
    .asObservable()
    .pipe(map((rows) => rows?.length <= 0 || rows?.some((row) => row.catalog === Catalog.Typical)));

  private readonly isUpdateFaultToleranceEnabled = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_FaultToleranceUpdate
  );

  private readonly isDesignationsEnabled = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_Designations);
  private itemUpdates$: Observable<void> = inject(EstimateItemUpdateNotificationsService).getEstimateItemUpdates$();
  private gridRefreshTrigger: Signal<number | null> = inject(GridRefreshService).getGridRefreshTrigger();
  private drawingsApi = inject(DrawingsApi);
  private environmentInjector = inject(EnvironmentInjector);

  selectedItemIds: string[] = [];
  injector = inject(Injector);
  @Input() dataSource: DataSource;

  @Input() hasGraphicalTakeoff: boolean = false;
  @Output() selectedItemId = new EventEmitter<string>();
  @Output() editSelectedRowClicked = new EventEmitter<EstimateLineItem>();
  @Output() replaceSelectedRowClicked = new EventEmitter<EstimateLineItem>();
  @Output() isMultipleDuplicateItemsPopUpVisible = new EventEmitter<boolean>();
  isChangeWorkBreakdownsPopUpVisible = output<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('noDataTextTemplate') noDataTextTemplate: TemplateRef<any>;
  @ViewChild('typicalDropDownTemplate', { static: true }) typicalDropDownComponent: TemplateRef<any>;

  constructor(
    private gridConfigFactory: TakeoffAuditTrailGridConfigFactory,
    private translocoService: TranslocoService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private typicalsApi: TypicalsApi,
    private selectedItemsSignalService: SelectedItemsSignalService,
    private auditTrailGridColumnDefinition: TakeoffAuditTrailGridColumnDefinition,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private router: Router,
    private viewContainerRef: ViewContainerRef,
    private featureFlagsApi: FeatureFlagsApi,
    private dialogService: MepDialogService,
    private authenticateApi: AuthenticateApi,
    private estimatesApi: EstimatesApi,
    private hcuiWbsApi: HcuiWbsApi,
    private takeoffWbsBuilderService: TakeoffWbsBuilderService,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
    private annotationsApi: AnnotationsApi,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private contentViewTypeService: ContentViewTypeService,
    private toolbarHelper: TakeoffAuditTrailGridToolbarHelperService,
    private contextMenuDefinition: TakeoffAuditTrailGridContextMenuDefinition
  ) {
    this.estimateTakeoffFacade.clearAuditTrailExpandedRowDetails();
    this.contentViewTypeService.viewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
      this.sourceFilterValues = this.gridConfigFactory.getSourceFilterValues(viewType);
      this.originValues = this.gridConfigFactory.getOriginValues();
      this.createGridOptions();
    });

    this.hcuiWbsApi.createNodeSuccess$
      .pipe(
        takeUntilDestroyed(),
        delay(50),
        map(() => this.hcuiWbsApi.lastCreatedNode()),
        filter((lastCreatedNode) => !!lastCreatedNode),
        tap((lastCreatedNode) => {
          this.updateWbsFilterDataSource(lastCreatedNode.treeId);
        })
      )
      .subscribe();

    this.itemUpdates$.pipe(takeUntilDestroyed()).subscribe(() => {
      // Refresh the audit trail when an estimate item is updated
      this.refreshGrid();
      // Clear expanded rows to force assemblies and typicals to reload
      this.estimateTakeoffFacade.clearAuditTrailExpandedRowDetails();
    });

    // Set up effect for grid refresh without data reload
    effect(() => {
      const shouldRefresh = this.gridRefreshTrigger();
      if (shouldRefresh) {
        this.refreshGridWithoutDataReload();
      }
    });

    // Set up effect for grid repaint when drawings change
    effect(() => {
      if (this.drawingsApi.allActiveDrawings().length > 0) {
        this.mepGrid?.dxGrid?.instance.repaint();
      }
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.addNoDataText({
      component: this.mepGrid.dxGrid.instance,
    });
  }

  private customLoad(gridStoreKey: string): any {
    return JSON.parse(localStorage.getItem(gridStoreKey));
  }

  private customSave(state: any, gridStoreKey: string) {
    state.selectedRowKeys = []; // Empties selected row keys before state is saved
    localStorage.setItem(gridStoreKey, JSON.stringify(state));
  }

  private createGridOptions() {
    this.gridOptions.masterDetail = {
      enabled: true,
      template: 'expandedRowTemplate',
    };

    this.gridOptions.summary = {
      totalItems: [
        {
          column: 'id',
          summaryType: 'count',
        },
      ],
    };

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = true;
    this.gridOptions.onKeyDown = () => this.onCtrlAShortcut();

    this.gridOptions.filterRow.showOperationChooser = true;

    const gridStoreKey = `audit-trail-grid-user-state-${this.authenticateApi.userId()}-estimateId-${this.estimatesApi.selectedEstimateId()}`;
    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customSave: (state) => {
        this.customSave(state, gridStoreKey);
      },
      customLoad: () => {
        return this.customLoad(gridStoreKey);
      },
    };

    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      selectAllMode: 'page',
      allowSelectAll: true,
      showCheckBoxesMode: 'onClick',
    });

    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.showSelectedItemsCount = true;
    (this.gridOptions.syncLookupFilterValues = false),
      (this.gridOptions.onContentReady = (event) => {
        this.addNoDataText(event);
      });

    this.gridOptions.filterRow.visible = true;

    const countLengthLookupExtensionMethods: CountLengthCellTemplateExtensionMethods = {
      loadCellLookupData: this.lengthAndCountCellLookupData.bind(this),
    };
    const wbsLookupExtensionMethods: TakeoffAuditTrailGridExtensionMethods = {
      loadWbsLookUpData: this.loadWbsLookUpData.bind(this),
    };
    const combinedExtensionMethods = {
      ...countLengthLookupExtensionMethods,
      ...wbsLookupExtensionMethods,
    };
    this.gridOptions.extensionMethods = createExtensionMethods(combinedExtensionMethods);

    this.gridOptions.onEditingStart = (event) => this.onEditingStart(event);
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onRowPrepared = (event) => this.onRowPrepared(event);
    this.gridOptions.onRowUpdated = (event) => this.onRowUpdated(event);

    this.gridOptions.columns.find((col) => col.dataField === 'catalog').lookup = {
      dataSource: (options) => {
        return {
          store: this.sourceFilterValues,
          filter: options.data ? ['Catalog', '=', options.data.Catalog] : null,
        };
      },
      valueExpr: 'key',
      displayExpr: 'translation',
    };

    this.gridOptions.columns.find((col) => col.dataField === 'origin').lookup = {
      dataSource: (options) => {
        return {
          store: this.originValues,
          filter: options.data ? ['Origin', '=', options.data.Origin] : null,
        };
      },
      valueExpr: 'key',
      displayExpr: 'translation',
    };

    this.gridOptions.toolbarOptions.elementAttr = { id: 'auditTrailGridToolbar' };
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
  }

  onRowPrepared(e) {
    //To remove the expand/collapse icon for non assembly rows
    if (e.rowType === 'data' && !this.isExpandableRow(e.data)) {
      e.rowElement.querySelector('.dx-command-expand')?.firstChild?.classList.remove('dx-datagrid-group-closed');
      e.rowElement.querySelector('.dx-command-expand')?.classList?.remove('dx-datagrid-expand');
    }
  }

  private isExpandableRow(data: any) {
    return data.isAssembly || data.catalog === Catalog.Typical;
  }

  onRowUpdated(e) {
    this.estimateTakeoffFacade.auditTrailRowUpdated(e.key);
  }

  private prepareGridToolBar() {
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultEditToolbarItem,
        id: 'editAssemblyDesignationOrTypical',
        disableItem$: this.selectedRows
          .asObservable()
          .pipe(map((rows) => this.toolbarHelper.isEditButtonDisabled(rows))),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              this.toolbarHelper.getEditButtonTooltip(
                rows,
                this.isTypicalsEnabled(),
                this.isDesignationsEnabled(),
                this.hasGraphicalTakeoff,
                this.isTypicalsGraphicalTakeoffEnabled()
              )
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          const selectedItem = this.mepGrid.dxGrid.instance.getSelectedRowsData()[0];

          if (selectedItem.catalog === Catalog.Typical) {
            this.openEditTypicalsDialog(selectedItem);
          } else {
            if (selectedItem.assemblyCategory === AssemblyCategory.Designation) {
              this.showEditAssembly(selectedItem);
              return;
            }

            this.canEditAssembly(selectedItem.estimateId, selectedItem.id).subscribe((canEdit) => {
              if (canEdit) {
                this.showEditAssembly(selectedItem);
              } else {
                this.showCannotEditAssemblyMessage.next(true);
              }
            });
          }
        },
        visible: true,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'changeWorkBreakdowns',
        disableItem$: this.selectedRows.asObservable().pipe(
          map((rows) => {
            return this.allowChangeWorkBreakdown(rows) !== 'ValidSelectionForChangeWorkBreakdown';
          })
        ),
        tooltipText$: this.selectedRows.asObservable().pipe(
          map((rows) => {
            const allowChangeWorkBreakdown = this.allowChangeWorkBreakdown(rows);
            switch (allowChangeWorkBreakdown) {
              case 'DissableChangeWorkBreakdownButton':
                return this.translocoService.translate('estimateTakeoffFeature.changeWorkBreakdowns.disabledTooltip');
              case 'InvalidSelectionForChangeWorkBreakdown':
                return this.translocoService.translate(
                  'estimateTakeoffFeature.changeWorkBreakdowns.invalidSelectionTooltip'
                );
              case 'ValidSelectionForChangeWorkBreakdown':
                return this.translocoService.translate('estimateTakeoffFeature.changeWorkBreakdowns.enabledTooltip');
            }
          })
        ),
        visible: true,
        itemClicked: (action: MEPToolbarItem) => {
          this.changeWorkBreakdowns();
        },
        imageSrc: 'assets//images/menu/icon-filter-list.svg',
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'typicals',
        htmlTemplateRef: this.typicalDropDownComponent,
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows?.length > 0 && !rows?.some((row) => row.catalog === Catalog.Typical)
                ? this.translocoService.translate('estimateTakeoffFeature.typicalsButtonTooltip')
                : this.translocoService.translate('estimateTakeoffFeature.disabledTypicalsButtonTooltip')
            )
          ),
        visible:
          (this.isTypicalsEnabled() && !this.hasGraphicalTakeoff) ||
          (this.hasGraphicalTakeoff && this.isTypicalsGraphicalTakeoffEnabled()),
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'link',
        dataProductId: 'linkItemToAnnotationButton',
        disableItem$: this.selectedRows
          .asObservable()
          .pipe(
            map(
              (rows) =>
                rows.length != 1 || rows.every((row) => !!row.annotationGroupId || row.catalog === Catalog.Typical)
            )
          ),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows?.length == 1 && !rows.every((row) => !!row.annotationGroupId || row.catalog === Catalog.Typical)
                ? this.translocoService.translate('estimateTakeoffFeature.linkButtonTooltip')
                : this.translocoService.translate('estimateTakeoffFeature.disabledLinkButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.linkAnnotation();
        },
        visible: this.hasGraphicalTakeoff === true,
        imageSrc: 'assets/estimation/images/link.svg',
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'unlink',
        disableItem$: this.selectedRows
          .asObservable()
          .pipe(
            map(
              (rows) =>
                rows.length != 1 ||
                rows.every((row) => !row.annotationGroupId || row.isAutomaticFitting || row.catalog === Catalog.Typical)
            )
          ),
        tooltipText$: this.selectedRows.asObservable().pipe(
          map((rows) => {
            if (rows?.length == 1 && rows.every((row) => !!row.annotationGroupId && row.catalog !== Catalog.Typical)) {
              if (rows.every((row) => row.isAutomaticFitting)) {
                return this.translocoService.translate('estimateTakeoffFeature.automaticBendUnlinkButtonToolTip');
              } else {
                return this.translocoService.translate('estimateTakeoffFeature.unlinkButtonTooltip');
              }
            } else {
              return this.translocoService.translate('estimateTakeoffFeature.disabledUnlinkButtonTooltip');
            }
          })
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.unlinkLineItemAnnotation();
        },
        visible: this.hasGraphicalTakeoff === true,
        imageSrc: 'assets/estimation/images/link-off.svg',
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'replace',
        disableItem$: this.selectedRows
          .asObservable()
          .pipe(map((rows) => this.toolbarHelper.isReplaceButtonDisabled(rows))),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(map((rows) => this.toolbarHelper.getReplaceButtonTooltip(rows))),
        itemClicked: (action: MEPToolbarItem) => {
          this.replaceSelectedRow();
        },
        visible: true,
        imageSrc: 'assets/estimation/images/icon-replace.svg',
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'duplicate',
        disableItem$: this.selectedRows.asObservable().pipe(
          map((rows) => {
            return this.allowDuplicate(rows) !== 'ValidSelectionForDuplicate';
          })
        ),
        tooltipText$: this.selectedRows.asObservable().pipe(
          map((rows) => {
            const allowDuplicate = this.allowDuplicate(rows);
            switch (allowDuplicate) {
              case 'DissableDuplicateButton':
                return this.translocoService.translate('estimateTakeoffFeature.disabledDuplicateButtonTooltip');
              case 'InvalidSelectionForDuplicate':
                return this.translocoService.translate('estimateTakeoffFeature.duplicateButtonTooltipInvalidSelection');
              case 'ValidSelectionForDuplicate':
                return this.translocoService.translate('estimateTakeoffFeature.duplicateButtonTooltip');
            }
          })
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.duplicateMultipleItems();
        },
        visible: true,
        templateCssClass: 'theme-input-icon ticons ticons-content_copy action-icon',
      },
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText$: this.selectedRows.asObservable().pipe(
          map((rows) => {
            return rows.length > 0
              ? this.translocoService.translate('estimateTakeoffFeature.deleteMultipleButtonTooltip')
              : this.translocoService.translate('estimateTakeoffFeature.disabledMultipleDeleteButtonTooltip');
          })
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteItemFunctionality();
        },
      },
    ];
  }

  private allowDuplicate(
    rows: EstimateLineItem[]
  ): 'DissableDuplicateButton' | 'ValidSelectionForDuplicate' | 'InvalidSelectionForDuplicate' {
    if (rows.length === 0) {
      return 'DissableDuplicateButton';
    }

    if (rows.some((row) => row.catalog === Catalog.Typical)) {
      return 'InvalidSelectionForDuplicate';
    }

    return 'ValidSelectionForDuplicate';
  }

  private allowChangeWorkBreakdown(
    rows: EstimateLineItem[]
  ):
    | 'DissableChangeWorkBreakdownButton'
    | 'ValidSelectionForChangeWorkBreakdown'
    | 'InvalidSelectionForChangeWorkBreakdown' {
    if (rows.length === 0) {
      return 'DissableChangeWorkBreakdownButton';
    }

    if (rows.some((row) => row.catalog === Catalog.Typical)) {
      return 'InvalidSelectionForChangeWorkBreakdown';
    }

    return 'ValidSelectionForChangeWorkBreakdown';
  }

  onUnableToEditPopupClosed() {
    this.showCannotEditAssemblyMessage.next(false);
  }

  private canEditAssembly(estimateId: string, assemblyId: string) {
    return this.assemblyTakeoffService.getAssemblyContents(estimateId, assemblyId).pipe(
      take(1),
      map((content) => {
        return !!content[0]?.assemblyProperties?.itemFrequency;
      }),
      catchError((error) => {
        return of(false);
      })
    );
  }

  private showEditAssembly(selectedItem: EstimateLineItem) {
    this.editSelectedRowClicked.emit(selectedItem);
    this.assemblyTakeoffFacade.assemblySelectedForEdit(selectedItem);
    this.selectedItemsSignalService.setSelectedItems([selectedItem]);
  }

  ngOnInit() {
    this.typicalsApi.editTypicalSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      this.estimateTakeoffFacade.auditTrailRowUpdated(result.typicalHeaderId);
    });

    this.typicalsApi.addItemsToTypicalSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      this.estimateTakeoffFacade.auditTrailRowUpdated(result.typicalHeaderId);
    });

    this.takeoffOrchestratorFacade.deleteTakeoffInformation$
      .pipe(withLatestFrom(this.estimateTakeoffFacade.auditTrailExpandedRowDetails$), takeUntil(this.unsubscribe$))
      .subscribe(([result, auditTrailExpandedRowDetails]) => {
        if (result?.success) {
          auditTrailExpandedRowDetails.forEach((item) => {
            if (item.lineItems.some((lineItem) => result.annotationGroupIdList.includes(lineItem.annotationGroupId))) {
              this.estimateTakeoffFacade.auditTrailRowUpdated(item.lineItemId);
            }
          });
        }
      });

    this.gridOptions.dataSource = this.dataSource;
    this.gridOptions.sorting.mode = 'single';

    combineLatest([this.hcuiWbsApi.wbsNodesList$, this.hcuiEstimatesApi.estimateWbsTreeList$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([wbsNodes, estimateTrees]) => {
        estimateTrees.forEach((tree) => {
          const categoryNodes = wbsNodes.filter((node) => node.treeId === tree.id);
          this.wbsTreeActiveNodesDictionary[tree.name] = categoryNodes;
        });
      });

    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((estimateTrees) => {
      this.estimateWbsTrees = estimateTrees;
    });

    this.prepareGridToolBar();

    combineLatest([this.takeoffOrchestratorApi.isUnlinkedSuccessfully$, this.takeoffOrchestratorApi.linkSuccessResult$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(
          ([isUnlinkedSuccessfully, linkSuccessResult]) =>
            isUnlinkedSuccessfully || (linkSuccessResult?.success && linkSuccessResult?.measurementId != null)
        )
      )
      .subscribe(([isUnlinkedSuccessfully, linkSuccessResult]) => {
        this.onToggleSpinner(false);
        this.refreshGrid();
        if (isUnlinkedSuccessfully) {
          const unlinkedLineItem: EstimateLineItem = {
            ...this.selectedRows.value[0],
            annotationGroupId: null,
          };
          this.selectedRows.next([unlinkedLineItem]);
        }
        if (linkSuccessResult?.success) {
          const linkedLineItem: EstimateLineItem = {
            ...this.selectedRows.value[0],
            annotationGroupId: linkSuccessResult.measurementId,
          };
          this.selectedRows.next([linkedLineItem]);
        }
      });

    this.estimateTakeoffFacade.editAssemblySuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.refreshGrid();
    });

    this.takeoffOrchestratorApi.updateTakeoffSuccess$
      .pipe(
        withLatestFrom(this.estimateTakeoffFacade.auditTrailExpandedRowDetails$),
        takeUntil(this.unsubscribe$),
        filter(() => this.isUpdateFaultToleranceEnabled())
      )
      .subscribe(([result, auditTrailExpandedRowDetails]) => {
        auditTrailExpandedRowDetails.forEach((item) => {
          if (
            //the ids contained in result.estimateLineItemIds are the ids of the
            //parent line item of the auditTrailExpandedRowDetails or his children (lineItem property)
            item.lineItems.some((lineItem) => result.estimateLineItemIds.includes(lineItem.id)) ||
            result.estimateLineItemIds.includes(item.lineItemId)
          ) {
            this.estimateTakeoffFacade.auditTrailRowUpdated(item.lineItemId);
          }
        });
        this.reloadGrid();
      });

    combineLatest([
      this.takeoffOrchestratorApi.isDeleteTakeoffSuccessfully$,
      this.takeoffOrchestratorApi.deleteErrorInformation$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(
          ([isDeleteTakeoffSuccessfully, deleteErrorInformation]) =>
            isDeleteTakeoffSuccessfully || deleteErrorInformation?.errorMessage != null
        )
      )
      .subscribe(() => {
        this.reloadGrid();
        this.onToggleSpinner(false);
      });

    combineLatest([this.takeoffOrchestratorApi.unlinkErrorInformation$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([unlinkErrorInformation]) => unlinkErrorInformation?.errorMessage != null)
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
      });

    combineLatest([this.annotationsApi.isAnnotationGroupsUpdated$, this.annotationsApi.isAnnotationGroupDeleted$])
      .pipe(
        filter(
          ([isAnnotationGroupsUpdated, isAnnotationGroupDeleted]) =>
            isAnnotationGroupsUpdated || isAnnotationGroupDeleted
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.refreshGrid();
      });

    this.takeoffOrchestratorApi.updateTakeoffByScaleChangeSuccess$
      .pipe(withLatestFrom(this.estimateTakeoffFacade.auditTrailExpandedRowDetails$), takeUntil(this.unsubscribe$))
      .subscribe(([result, auditTrailExpandedRowDetails]) => {
        auditTrailExpandedRowDetails.forEach((item) => {
          if (item.lineItems.some((lineItem) => lineItem.drawingId === result.drawingId)) {
            this.estimateTakeoffFacade.auditTrailRowUpdated(item.lineItemId);
          }
        });
        this.reloadGrid();
      });
  }

  private addNoDataText(event: any) {
    if (!this.dataSource || this.dataSource.items().length === 0) {
      const noDataSpan = event.component.element().querySelector('.dx-datagrid-nodata');

      this.viewContainerRef.clear();
      const view = this.viewContainerRef.createEmbeddedView(this.noDataTextTemplate);

      //Append the template content to the specified element
      view.rootNodes.forEach((node) => {
        noDataSpan.appendChild(node);
      });
    }
  }

  ngAfterViewInit() {
    this.estimateTakeoffFacade.isAuditTrailLoaded$
      .pipe(
        filter((loaded) => !loaded),
        takeWhile(() => this.isAlive)
      )
      .subscribe(() => {
        this.refreshGrid();
      });
  }

  onOptionChanged(e) {
    if (e.fullName.indexOf('filterValue') !== -1) {
      const dataGrid = e.component;
      const selectedKeys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(selectedKeys);
    }
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);

    const selectedLineItem: EstimateLineItem = this.selectedRows.value[0];
    if (selectedLineItem && e.selectedRowsData.length === 1) {
      this.selectedItemId.emit(selectedLineItem.id);
    }

    this.selectedItemIds = e.selectedRowsData.map((item) => item.id);
  }

  deleteSelectedRows() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowsData = dxGridInstance.getSelectedRowsData();

    for (const estimateLineItem of selectedRowsData) {
      if (estimateLineItem.annotationGroupId && estimateLineItem.isAutomaticFitting) {
        //set annotationGroupId to null to delete automatic fittings using saga.
        //there is no implementation for updating annotation after estimateLineItem is deleted, so the annotation will keep the estimateLineItemId that was deleted
        estimateLineItem.annotationGroupId = null;
        // added deselect to resolve a possible broken state if the audit fails to delete with only one item
        dxGridInstance.deselectAll();
      }
    }

    this.takeoffOrchestratorApi.startDeleteTakeoff({
      estimateLineItemIdList: selectedRowsData.map((row) => row.id),
      annotationGroupIdList: selectedRowsData.map((row) => row.annotationGroupId).filter((id) => id != null),
      estimateId: selectedRowsData[0].estimateId,
    });
    this.onToggleSpinner(true);
  }

  replaceSelectedRow() {
    this.replaceSelectedRowClicked.emit(this.selectedRows.value[0]);
  }

  unlinkLineItemAnnotation() {
    this.onToggleSpinner(true);
    this.takeoffOrchestratorApi.unlinkLineItemAnnotation({
      estimateLineItemId: this.selectedRows.value[0].id,
      estimateId: this.selectedRows.value[0].estimateId,
      annotationGroupId: this.selectedRows.value[0].annotationGroupId,
    });
  }

  linkAnnotation() {
    const lineItem = this.selectedRows.value[0];
    const lineItemType = this.getLineItemType(lineItem);
    this.estimateTakeoffFacade.linkAnnotation(lineItem.id, lineItem.itemDescription, lineItemType);
  }

  private getLineItemType(lineItem: EstimateLineItem): AnnotationGroupType {
    if (
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.Count) ||
      lineItem.measureType === ItemMeasureType.Count
    ) {
      return AnnotationGroupType.manualCountTakeoff;
    } else if (
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.Length) ||
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.LengthAndCount) ||
      lineItem.measureType === ItemMeasureType.Length
    ) {
      return AnnotationGroupType.lengthTakeoff;
    }
  }

  openCreateTypicalsDialog() {
    const selectedItems = this.cloneSelectedRows();
    if (this.isTypicalsGraphicalTakeoffEnabled()) {
      this.estimateTakeoffFacade.loadTypicalItemsDialog(selectedItems);
    } else {
      this.selectedItemsSignalService.setSelectedItems(selectedItems);
      // Navigating to the named outlet
      this.router.navigate([{ outlets: { aux: 'takeoff-typicals' } }]);
    }
  }

  onEditingStart(event) {
    //Prevent the user from editing the typicals cells
    if (event.data?.catalog === Catalog.Typical) {
      event.cancel = true;
      event.component.cancelEditData();
      return;
    }

    if (this.checkEditColumnDataFieldForWbs(event.column.dataField)) {
      const treeName = this.getWbsTreeNameFromDatafield(event.column.dataField);

      const tree = this.estimateWbsTrees.find((tree) => tree.name === treeName);

      const selectedWbsTag = this.takeoffWbsBuilderService.getWbsTagsForLineItems([event.data], [tree]).shift();

      this.hcuiWbsApi.setSelectedTags([selectedWbsTag]);
    }
  }

  openEditTypicalsDialog(selectedTypical: { id: any; estimateId: string }) {
    this.typicalsApi.getTypicalDefinition(selectedTypical.estimateId, selectedTypical.id);

    // Navigating to the named outlet
    this.router.navigate([{ outlets: { aux: 'takeoff-typicals' } }], { queryParams: { isEditTypicals: true } });
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row?.data.unitPrice === 0) {
      e.component.cancelEditData();
    }

    if (e.dataField === 'quantity' && !!e.row?.data.annotationGroupId) {
      e.component.cancelEditData();
    }

    const isCountColumn = e.name === 'count' && e.row?.data.measureType === ItemMeasureType.Length;
    const isLengthColumn = e.name === 'length' && e.row?.data.measureType === ItemMeasureType.Count;

    if (e.dataField === 'quantity' && (isLengthColumn || isCountColumn)) {
      e.component.cancelEditData();
    }

    if (e.parentType === 'filterRow' && e.cellTemplate === 'wbsAuditTrailExtendedCellTemplate') {
      e.editorOptions.onInitialized = ({ element, component }) => {
        element?.setAttribute('data-product-id', 'takeoffFilterByWbs');

        component.option('onContentReady', ({ component }) => {
          component._$list?.find('.dx-list-item').attr('data-product-id', 'wbsFilterOption');
        });
      };
    }
  }

  loadWbsLookUpData = (cell) => {
    const treeName = this.getWbsTreeNameFromDatafield(cell.column.dataField);
    const activeCategoryNodes: WbsNode[] = this.wbsTreeActiveNodesDictionary[treeName] ?? [];
    const categoryColor = this.estimateWbsTrees.find((tree) => tree.name === treeName)?.color;
    const wbsColumn = this.auditTrailGridColumnDefinition.workBreakdownExtendedColumns.find(
      (col) => col.name === cell.column.name
    );
    const isTypicalData = cell.data?.catalog === Catalog.Typical;

    if (cell.column.name === wbsColumn?.name) {
      return {
        wbsNodes: activeCategoryNodes,
        color: categoryColor,
        isReadOnly: isTypicalData,
      };
    }
  };

  lengthAndCountCellLookupData = (cell) => {
    const lengthColumn = this.auditTrailGridColumnDefinition.length.dataField;
    const countColumn = this.auditTrailGridColumnDefinition.count.dataField;
    let quantityToDisplay = null;
    let isReadOnlyCell = false;
    let showAnnotation = false;

    switch (cell.column.name) {
      case lengthColumn:
      case countColumn: {
        [quantityToDisplay, isReadOnlyCell, showAnnotation] = this.getCountLengthInfo(cell);
        return {
          cellText: quantityToDisplay,
          isReadOnly: isReadOnlyCell,
          showAnnotationIcon: showAnnotation,
        };
      }
    }
  };

  clearRowSelection() {
    this.mepGrid.dxGrid?.instance.deselectAll();
  }

  refreshGrid() {
    this.mepGrid?.dxGrid?.instance.refresh();
  }

  /**
   *  Use this method when you want to reload/refresh the grid after you delete a greater number of items/rows.
   */
  reloadGrid() {
    // you need to clear selection state since dxGrid maintains it separately from dataSource
    this.mepGrid?.dxGrid?.instance.clearSelection();
    this.mepGrid?.dxGrid?.instance.pageIndex(0);
    this.mepGrid?.dxGrid?.instance.getDataSource().reload();
    this.mepGrid?.dxGrid?.instance.repaint();
  }

  getWbsTreeNameFromDatafield(dataField: string) {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      const fieldName = dataField.charAt(0).toUpperCase() + dataField.slice(1);
      return fieldName;
    }
  }

  getCountLengthInfo(cellData) {
    let quantityToDisplay = null;
    let isReadOnlyCell = false;
    let shouldDisplayAnnotationIcon = true;

    const currentLineItem: EstimateLineItem = cellData.data;
    const columnName = cellData.column.name;
    const isWithAnnotation = !!currentLineItem.annotationGroupId;
    const isTypicalData = currentLineItem?.catalog === Catalog.Typical;

    switch (columnName) {
      case 'count': {
        if (
          AssemblyType.Count === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyCount;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Count) {
          quantityToDisplay = currentLineItem.quantity;
        } else {
          isReadOnlyCell = true;
          shouldDisplayAnnotationIcon = false;
        }
        break;
      }
      case 'length': {
        if (
          AssemblyType.Length === currentLineItem.assemblyType ||
          AssemblyType.LengthAndCount === currentLineItem.assemblyType
        ) {
          quantityToDisplay = currentLineItem.assemblyLength;
        } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
          quantityToDisplay = currentLineItem.quantity;
        } else {
          isReadOnlyCell = true;
          shouldDisplayAnnotationIcon = false;
        }
        break;
      }
    }

    isReadOnlyCell = isReadOnlyCell || isWithAnnotation || isTypicalData;
    const showAnnotation = shouldDisplayAnnotationIcon && isWithAnnotation;

    return [quantityToDisplay, isReadOnlyCell, showAnnotation];
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible.next(value);
  }

  private updateWbsFilterDataSource(treeId: string) {
    const updatedFilter = this.auditTrailGridColumnDefinition.updateWbsFilterDataSource(treeId);
    const dxGridInstance = this.mepGrid.dxGrid.instance;

    if (updatedFilter) {
      dxGridInstance.columnOption(updatedFilter.dataField, 'lookup', {
        ...dxGridInstance.columnOption(updatedFilter.dataField, 'lookup'),
        dataSource: updatedFilter.dataSource,
      });
    }
  }

  onCtrlAShortcut() {
    var event = window.event as KeyboardEvent;

    const key = event.which || event.keyCode;
    const ctrl = event.ctrlKey ? event.ctrlKey : key === 17 ? true : false;

    if (key === 65 && ctrl) {
      // key === 65 => the "A" key
      event.preventDefault();
    }
  }

  onClearSelection() {
    this.clearRowSelection();
  }

  onGridApiReady(gridApi) {
    this.mepGridApi.set(gridApi);
  }

  /**
   * Repaint the grid without reloading data source which makes a request to the server.
   * This is a workaround for issues with DevExtreme's virtual scrolling.
   */
  refreshGridWithoutDataReload() {
    if (!this.mepGrid?.dxGrid?.instance) return;

    setTimeout(() => {
      const gridInstance = this.mepGrid.dxGrid.instance;

      // Note: Using updateDimensions() left partially rendered a virtual row at the bottom of the grid
      // Use scrolling to clear rendering glitches in virtualized components without needing a full refresh
      const scrollable = gridInstance.getScrollable();
      if (scrollable) {
        // Get current positions
        const currentVerticalPosition = scrollable.scrollTop();
        const currentHorizontalPosition = scrollable.scrollLeft();

        // Only modify vertical scroll position while preserving horizontal position
        // First set vertical + 1px to trigger a refresh
        scrollable.scrollTo({ left: currentHorizontalPosition, top: currentVerticalPosition + 1 });
        // Then restore original vertical position
        scrollable.scrollTo({ left: currentHorizontalPosition, top: currentVerticalPosition });
      }
    }, 100);
  }

  private duplicateMultipleItems() {
    const selectedItems = this.cloneSelectedRows();
    this.selectedItemsSignalService.setSelectedItems(selectedItems);
    this.isMultipleDuplicateItemsPopUpVisible.emit(true);
  }

  private changeWorkBreakdowns() {
    const selectedItems = this.cloneSelectedRows();
    this.selectedItemsSignalService.setSelectedItems(selectedItems);
    this.isChangeWorkBreakdownsPopUpVisible.emit(true);
  }

  private cloneSelectedRows(): EstimateLineItem[] {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowsData = dxGridInstance.getSelectedRowsData();

    return cloneDeep(selectedRowsData);
  }

  private checkEditColumnDataFieldForWbs(dataField: string) {
    const treeName = this.getWbsTreeNameFromDatafield(dataField);
    return this.estimateWbsTrees.some((tree) => tree.name === treeName);
  }

  private countFilterExpression = (filterValue: any, selectedFilterOperation?: string) => {
    if (selectedFilterOperation == null) {
      selectedFilterOperation = '=';
    }

    if (selectedFilterOperation === 'between') {
      return [
        [
          ['quantity', '>=', filterValue[0]],
          'and',
          ['quantity', '<=', filterValue[1]],
          'and',
          ['measureType', '=', 'count'],
          'and',
          ['isAssembly', '=', false],
        ],
        'or',
        [
          ['assemblyCount', '>=', filterValue[0]],
          'and',
          ['assemblyCount', '<=', filterValue[1]],
          'and',
          [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ];
    }

    return [
      [
        ['quantity', selectedFilterOperation, filterValue],
        'and',
        ['measureType', '=', 'count'],
        'and',
        ['isAssembly', '=', false],
      ],
      'or',
      [
        ['assemblyCount', selectedFilterOperation, filterValue],
        'and',
        [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  };

  private lengthFilterExpression(filterValue: any, selectedFilterOperation?: string) {
    if (selectedFilterOperation == null) {
      selectedFilterOperation = '=';
    }

    if (selectedFilterOperation === 'between') {
      return [
        [
          ['quantity', '>=', filterValue[0]],
          'and',
          ['quantity', '<=', filterValue[1]],
          'and',
          ['measureType', '=', 'length'],
          'and',
          ['assemblyType', '<>', 'C'],
          'and',
          ['assemblyType', '<>', 'L'],
          'and',
          ['assemblyType', '<>', 'LnC'],
        ],
        'or',
        [
          ['assemblyLength', '>=', filterValue[0]],
          'and',
          ['assemblyLength', '<=', filterValue[1]],
          'and',
          [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
        ],
      ];
    }

    return [
      [
        ['quantity', selectedFilterOperation, filterValue],
        'and',
        ['measureType', '=', 'length'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyLength', selectedFilterOperation, filterValue],
        'and',
        [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }

  onContextMenuPreparing(e: ContextMenuPreparingEvent) {
    if (e.row.rowType !== 'data') {
      return;
    }

    if (this.mepGrid.dxGrid.instance.getSelectedRowsData()) {
      this.mepGrid.dxGrid.instance.selectRows([e.row.data.id], false);
    }

    runInInjectionContext(this.environmentInjector, () => {
      // Use the modern Angular API to create the standalone component
      const componentRef = createComponent(MepGridContextMenuComponent, {
        environmentInjector: this.environmentInjector,
      });

      // Set input properties
      componentRef.instance.rowData = e.row.data;
      componentRef.instance.menuOptions = this.contextMenuDefinition.getContextMenuDefinition();

      // Subscribe to output events
      componentRef.instance.menuItemClicked.subscribe(({ action, rowData }) => {
        // Handle menu item click based on action
        switch (action) {
          case 'delete':
            this.deleteItemFunctionality();
            break;

          default:
            console.log(`Menu action: ${action} for row:`, rowData);
        }
      });

      // Detect changes to ensure the component renders correctly
      componentRef.changeDetectorRef.detectChanges();

      // Return the component's DOM element
      const htmlElement = componentRef.location.nativeElement;

      e.items = [
        {
          // Use the rendered component as HTML content
          template: () => htmlElement,
        },
      ];
    });
  }

  private deleteItemFunctionality() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`estimateTakeoffFeature.deleteMultipleItemsConfirmationTitle`),
      message: this.translocoService.translate(`estimateTakeoffFeature.deleteMultipleItemsConfirmationMessage`),
      primaryButtonText: this.translocoService.translate(
        `estimateTakeoffFeature.deleteMultipleItemsConfirmationButton`
      ),
      secondaryButtonText: this.translocoService.translate(`estimateTakeoffFeature.deleteMultipleItemsCancelButton`),
      dialogWidth: '380px',
      useInnerHTML: true,
      wrapperClass: 'delete-items-dialog',
    });
    const deleteDialog = this.dialogService.deleteConfirmation(dialogOptions);
    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedRows();
      }
    });
  }

  ngOnDestroy() {
    this.selectedItemsSignalService.setSelectedItems([]);
    this.isAlive = false;
    this.unsubscribe$.next();
  }
}
