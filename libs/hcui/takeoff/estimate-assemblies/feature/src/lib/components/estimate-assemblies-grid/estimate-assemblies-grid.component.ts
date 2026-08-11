import {
  Component,
  effect,
  HostListener,
  inject,
  Input,
  OnDestroy,
  OnInit,
  output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  EstimateAssembliesDataSourceBuilderService as EstimateAssembliesDatasourceBuilderService,
  EstimateAssembliesGridFacade,
} from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { MEPGridComponent, MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { EstimateAssembliesGridColumnDefinition } from './configuration/estimate-assemblies-grid-column-definition';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { AssemblyRollupView } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Component({
  selector: 'mep-estimate-assemblies-takeoff-grid',
  templateUrl: './estimate-assemblies-grid.component.html',
  styleUrls: ['./estimate-assemblies-grid.component.scss'],
  providers: [EstimateAssembliesGridFacade, EstimateAssembliesDatasourceBuilderService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateAssembliesGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('noDataTextTemplate') noDataTextTemplate: TemplateRef<any>;

  gridOptions: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  dataSource: DataSource;
  @Input() deselectRow: Observable<boolean>;
  @Input() isGridEditingDisabled = false;
  @Input() isToolbarVisible = true;
  @Input() gridStoreKey = 'estimate-assemblies-grid';

  takeoffAssemblyClicked = output<AssemblyRollupView>();
  assemblySelected = output<AssemblyRollupView>();

  private selectedRows = new BehaviorSubject<AssemblyRollupView[]>(undefined);
  private datasourceBuilder = inject(EstimateAssembliesDatasourceBuilderService);
  private coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly itemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    private columnDefinitions: EstimateAssembliesGridColumnDefinition,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private estimateAssembliesGridFacade: EstimateAssembliesGridFacade,
    private viewContainerRef: ViewContainerRef,
    private estimateTakeoffApi: EstimateTakeoffApi
  ) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.setUpGridOptions();

    // Refresh grid when assembly is replaced using signal effect
    effect(() => {
      if (this.estimateTakeoffApi.isAssemblyReplaced()) {
        // Clear selection before refresh as the grid tries to restore selection by key which
        // triggers a phantom fetch for the replaced item that no longer exists in the data source.
        this.clearRowSelection();
        this.refreshGrid();
      }
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.addNoDataText({
      component: this.mepGrid.dxGrid.instance,
    });
  }

  ngOnInit() {
    this.dataSource = this.datasourceBuilder.getDataSource();

    this.stateService.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `${this.gridStoreKey}-user-state-${userId}`;
      const descriptionColumn = this.gridOptions.columns.find((c) => c.dataField == 'itemDescription');
      if (descriptionColumn) descriptionColumn.allowEditing = !this.isGridEditingDisabled;
    });
    this.gridOptions.dataSource = this.dataSource;
    this.gridOptions.toolbarOptions.visible = this.isToolbarVisible;
    this.deselectRow?.pipe(takeUntil(this.unsubscribe$)).subscribe((deselectRow) => {
      if (deselectRow) {
        this.mepGrid.dxGrid?.instance.deselectAll();
      }
    });

    this.gridOptions.onRowUpdated = (e) => {
      this.itemUpdateNotificationsService.notifyEstimateItemUpdate();
    };

    this.coreTakeoffApi.takeoffSaved$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.refreshGrid();
    });

    this.estimateAssembliesGridFacade.refreshEstimateAssemblies$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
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
    this.gridOptions.remoteOperations = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.selectTextOnEditStart = true;
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.keyboardNavigation.editOnKeyPress = true;
    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: AssemblyRollupView[] }) => {
      this.selectedRows.next(e.selectedRowsData);
      if (e.selectedRowsData.length === 1) {
        this.assemblySelected.emit(e.selectedRowsData[0]);
      }
    };
    this.gridOptions.errorRowEnabled = false;
    this.gridOptions.onDataErrorOccurred = (grid) => {
      grid.component.cancelEditData();
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows?.length > 0))),
        text: this.translocoService.translate('takeoffEstimateAssembliesFeature.estimateAssembly.takeoff'),
        itemClicked: (_) => {
          const selectedEstimateAssembly = this.selectedRows.value[0];
          this.takeoffAssemblyClicked.emit(selectedEstimateAssembly);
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

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.createdDate,
      this.columnDefinitions.lastUpdatedDate,
    ];
  }

  private addNoDataText(event: any) {
    const noDataSpan = event.component.element().querySelector('.dx-datagrid-nodata');

    this.viewContainerRef.clear();
    const view = this.viewContainerRef.createEmbeddedView(this.noDataTextTemplate);

    view.rootNodes.forEach((node) => {
      noDataSpan.appendChild(node);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  clearRowSelection() {
    this.mepGrid.dxGrid?.instance.deselectAll();
  }

  private refreshGrid() {
    this.mepGrid.dxGrid?.instance.refresh();
  }
}
