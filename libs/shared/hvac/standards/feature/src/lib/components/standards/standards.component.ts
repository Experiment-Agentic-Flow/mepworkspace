import {
  AfterContentChecked,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { HvacStandardsFacade, ShopDcsService } from '@hcworkspace/shared/hvac/standards/data-access';
import { PressureClass, Shape, ShopStandard, UiStandard } from '@hcworkspace/shared/hvac/standards/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  createToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  defaultAddToolbarItem,
  MEPToolbarItem,
  defaultCustomButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject, BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, mergeMap, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService, TranslocoModule, TRANSLOCO_SCOPE, ProviderScope } from '@jsverse/transloco';
import { DxPopupComponent, DxPopupModule } from 'devextreme-angular';
import { MepTreeComponent, SharedUserInterfaceMepTreeModule } from '@hcworkspace/shared/user-interface/mep-tree';
import dxTreeView from 'devextreme/ui/tree_view';
import { ManageDialogHandler } from './manage-dialog-handler';
import {
  Breadcrumb,
  SharedUserInterfaceMepNavigationBreadcrumbsModule,
} from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { PressureClassesComponent } from '../pressure-classes/pressure-classes.component';
import { ActivatedRoute } from '@angular/router';
import { ImportDialogHandler } from './import-dialog-handler';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { cloneDeep } from 'lodash';
import { ManageDialogComponent } from '../manage-dialog/manage-dialog.component';
import { ImportDialogComponent } from '../import-dialog/import-dialog.component';
import { DxTemplateModule } from 'devextreme-angular/core';
import { StandardPropertiesComponent } from '../standard-properties/standard-properties.component';
import { CreatePopoverMenuComponent } from './create-popover-menu/create-popover-menu.component';
import { NgIf, NgClass, AsyncPipe } from '@angular/common';
import { AngularSplitModule } from 'angular-split';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-hvac-standards',
  templateUrl: './standards.component.html',
  styleUrls: ['./standards.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    AngularSplitModule,
    NgIf,
    CreatePopoverMenuComponent,
    SharedUserInterfaceMepTreeModule,
    PressureClassesComponent,
    StandardPropertiesComponent,
    NgClass,
    DxPopupModule,
    DxTemplateModule,
    ImportDialogComponent,
    ManageDialogComponent,
    AsyncPipe,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class StandardsComponent implements OnInit, OnDestroy, AfterContentChecked {
  @ViewChild('manageDialog') dialog: DxPopupComponent;
  @ViewChild('importDialog') importDialog: DxPopupComponent;
  @ViewChild('mepTree') mepTree: MepTreeComponent;
  @ViewChild('selectStandard', { static: true }) selectStandard: TemplateRef<any>;
  @ViewChild('pressureClasses') pressureClasses: PressureClassesComponent;

  private readonly unsubscribe$ = new Subject<void>();
  standardsDataSource: UiStandard[];
  dialogParameters = undefined;
  importDialogParameters = undefined;
  toolbarItems = [];
  isSpinnerVisible = false;
  selectedStandardItem: UiStandard = undefined;
  selectedPressureClassItem: PressureClass = undefined;
  treeView: dxTreeView;
  expandedStandards = [];
  isEditDisabled$ = new BehaviorSubject(true);
  isImportDisabled$ = new BehaviorSubject(true);
  isDeleteDisabled$ = new BehaviorSubject(true);
  isPressureClassSelected$ = new BehaviorSubject(false);
  isDialogVisible$ = new BehaviorSubject(false);
  isImportDialogVisible$ = new BehaviorSubject(false);
  manageDialogHandler: ManageDialogHandler;
  importDialogHandler: ImportDialogHandler;
  isAddTreeItemPopoverVisible = false;
  defaultBreadcrumbs: Breadcrumb[] = [];
  breadcrumbs: Breadcrumb[] = [];
  selectedProjectId: string;
  selectedProjectName: string;
  shopStandardDataSource: ShopStandard[];
  translationScope: ProviderScope;

  constructor(
    private readonly shopDcsService: ShopDcsService,
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly projectsFacade: ProjectsFacade,
    private readonly translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private cdref: ChangeDetectorRef,
    private route: ActivatedRoute,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);
    this.manageDialogHandler = new ManageDialogHandler(hvacStandardsFacade, translocoService, this.isDialogVisible$);
    this.importDialogHandler = new ImportDialogHandler(
      hvacStandardsFacade,
      translocoService,
      this.isImportDialogVisible$
    );
  }

  //This is required to check for binding changes in the tree-view DataSource
  //If missing it will throw errors in development mode
  ngAfterContentChecked() {
    this.cdref.detectChanges();
  }

  ngOnInit(): void {
    this.hvacStandardsFacade.setSelectedStandard(undefined);

    this.selectedProjectId = this.route.snapshot.paramMap.get('projectId');
    this.hvacStandardsFacade.setSelectedProject(this.selectedProjectId);

    this.hvacStandardsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacStandardsFacade.loadStandards(shopId, this.selectedProjectId);
    });
    this.hvacStandardsFacade.selectedShopId$
      .pipe(
        take(1),
        mergeMap((shopID) => {
          return this.shopDcsService.getAllShopStandards(shopID);
        })
      )
      .subscribe((standards) => {
        this.shopStandardDataSource = standards;
        if (this.shopStandardDataSource && this.shopStandardDataSource.length > 0) {
          this.isImportDisabled$.next(false);
        }
      });

    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedStandardId$))
      .subscribe(([storeStandards, selectedStandardId]) => {
        let standards = cloneDeep(storeStandards);
        if (standards && standards.length > 0) {
          standards.forEach((standard) => {
            //Manually set the expanded field when the state is refreshed based on the expandedStandards list
            standard['expanded'] = this.expandedStandards.includes(standard.id);
            if (standard.pressureClasses) {
              this.standardsDataSource?.map((dataSourceStandard) => {
                // this only needs to happen if a pressure is added
                if (
                  dataSourceStandard.id === standard.id &&
                  dataSourceStandard.pressureClasses?.length < standard.pressureClasses?.length
                ) {
                  standard.pressureClasses.forEach((pressureClass) => {
                    // this is needed to stop dx from showing the wrong item as selected after sort
                    pressureClass['selected'] = false;
                  });
                }
              });

              standard.pressureClasses.sort((a, b) => a.name.localeCompare(b.name));
            }
          });
          this.standardsDataSource = standards.sort((a, b) => a.name.localeCompare(b.name));

          if (selectedStandardId) {
            this.selectedStandardItem = standards.find((standard) => standard.id === selectedStandardId);
            this.setStandardBreadcrumbs(selectedStandardId, this.selectedStandardItem.name);
            this.isPressureClassSelected$.next(false);
            this.selectedPressureClassItem = undefined;
            // stops the refresh of TreeView from flashing
            this.mepTree.treeView.instance.beginUpdate();
            // TreeView doesn't show the existing selected record without this timeout
            setTimeout(() => {
              const scrollTop = this.mepTree.treeView.instance.getScrollable().scrollTop();
              this.mepTree.treeView.instance.unselectAll();
              this.mepTree.treeView.instance.selectItem(selectedStandardId);
              if (this.expandedStandards.find((expandedStandardId) => expandedStandardId === selectedStandardId)) {
                this.mepTree.treeView.instance.expandItem(selectedStandardId);
              }
              // allows the TreeView to repaint after updates
              this.mepTree.treeView.instance.endUpdate();
              this.mepTree.treeView.instance.getScrollable().scrollTo(scrollTop);
              this.isEditDisabled$.next(false);
              this.isDeleteDisabled$.next(false);
            });
          } else {
            this.selectedStandardItem = undefined;
          }

          // used to check if the pressure class was edited
          if (this.selectedPressureClassItem) {
            const pressureClass = this.getSelectedStandard()?.pressureClasses?.find(
              (pressureClass) => pressureClass.id === this.selectedPressureClassItem.id
            );
            if (!pressureClass) {
              this.selectedPressureClassItem = undefined;
            } else if (this.selectedPressureClassItem.name !== pressureClass.name) {
              // If the name was changed, reselect this pressureClass since the source data list was refreshed
              // Note: that's because we can only change the name at this time.
              // Checking (this.selectedPressureClassItem !== pressureClass) is not valid since the
              // property values might be different (e.g. expanded, selected, which are added by devextreme)
              this.setSelectedPressureClass(pressureClass.id, true);
            }
          }
        } else {
          this.standardsDataSource = [];
          this.selectedStandardItem = undefined;
          this.selectedPressureClassItem = undefined;
        }
      });

    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedPressureClassId) => {
        if (selectedPressureClassId) {
          this.setSelectedPressureClass(selectedPressureClassId);
          this.isEditDisabled$.next(false);
          this.isDeleteDisabled$.next(false);
          this.isPressureClassSelected$.next(true);
        } else {
          this.isPressureClassSelected$.next(false);
        }
      });

    // this delay is used to ensure the value is not in conflict with the store
    this.hvacStandardsFacade.isSpinnerVisible$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSpinnerVisible) => {
      this.isSpinnerVisible = isSpinnerVisible;
    });

    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      if (selectedProject) {
        this.selectedProjectName = selectedProject.name;
      }
    });

    this.translocoService
      .selectTranslate('hvacStandards.navigation.landing', {}, this.translationScope)
      .pipe(take(1))
      .subscribe((payload) => {
        this.setupBreadcrumbs();
        this.setToolbarItems();
      });
  }

  setupBreadcrumbs() {
    let landingPageBreadcrumb = {
      id: 'landingPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.landing'),
      path: '/',
    };
    if (this.selectedProjectId) {
      // If a project is selected, we need to add it to the breadcrumbs
      this.defaultBreadcrumbs = [
        landingPageBreadcrumb,
        {
          id: this.selectedProjectId,
          name: this.selectedProjectName,
          path: 'projects/',
        },
        {
          id: 'projectStandardsBreadcrumb',
          name: this.translocoService.translate('hvacStandards.navigation.projectStandards'),
        },
      ];
    } else {
      this.defaultBreadcrumbs = [
        landingPageBreadcrumb,
        {
          id: 'standardsPageBreadcrumb',
          name: this.translocoService.translate('hvacStandards.navigation.standards'),
        },
      ];
    }
    this.breadcrumbs = this.defaultBreadcrumbs;
  }

  setToolbarItems(): void {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.isImportDisabled$,
        visible: this.selectedProjectId ? true : false,
        id: 'importStandard',
        tooltipText: this.translocoService.translate('hvacStandards.standards.importTooltip'),
        imageSrc: 'assets/images/import.svg',
        templateCssClass: 'theme-input-icon action-icon',
        iconOnly: true,
        itemClicked: (action: MEPToolbarItem) => {
          this.openImpportStandardDialog();
        },
      }),
      createToolbarItem({
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.selectStandard,
        disableItem$: of(false),
        location: 'before',
        hideItem$: of(false),
        id: 'selectStandard',
      }),
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        disableItem$: this.isDeleteDisabled$,
        tooltipText$: this.getDeleteItemTooltip(),
        id: 'deleteStandard',
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedItem();
        },
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: this.isEditDisabled$,
        tooltipText$: this.getEditItemTooltip(),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          this.editSelectedItem();
        },
      }),
      createToolbarItem({
        ...defaultAddToolbarItem,
        //Temporary disable tooltip in order to unblock e2e development
        //The tooltip will block the Add button and will not dissapear after you click it
        //tooltipText$: this.getAddItemTooltip(),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          // Show/Hide the add item popover menu
          this.isAddTreeItemPopoverVisible = !this.isAddTreeItemPopoverVisible;
        },
      }),
    ] as MEPToolbarItem[];
  }

  deleteSelectedItem() {
    if (this.isPressureClassSelected$.value) {
      this.deletePressureClass(this.selectedPressureClassItem.id);
    } else {
      this.deleteStandard(this.selectedStandardItem);
    }
  }

  deleteStandard(standard: UiStandard): void {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        // reset the state of the standard to be deleted in case of failure
        this.mepTree.treeView.instance.collapseItem(standard.id);
        this.mepTree.treeView.instance.unselectItem(standard.id);

        this.expandedStandards = this.expandedStandards.filter(
          (expandedStandardId) => expandedStandardId !== standard.id
        );
        this.hvacStandardsFacade.deleteStandard(standard);
        this.selectedStandardItem = undefined;
        this.isEditDisabled$.next(true);
        this.isDeleteDisabled$.next(true);
        this.standardsDataSource = [
          ...this.standardsDataSource.filter((dataStandard) => dataStandard.id !== standard.id),
        ];
        this.onBreadcrumbSelected(1);
      }
    });
  }

  deletePressureClass(pressureClassId): void {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        // reset the state of the pressure class to be deleted in case of failure
        this.mepTree.treeView.instance.unselectItem(pressureClassId);

        this.hvacStandardsFacade.deletePressureClass(pressureClassId);
        this.selectedPressureClassItem = undefined;
        this.isEditDisabled$.next(true);
        this.isDeleteDisabled$.next(true);
        this.standardsDataSource = [
          ...this.standardsDataSource.map((standard) => {
            if (standard.pressureClasses) {
              standard.pressureClasses = [
                ...standard.pressureClasses.filter((pressureClass) => pressureClass.id !== pressureClassId),
              ];
            }
            return standard;
          }),
        ];
        this.onBreadcrumbSelected(1);
      }
    });
  }

  editSelectedItem() {
    if (this.isPressureClassSelected$.value) {
      this.openEditPressureClassDialog();
    } else {
      this.openEditStandardDialog();
    }
  }

  openImpportStandardDialog(): void {
    this.importDialogParameters = this.importDialogHandler.createImportDialog(this.shopStandardDataSource);
    this.isImportDialogVisible$.next(true);
    this.importDialog.instance.show();
  }

  openEditPressureClassDialog(): void {
    this.dialogParameters = this.manageDialogHandler.createEditPressureDialog(
      this.selectedPressureClassItem,
      this.getSelectedStandard()
    );
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  openEditStandardDialog(): void {
    this.dialogParameters = this.manageDialogHandler.createEditStandardDialog(this.selectedStandardItem);
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  openAddStandardDialog(): void {
    this.dialogParameters = this.manageDialogHandler.createAddStandardDialog();
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  openAddPressureDialog(): void {
    this.dialogParameters = this.manageDialogHandler.createAddPressureDialog(this.getSelectedStandard());
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  getSelectedStandard(): UiStandard {
    if (this.selectedStandardItem) {
      return this.selectedStandardItem;
    } else if (this.selectedPressureClassItem) {
      return this.standardsDataSource.find((standard) =>
        standard.pressureClasses.find((pressureClass) => pressureClass.id === this.selectedPressureClassItem.id)
      );
    }
    return undefined;
  }

  //Temporary disabled
  // getAddItemTooltip(): Observable<string> {
  //   return of(this.translocoService.translate('hvacStandards.standards.addTooltip'));
  // }

  getEditItemTooltip(): Observable<string> {
    return combineLatest([this.isEditDisabled$, this.isPressureClassSelected$]).pipe(
      map(([isEditDisabled, isPressureClassSelected]) => {
        if (isEditDisabled) {
          return this.translocoService.translate('hvacStandards.standards.editTooltip.editDisabledTooltip');
        }
        if (isPressureClassSelected) {
          return this.translocoService.translate('hvacStandards.standards.editTooltip.editPressureTooltip');
        }
        return this.translocoService.translate('hvacStandards.standards.editTooltip.editStandardTooltip');
      })
    );
  }

  getDeleteItemTooltip(): Observable<string> {
    return combineLatest([this.isDeleteDisabled$, this.isPressureClassSelected$]).pipe(
      map(([isDeleteDisabled, isPressureClassSelected]) => {
        if (isDeleteDisabled) {
          return this.translocoService.translate('hvacStandards.standards.deleteTooltip.deleteDisabledTooltip');
        }
        if (isPressureClassSelected) {
          return this.translocoService.translate('hvacStandards.standards.deleteTooltip.deletePressureTooltip');
        }
        return this.translocoService.translate('hvacStandards.standards.deleteTooltip.deleteStandardTooltip');
      })
    );
  }

  onItemClick(event): void {
    // if it does have the pressureClasses property, it's a standard
    if (event.itemData.pressureClasses) {
      this.setSelectedStandard(event.itemData.id);
      this.selectedStandardItem = event.itemData;
    }
    // otherwise, it's a pressure class
    else {
      this.hvacStandardsFacade.setSelectedPressureClass(event.itemData.id);
    }

    // officially recommended solution to disallow deselect:
    // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
    });
  }

  setSelectedStandard(standardId) {
    if (this.selectedStandardItem?.id === standardId) {
      // Same item selected, nothing to do
      return;
    }
    this.mepTree.treeView.instance.expandItem(standardId);
    this.hvacStandardsFacade.loadPressureClasses(standardId);
    this.hvacStandardsFacade.setSelectedStandard(standardId);
  }

  setStandardBreadcrumbs(id, name) {
    this.breadcrumbs = [...this.defaultBreadcrumbs, { id, name }];
  }

  setSelectedPressureClass(pressureClassId, override = false) {
    if (!override) {
      if (this.selectedPressureClassItem?.id === pressureClassId) {
        // Same item selected, nothing to do
        return;
      }
      if (this.pressureClasses) {
        this.pressureClasses.selectedShape = Shape.Rectangular;
      }
    }

    const pressureClassStandard = this.standardsDataSource.find((standard) =>
      standard.pressureClasses.find((pressureClass) => pressureClass.id === pressureClassId)
    );
    const pressureClass = pressureClassStandard.pressureClasses.find(
      (pressureClass) => pressureClass.id === pressureClassId
    );

    pressureClass['selected'] = true;

    this.selectedPressureClassItem = pressureClass;
    this.selectedStandardItem = null;
    this.setPressureClassBreadcrumbs(pressureClassId);

    this.mepTree.treeView.instance.beginUpdate();
    setTimeout(() => {
      this.mepTree.treeView.instance.expandItem(pressureClassStandard.id);
      this.mepTree.treeView.instance.endUpdate();
    });
  }

  setPressureClassBreadcrumbs(pressureClassId) {
    const selectedStandard = this.getSelectedStandard();
    this.breadcrumbs = [
      ...this.defaultBreadcrumbs,
      {
        id: selectedStandard.id,
        name: selectedStandard.name,
      },
      {
        id: pressureClassId,
        name: selectedStandard.pressureClasses.find((pressureClass) => pressureClass.id === pressureClassId)?.name,
      },
    ];
  }

  onItemCollapsed(event): void {
    this.expandedStandards = this.expandedStandards.filter(
      (expandedStandardId) => expandedStandardId !== event.node.key
    );
  }

  onItemExpanded(event): void {
    if (!this.expandedStandards.includes(event.node.key)) {
      this.expandedStandards.push(event.node.key);
    } else {
      return;
    }

    // The pressure classes are not retrieved when the standards are loaded, so load them on demand
    // if the user expands a standard.
    this.hvacStandardsFacade.loadPressureClasses(event.node.key);
  }

  onBreadcrumbSelected(event) {
    // the breadcrumb selected event only returns the index of the breadcrumb clicked,
    // so we need to determine the properties of navigation from the breadcrumbs themselves
    let inputCase = event;
    if (this.selectedProjectId && inputCase >= 2) {
      // When in project standards, we have the extra project name breadcrumb, so shift the test cases
      inputCase -= 1;
    }

    switch (inputCase) {
      // standards root
      case 1:
        this.hvacStandardsFacade.setSelectedStandard(null);
        this.mepTree.treeView.instance.unselectAll();
        this.isPressureClassSelected$.next(false);
        this.isEditDisabled$.next(true);
        this.isDeleteDisabled$.next(true);
        this.selectedPressureClassItem = null;
        this.selectedStandardItem = null;
        this.breadcrumbs = this.defaultBreadcrumbs;
        break;
      // standard selected
      case 2:
        let selectedStandard: UiStandard = this.standardsDataSource.find(
          (standard) => standard.name === `${this.breadcrumbs[event].name}`
        );

        this.onItemClick({
          itemData: selectedStandard,
          component: this.mepTree.treeView.instance,
        });
        break;
      // we don't need to account for pressure class as the final breadcrumb cannot be selected
      default:
        return;
    }
  }

  // Graphic helper functions
  noProjectStandards(): boolean {
    return this.selectedProjectId && (!this.standardsDataSource || this.standardsDataSource.length === 0);
  }

  getHelperGraphicTitle(): string {
    if (this.noProjectStandards()) {
      return 'projectStandard.import.title';
    }
    if (this.selectedProjectId) {
      return 'projectStandard.select.title';
    }
    return 'selectAStandard';
  }

  getHelperGraphicBody(): string {
    if (this.noProjectStandards()) {
      return 'projectStandard.import.body';
    }
    if (this.selectedProjectId) {
      return 'projectStandard.select.body';
    }
    return 'noItemsBody';
  }

  getHelperGraphicHeight(): string {
    if (this.noProjectStandards()) {
      return 'height-no-project-standards';
    }
    if (this.selectedProjectId) {
      return 'height-select-project-standard';
    }
    return 'height-select-standard';
  }

  ngOnDestroy(): void {
    this.hvacStandardsFacade.setSelectedStandard(undefined);
    this.unsubscribe$.next();
    this.manageDialogHandler.unsubscribe$.next();
  }
}
