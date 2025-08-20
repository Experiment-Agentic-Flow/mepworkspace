import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Component, Inject, Input, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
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
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { map, mergeMap, take, takeUntil } from 'rxjs/operators';

import { AssembliesGridConfig } from './configuration/assemblies-grid-config';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CommonModule } from '@angular/common';
import { featureScopeName } from '../../transloco.scope';
import { Assembly, ContentList, CreateAssemblyRequest } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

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
  private deleteAssemblyButtonDisabled$ = new BehaviorSubject<boolean>(true);
  private deleteAssemblyButtonTooltip$ = new BehaviorSubject<string>('');
  selectedEstimateId: string;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() dragAndDropGroup = 'none';
  @Input() assemblyCategory: string;

  constructor(
    private gridConfig: AssembliesGridConfig,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService,
    private assembliesFacade: AssembliesFacade,
    private contentListManagementApi: ContentListManagementApi,
    private customAssembliesApi: CustomAssembliesApi,
    private estimatesApi: EstimatesApi,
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
      });

    this.estimatesApi.selectedEstimateId$.pipe(take(1)).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });

    this.deleteAssemblyButtonTooltip$.next(this.getDeleteAssemblyButtonTooltipText(false));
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
    this.isSpinnerVisible = false;
    this.hasAssemblies = false;
    if (this.gridOptions) {
      this.gridOptions.dataSource = null;
      this.gridOptions.selectedRowKeys = [];
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(this.assemblyCategory);
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.stateStoring.enabled = false;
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
          };
          this.assembliesFacade.duplicateAssembly(createAssemblyRequest);
          this.mepGridApi.deactivateReordering();
        },
        templateCssClass: 'theme-input-icon ticons ticons-content_copy action-icon',
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteAssemblyButton',
        disableItem$: this.deleteAssemblyButtonDisabled$,
        tooltipText$: this.deleteAssemblyButtonTooltip$,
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

      this.deleteAssemblyButtonDisabled$.next(false);
      this.deleteAssemblyButtonTooltip$.next(this.getDeleteAssemblyButtonTooltipText(true));

      if (this.assemblyCategory == AssemblyCategory.Designation) {
        this.customAssembliesApi
          .getTakeOffCount(this.selectedEstimateId, e.selectedRowsData[0].id)
          .pipe(take(1))
          .subscribe((count) => {
            this.deleteAssemblyButtonDisabled$.next(count !== 0);
            this.deleteAssemblyButtonTooltip$.next(this.getDeleteAssemblyButtonTooltipText(true, count));
          });
      }
    }
  }

  private getDeleteAssemblyButtonTooltipText(assemblySelected: boolean, itemTakeOffCount: number = 0): string {
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      if (assemblySelected) {
        return itemTakeOffCount === 0
          ? this.translocoService.translate('assemblies.assembliesGrid.deleteDesignationButtonTooltip')
          : this.translocoService.translate('assemblies.assembliesGrid.deleteDesignationButtonDisabledDetailedTooltip');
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
}
