import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { Component, Inject, Input, OnDestroy, OnInit, Signal, signal, ViewChild } from '@angular/core';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  createScrollOptions,
  MepGridApi,
  MEPGridComponent,
  MEPGridOptions,
  RowMove,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
  SharedUserInterfaceMepToolbarModule,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { combineLatest, Observable, of, Subject } from 'rxjs';
import { map, mergeMap, takeUntil } from 'rxjs/operators';

import { AssembliesGridConfig } from './configuration/assemblies-grid-config';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CommonModule } from '@angular/common';
import { featureScopeName } from '../../transloco.scope';
import { Assembly, ContentList, CreateAssemblyRequest } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

const assembliesGrid_settingsKey = 'assembliesGridState';
const designationsGrid_settingsKey = 'designationsGridState';

@Component({
  selector: 'mep-assemblies-grid',
  templateUrl: './assemblies-grid.component.html',
  styleUrls: ['./assemblies-grid.component.scss'],
  imports: [
    CommonModule,
    TranslocoDirective,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepGridModule,
  ],
  providers: [{ provide: ContentListManagementApi, useExisting: ContentListManagementApiService }],
})
export class AssembliesGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();

  displayListNameToolbarItem: MEPToolbarItem = {
    location: 'before',
  };

  hasNoLists: boolean;
  hasAssemblies = false;
  isSpinnerVisible = false;
  sortedAssemblies: Assembly[] = [];
  gridOptions: MEPGridOptions;
  lists: ContentList[];
  selectedListId: string;
  private selectedAssembly: Assembly;
  toolbarItems = [];
  draggedRowIndex = -1;
  private listNameItem: MEPToolbarItem;
  assembliesLoaded$: Observable<boolean>;
  translationScope: ProviderScope;
  private mepGridApi: MepGridApi;
  listsLoaded: Signal<boolean>;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() dragAndDropGroup = 'none';
  @Input() assemblyCategory: string;

  constructor(
    private gridConfig: AssembliesGridConfig,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService,
    private assembliesFacade: AssembliesFacade,
    private contentListManagementApi: ContentListManagementApi,
    private userSettingsApi: UserSettingsApi,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);
  }

  ngOnInit(): void {
    //Wait for translation to be loaded before setting up the grid
    this.translocoService
      .selectTranslate('assembliesGrid.createAssemblyButton', {}, this.translationScope)
      .pipe(
        mergeMap(() => {
          this.setToolbarItems();
          return of(this.setupGridOptions());
        })
      )
      .subscribe(() => {
        this.contentListManagementApi.lists$.pipe(takeUntil(this.unsubscribe$)).subscribe((lists) => {
          this.lists = lists;
          this.hasNoLists = !lists || lists.length === 0;
        });

        this.contentListManagementApi.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
          this.clearDataSource();
          // If there is only one list and the selected list becomes undefined, it means there are no remaining lists
          if (this.lists.length === 1 && list === undefined) {
            this.hasNoLists = true;
          }
          this.selectedListId = list?.id;
          if (list) {
            this.assembliesFacade.loadAssemblies(this.selectedListId);
            if (this.assemblyCategory === AssemblyCategory.Designation) {
              this.listNameItem.text = this.translocoService.translate(
                'assemblies.assembliesGrid.viewDesignationInList',
                {
                  list: list.description,
                }
              );
            } else {
              this.listNameItem.text = this.translocoService.translate('assemblies.assembliesGrid.viewAssemblyInList', {
                list: list.description,
              });
            }
          }
        });

        this.assembliesFacade.assemblies$.pipe(takeUntil(this.unsubscribe$)).subscribe((assemblies) => {
          this.sortedAssemblies = assemblies;
          this.hasAssemblies = assemblies.length > 0;
          this.gridOptions.dataSource = this.sortedAssemblies;
        });

        this.assembliesFacade.selectedAssembly$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedAssembly) => {
          this.selectedAssembly = selectedAssembly; // Can be null
          const hasSelectedKey =
            this.selectedAssembly?.id && this.sortedAssemblies.some((item) => item.id === this.selectedAssembly.id);

          if (hasSelectedKey) {
            this.gridOptions.selectedRowKeys = [this.selectedAssembly.id];
            setTimeout(() => {
              this.mepGrid?.dxGrid.instance.selectRows([this.selectedAssembly.id], false);
            }, 500);
          } else {
            this.gridOptions.selectedRowKeys = [];
            this.assembliesFacade.selectAssembly(null);
          }
        });

        this.assembliesLoaded$ = this.assembliesFacade.assembliesLoaded$;

        this.assembliesFacade.isSpinnerVisible$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSpinnerVisible) => {
          this.isSpinnerVisible = isSpinnerVisible;
        });

        this.assembliesFacade.assemblyMovedSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
          this.reloadGrid();
        });

        this.assembliesFacade.showOrderedContent();

        this.listsLoaded = this.contentListManagementApi.listsLoaded;
      });
  }

  onGridApiReady(gridApi) {
    this.mepGridApi = gridApi;
  }

  private reloadGrid() {
    this.assembliesFacade.loadAssemblies(this.selectedListId);
  }

  deleteSelectedAssembly(assemblyId: string) {
    const dialogOptions = createDialogOptions({
      message:
        this.assemblyCategory === AssemblyCategory.Designation
          ? this.translocoService.translate('assemblies.assembliesGrid.permanentlyDeleteDesignation')
          : this.translocoService.translate('assemblies.assembliesGrid.permanentlyDeleteAssembly'),
      primaryButtonText: this.translocoService.translate('assemblies.deleteConfirmButtonText'),
      secondaryButtonText: this.translocoService.translate('assemblies.deleteCancelButtonText'),
    });
    const deleteDialog = this.mepDialog.customDialog(dialogOptions);

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.assembliesFacade.deleteAssembly(assemblyId, this.assemblyCategory);
      }
    });
  }

  private clearDataSource() {
    this.hasAssemblies = false;
    if (this.gridOptions) {
      this.gridOptions.dataSource = null;
      this.gridOptions.selectedRowKeys = [];
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.assemblyCategory);
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.allowColumnResizing = true;
    this.gridOptions.columnResizingMode = 'widget';
    this.gridOptions.columnMinWidth = 50;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });

    // Enable state storing for column widths per user
    const settingsKey =
      this.assemblyCategory === AssemblyCategory.Designation
        ? designationsGrid_settingsKey
        : assembliesGrid_settingsKey;

    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customSave: (state) => {
        this.customSave(state, settingsKey);
      },
      customLoad: () => {
        return this.customLoad(settingsKey);
      },
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'duplicateAssemblyButton',
        disableItem$: this.assembliesFacade.selectedAssembly$.pipe(map((row) => !Boolean(row))),
        tooltipText$: this.assembliesFacade.selectedAssembly$.pipe(
          map((row) => {
            if (this.assemblyCategory === AssemblyCategory.Designation) {
              return row
                ? this.translocoService.translate('assemblies.assembliesGrid.duplicateDesignationButtonTooltip')
                : this.translocoService.translate(
                    'assemblies.assembliesGrid.duplicateDesignationButtonDisabledTooltip'
                  );
            } else {
              return row
                ? this.translocoService.translate('assemblies.assembliesGrid.duplicateButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.duplicateButtonDisabledTooltip');
            }
          })
        ),
        itemClicked: (action: MEPToolbarItem) => {
          const createAssemblyRequest: CreateAssemblyRequest = {
            listId: this.selectedListId,
            assemblyId: this.selectedAssembly.id,
            description: this.selectedAssembly.description,
            assemblyCategory: this.assemblyCategory,
            assemblyType: this.selectedAssembly.assemblyType,
          };
          this.assembliesFacade.duplicateAssembly(createAssemblyRequest);
          this.mepGridApi.deactivateReordering();
        },
        templateCssClass: 'theme-input-icon ticons ticons-content_copy action-icon',
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteAssemblyButton',
        disableItem$: combineLatest([
          this.assembliesFacade.selectedDesignationInUse$,
          this.assembliesFacade.selectedAssembly$,
        ]).pipe(map(([inUse, assembly]) => inUse || !Boolean(assembly))),
        tooltipText$: combineLatest([
          this.assembliesFacade.selectedDesignationInUse$,
          this.assembliesFacade.selectedAssembly$,
        ]).pipe(map(([inUse, assembly]) => this.getDeleteAssemblyButtonTooltipText(Boolean(assembly), inUse))),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedAssembly(this.selectedAssembly.id);
        },
      },
      {
        ...defaultEditToolbarItem,
        id: 'editAssemblyButton',
        disableItem$: this.assembliesFacade.selectedAssembly$.pipe(map((row) => !Boolean(row))),
        tooltipText$: this.assembliesFacade.selectedAssembly$.pipe(
          map((row) => {
            if (this.assemblyCategory === AssemblyCategory.Designation) {
              return row
                ? this.translocoService.translate('assemblies.assembliesGrid.editDesignationButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.editDesignationButtonDisabledTooltip');
            } else {
              return row
                ? this.translocoService.translate('assemblies.assembliesGrid.editButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.editButtonDisabledTooltip');
            }
          })
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.editAssembly();
        },
      },
      this.createAssemblyButton(),
      this.listNameItem,
    ];
    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.rowDragging = {
      group: this.dragAndDropGroup,
      allowDropInsideItem: false,
      allowReordering: false,
      showDragIcons: false,
      onDragStart: this.onDragStart,
      container: '#assembliesGrid',
    };
    this.gridOptions.toolbarOptions.reorderItems.isVisible = signal(true);
  }

  setToolbarItems() {
    this.displayListName();
    this.toolbarItems = [this.createAssemblyButton(), this.listNameItem] as MEPToolbarItem[];
  }

  createDisplayListNameToolbarItem = (item: Partial<MEPToolbarItem>): MEPToolbarItem => {
    return { ...this.displayListNameToolbarItem, ...item };
  };

  onRowDblClick = (e) => {
    this.assembliesFacade.loadAssemblyItems(this.selectedAssembly.id, this.assemblyCategory);
  };

  onSelectionChanged(e) {
    if (e.selectedRowsData && e.selectedRowsData[0]) {
      this.assembliesFacade.selectAssembly(e.selectedRowsData[0]);
    }
  }

  private getDeleteAssemblyButtonTooltipText(assemblySelected: boolean, itemInUse: boolean): string {
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      if (assemblySelected) {
        return itemInUse
          ? this.translocoService.translate('assemblies.assembliesGrid.deleteDesignationButtonInUseTooltip')
          : this.translocoService.translate('assemblies.assembliesGrid.deleteDesignationButtonTooltip');
      }
      return this.translocoService.translate('assemblies.assembliesGrid.deleteDesignationButtonDisabledTooltip');
    }

    return assemblySelected
      ? this.translocoService.translate('assemblies.assembliesGrid.deleteButtonTooltip')
      : this.translocoService.translate('assemblies.assembliesGrid.deleteButtonDisabledTooltip');
  }

  onDragStart = (e) => {
    this.draggedRowIndex = e.fromIndex;
    const assembly = this.mepGrid.dxGrid.instance.getDataSource().items()[e.fromIndex];
    this.assembliesFacade.selectAssembly(assembly);
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  createAssembly() {
    this.assembliesFacade.createAssembly(this.assemblyCategory);
  }

  createAssemblyButton() {
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      return createToolbarItem({
        ...defaultCreateToolbarItem,
        disableItem$: of(false),
        id: 'createDesignationButton',
        text: this.translocoService.translate('assemblies.assembliesGrid.createDesignationButton'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createAssembly();
        },
      });
    } else {
      return createToolbarItem({
        ...defaultCreateToolbarItem,
        disableItem$: of(false),
        id: 'createAssemblyButton',
        text: this.translocoService.translate('assemblies.assembliesGrid.createAssemblyButton'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createAssembly();
        },
      });
    }
  }

  displayListName() {
    this.listNameItem = this.createDisplayListNameToolbarItem({
      cssClass: 'displayListName',
    });
  }

  private editAssembly() {
    this.assembliesFacade.loadAssemblyItems(this.selectedAssembly.id, this.assemblyCategory);
  }

  onRowMoved(e: RowMove) {
    this.assembliesFacade.moveAssembly(e.itemToMove.id, e.lowerBoundKey, e.upperBoundKey);
  }

  private customLoad(gridStoreKey: string): any {
    return this.userSettingsApi.userSettings()?.[gridStoreKey];
  }

  private customSave(state: any, gridStoreKey: string) {
    // Store only column settings (width, order, visibility)
    const settingsToStore = {
      columns: state.columns,
    };
    this.userSettingsApi.updateUserSettings(gridStoreKey, settingsToStore);
  }
}
