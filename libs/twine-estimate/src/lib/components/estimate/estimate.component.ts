import { Component, ViewChild, OnInit, OnDestroy, ElementRef, ChangeDetectorRef, EventEmitter } from '@angular/core';
// Remember to add DragDropModule to your module
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ActivatedRoute, Params } from '@angular/router';
import { AddEstimateItemComponent } from '../add-estimate-item/add-estimate-item.component';
import { AppconfigFacade, CostTypeDto, MEPEstimateDto, WbsTypeClients } from '@hcworkspace/twine-persist';
import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from '@hcworkspace/twine-persist';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject, forkJoin } from 'rxjs';
import { Key } from '@grapecity/wijmo';
import { AddEstimateTakeOffItem } from '../../models/estimate-model';
import { TakeoffServiceEstimateItem } from '../../models/viewmodel/takeoffservice-estimateitem';
import {
  BsComponentModalComponent,
  MoreKeys,
  SidePanelComponent,
  FilterChipConfig,
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  BsConfirmModalComponent,
  ConfirmModalData
} from '@hcworkspace/twine-libraries';
import { SpreadsheetComponent } from './spreadsheet.component';

import { EstimateItem } from './spreadsheet/data/EstimateItem';
import { Estimate } from './spreadsheet/data/Estimate';
import { ViewState } from './spreadsheet/view/ViewState';

import { ViewInfoType, ViewInfoKeys, ViewInfo, ViewSortInfo, ViewOperationData } from './spreadsheet/view/ViewInfo';
import { ViewInfoLoader } from './spreadsheet/services/ViewInfoLoader';
import { Transition } from './view/transition';
import { TranslocoService } from '@ngneat/transloco';
import { EstimateFieldsLoader } from './spreadsheet/data/EstimateFieldsLoader';

import { StopWatch } from './spreadsheet/view/StopWatch';
import { FeatureFacade } from '@hcworkspace/twine-persist';
import { EstimateService } from '@hcworkspace/twine-persist';
import { EstimateItemService } from '@hcworkspace/twine-persist';
import { CosttypeService } from '@hcworkspace/twine-persist';
import { WbsTypeService } from '@hcworkspace/twine-persist';
import { WbsService } from '@hcworkspace/twine-persist';
import { WbsDto } from '@hcworkspace/twine-persist';
import { WbsTypeDto } from '@hcworkspace/twine-persist';
import { DevConfig } from './spreadsheet/util/dev-config';
import { EditingViewSortInfo } from './group-sort/group-sort-model';

import { ViewPopupComponent } from '../view-popup/view-popup.component';
import { PanelToolbarItem } from './panel-toolbar.component';
import { SharedEstimateService } from '../../services/shared-estimate.service';

// = Old TWINE's PageComponent
@Component({
  selector: 'twine-estimate',
  templateUrl: './estimate.component.html',
  styleUrls: ['./estimate.component.css']
})
export class EstimateComponent implements OnInit, OnDestroy {
  estimate: Estimate;
  private unsubscribe = new Subject<void>();
  views: ViewInfo[] = [];
  selectedEstimateView: string;
  takeoffLoading = false;
  showAddItemScreen: boolean;
  chipItems: EditingViewSortInfo[] = [];
  mepEst: MEPEstimateDto;

  isChipRow: boolean = false;
  readonly sortChipConfig = new FilterChipConfig();
  allViewSortInfo: ViewSortInfo[] = [];
  deleteSortedChip: EditingViewSortInfo;
  removeNewRow: string = 'false';
  createPanelTitle: string;
  isCreatePanelViewMode: boolean = false;
  clientInfo: { clientType: number; clientId: string; clientName: string };
  keepSidePanelOpen : boolean = false;
  @ViewChild('spreadsheet', { static: false }) spreadsheet: SpreadsheetComponent;
  @ViewChild('estimateAddItemPopup', { static: false }) estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem', { static: false }) estimateAddItem: AddEstimateItemComponent;
  @ViewChild('sidePanel', { static: false }) sidePanel: SidePanelComponent;
  @ViewChild('viewModal', { static: false }) viewModal: BsComponentModalComponent;
  @ViewChild('viewPopup', { static: false }) viewPopup: ViewPopupComponent;
  @ViewChild('estimateGrid', { static: false }) estimateGrid: ElementRef;
  @ViewChild('chipListRow', { static: false }) chipListRow: ElementRef;
  @ViewChild('confirmModal', { static: false }) confirmModal: BsConfirmModalComponent;

  constructor(
    private route: ActivatedRoute,
    private appconfigFacade: AppconfigFacade,
    public viewState: ViewState,
    public viewInfoLoader: ViewInfoLoader,
    private translation: TranslocoService,
    public readonly snackbarService: SnackbarService,
    private readonly estimatesService: EstimateService,
    private readonly estimateItemsService: EstimateItemService,
    private readonly costTypeService: CosttypeService,
    private readonly systemWbsService: WbsTypeService,
    private readonly wbsItemsService: WbsService,
    public readonly devConfig: DevConfig,
    private changeDetectionRef: ChangeDetectorRef,
    public readonly transition: Transition,
    private featureFacade: FeatureFacade,
    private sharedEstimateService: SharedEstimateService
  ) {
    //this.viewState.initialize(this.flexGrid)
    //this.viewStatePreMep.showInsertColumnModal = this.spreadsheet.showInsertColumnModal.bind(this);
    //this.transition = new Transition(this.viewStatePreMep, this.estimateLoader, this.estimatesService, this.estimateItemsService, this.translation, this.viewInfoLoader);
    this.createPanelTitle = this.translation.translate('estimates.estimate.estimateWbs.createPanelTitle');

    this.createPanelToolbarItems();
    // Received when languange changes, data is just the language like en-US
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.gotLanguage();
    });

    // Received after language changes, # of languages, e.g. nl-SX then en-US after switching to nl from en (in AppComp)
    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        EstimateFieldsLoader.translation = this.translation;
        this.gotLanguage();
      });

    this.featureFacade.featureFlagsAcquired$.pipe(takeUntil(this.unsubscribe)).subscribe(flag => {
      this.featureFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
        if (flag && data != null) {
          this.addAttributeEnabled = data.Twine_Attribute_Section;
          this.panelToolbarItems[1].visible = this.addAttributeEnabled;
        }
      });
    });
  }

  // Public for UT
  gotLanguage() {
    //MEPTW-1781 -added to refresh the grid whenever the language gets changed
    // getEstimateData below is overkill and causing problems
    // No need to call below since it skips null est
    //this.transition.setupFieldInfos(this.estimate);//this.getEstimateData();
    // At this time, TWINE views are created w/ fewer columns since cost types aren't loaded
    this.initialize();
    this.updatePanelToolbarTexts();
  }

  initialize() {
    //added below line since the method gets called in two more places and records get inserted which leads to multiple entries of same record.
    this.views = this.viewInfoLoader.getViewInfoList();

    // Double check defaultViewId
    this.selectedEstimateView = this.viewInfoLoader.getDefaultViewId();
    const found = this.views.firstOrDefault(vi => vi.id === this.selectedEstimateView);
    if (!found) {
      this.selectedEstimateView = ViewInfoKeys.Takeoff;
      this.viewInfoLoader.setDefaultViewId(this.selectedEstimateView);
    }

    // simulate user change of the view
    //MEPTW-1823 Commented the below lines- the grid is getting loaded with no records before reloading the grid header on Language change
    // if (this.selectedEstimateView)
    //   this.changeView(this.selectedEstimateView);
  }

  ngOnInit() {
    //removed the below call and added in a new function since the same code is called to refresh the grid on chenging language
    this.getEstimateData();
    this.appconfigFacade.setNavMenuExpand(false);
  }

  getEstimateData() {
    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe((params: Params) => {
      this.takeoffLoading = true;
      this.viewState.clearGridRows();
      this.gotEstimate(params['estimateId']);
    });
  }

  gotEstimate(estimateId: string) {
    const watch = new StopWatch();
    watch.begin('EC.gotEstimate');

    // Somehow, combineLatest doesn't work for facades corresponding to below services, hence using forkJoin w/ services
    forkJoin([
      this.costTypeService.getAllCostTypes(),
      this.systemWbsService.get<WbsTypeDto[]>(),
      this.wbsItemsService.get<WbsDto[]>(),
      this.estimatesService.getById(estimateId),
      this.estimateItemsService.getById(estimateId)
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([ct, wt, wi, es, ei]) => {
        // W/o valid check on ei, UT will give length of undefined in afterAll, which is very hard to track down!
        StopWatch.log(`***Recv: est.name=${es.name}, ${ei && ei.auditList ? ei.auditList.length : 0} ei, ${ct.length} ct`);
        if (ei && ei.auditList) {
          this.numEis = ei.auditList.length;
          console.log("#ei to check", this.numEis);
        }

        this.gotEstimateData([ct, wt, wi, es, ei]);
        watch.end();
      });
  }

  // TODO: Delete when done
  private numEis = -1;

  gotEstimateData(data: [CostTypeDto[], WbsTypeDto[], WbsDto[], MEPEstimateDto, any]) {
    this.takeoffLoading = false;

    this.transition.setCostTypes(data[0]);
    this.transition.setWbsTypes(data[1]);
    this.transition.setWbsItems(data[2]);

    this.mepEst = data[3];
    this.estimate = new Estimate(data[3].id, this.mepEst.name);
    this.sharedEstimateService.setEstimate(this.estimate);
    this.transition.estimate = this.estimate;
    this.transition.mepEstimate = this.mepEst;
    this.sharedEstimateService.setMepEstimate(this.mepEst);

    // Copy some props for others like est info
    this.estimate.copyModified(this.mepEst);

    this.estimateItemsLoaded(data[4]);

    // At this time, TWINE views can be created properly since cost types are loaded
    this.initialize();

    //MEPTW-1823 Added the below lines- the grid is getting loaded with no records before reloading the grid header on Language change.
    //So loading the grid after fetching data.
    if (this.selectedEstimateView) this.changeView(this.selectedEstimateView);

    if (this.route.toString().includes('wbs')) {
      this.panelToolbarItems.find(x => x.name == 'estimateWbs').selected = true;
      this.onPanelTooblarItem('estimateWbs');
    }

    // TODO: Delete
    if (this.viewState && this.viewState.grid && this.viewState.grid.grid)
    console.log(`EC.gotEstimateData: ${this.numEis} eis, ${this.viewState.grid.grid.rows.length} grid rows`)
  }

  private estimateItemsLoaded(result: any) {
    if (result) {
      let takeoffServiceEstimateItemDtos: TakeoffServiceEstimateItemDto[] = result.auditList;
      if (takeoffServiceEstimateItemDtos) {
        let numInvalidItems = 0;
        let estimateItems: EstimateItem[] = [];

        takeoffServiceEstimateItemDtos.forEach(dto => {
          let estimateItem = TakeoffServiceEstimateItem.getEstimateItem(dto);
          if (estimateItem.invalidItem) ++numInvalidItems;
          else estimateItems.push(estimateItem);
        });

        if (numInvalidItems) {
          alert(
            'This estimate is invalid because it contains items from an earlier format.  The format has changed!  You should probably delete this estimate and create it again.  Sorry!'
          );
        }

        // TODO: Delete
        console.log(`EC.estimateItemsLoaded: ${this.numEis} eis, ${estimateItems.length} items`)
        this.transition.setEstimateItems(estimateItems);
      }
    }
  }

  displayCreatePanelView() {
    this.sidePanel.focusCloseButton();
    this.clientInfo = {
      clientType: WbsTypeClients.estimate,
      clientId: this.estimate.id,
      clientName: this.estimate.name
    };
    this.isCreatePanelViewMode = true;
  }

  onOpenSidePanel() {
    if (this.sidePanel) {
      this.isCreatePanelViewMode = false;
      this.sidePanel.show();

      setTimeout(() => {
        let element = document.getElementById('addNewSortButton');
        if (element) {
          element.focus();
          this.removeNewRow = 'false';
        }
      }, 0);
    }
  }

  removeEmptyRow() {
    this.removeNewRow = 'true';
  }
  onKeyupOpenSidePanel(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.onOpenSidePanel();
    }
  }

  onCloseSidePanel() {
    if (this.sidePanel) {
      this.isCreatePanelViewMode = false;
      this.sidePanel.isVisible = false;
    }
  }

  ngAfterViewChecked() {
    this.calculateHeight();
    this.changeDetectionRef.detectChanges();
  }

  calculateHeight() {
    if (!this.estimateGrid) return;
    if (!this.isChipRow) {
      // 65=title bar height (131=66+65)
      this.estimateGrid.nativeElement.style.height = `calc(100% - 131px)`;
    } else {
      if (this.isChipRow && this.chipListRow) {
        this.estimateGrid.nativeElement.style.height = `calc(100% - ${this.chipListRow.nativeElement.offsetHeight +
          136}px)`;
      }
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  ngAfterViewInit(): void {
    this.viewState.showInsertColumnModal = this.spreadsheet.showInsertColumnModal.bind(this.spreadsheet);

    // commented below lines since they are added on contructors- for translation
    //this._commandInfo.createEntries();
    //this.menu.createItems();
    //this.menu.filter = this.viewStatePreMep.columnFilter.bind(this.viewStatePreMep);
    // setTimeout(() => {
    //   this.menuItems = this.getMenuItems();
    // }, 1);
  }

  // Just use this.flexGrid
  initializeGrid() {
    //this.flexGrid.columnFooters.rows.push(new Row(new EstimateItem()));
    //DW: Let SP do it
    /*this._gridWrapper = new FlexGridUpdatableWrapper(this.flexGrid, this.viewStatePreMep);
    this.viewStatePreMep.initialize(this._gridWrapper);
    this.menu.setupGrid(this._gridWrapper);*/
  }

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      //Commented the below line and added next line to prevent add Estimate component from loading before clicking Add estimate button.
      //this.estimateAddItem.initialize();
      this.showAddItemScreen = true;

      if (this.estimate.info.attributeWbsTypeIds) {
        this.attributeWbsTypeIds = [...this.estimate.info.attributeWbsTypeIds];
      } else {
        this.attributeWbsTypeIds = [];
      }

      this.estimateAddItemPopup.show();
    }
  }

  attributeWbsTypeIds: string[] = [];

  hideEstimateAddItemPopup(event: [AddEstimateTakeOffItem[], string[]], type: string) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }

    if (type === 'ok') {
      this.takeoffLoading = true;
      let addEstimateTakeOffItems = event[0] as AddEstimateTakeOffItem[];
      // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
      addEstimateTakeOffItems.map(item => {
        let tokens = item.code.split(':');
        if (tokens.length > 1) {
          item.code = tokens[1].trim();
        }
      });
      this.processAddedEstimateItems(addEstimateTakeOffItems);
    }

    //save selected wbs attributes even if cancel the dialog
    this.estimate.info.attributeWbsTypeIds = event[1];
    this.transition.updateMepEstimatePayload();
  }

  processAddedEstimateItems(addEstimateTakeOffItems: AddEstimateTakeOffItem[]) {
    if (addEstimateTakeOffItems.length) {
      // convert the items to real estimateitems and process that
      this.doProcessAddedEstimateItems(addEstimateTakeOffItems.map(i => i.toEstimateItem(this.estimate.id)));
    } else {
      this.takeoffLoading = false;
    }
  }

  doProcessAddedEstimateItems(estimateItems: EstimateItem[]) {
    const estimateViewManager = this.transition.estimateViewManager;
    const estimateDataAccess = estimateViewManager.estimateDataAccess;

    // update the order field (this really should be the job of the service with the reult coming back from signalR, but we don't have that yet.)
    estimateItems.forEach(ei => {
      ei.order = this.estimate.getNextEstimateItemOrder();
      ei.completeCostItems();
    });

    if (estimateItems.length) {
      this.transition.addEstimateItems(this.estimate, estimateItems);
    }

    // persist the items *after* we have added them to the estimate
    if (estimateDataAccess) {
      try {
        estimateDataAccess.batchAddBegin();

        estimateItems.forEach(estimateItem => {
          estimateDataAccess.addItem(EstimateItem.typeId, this.estimate, estimateItem, 'AddItemsBrowser');
        });
      } finally {
        estimateDataAccess.batchAddEnd();
      }
    }

    if (estimateItems.length) {
      // Give it time to add (to server AND grid)
      setTimeout(() => {
        this.transition.refreshGridAfterAddingItems(estimateItems[0].id);
        this.takeoffLoading = false;
      }, 1000);
    }
  }

  public get viewHasBeenEdited(): boolean {
    return this.viewState.viewHasBeenEdited;
  }

  public filterClicked() {
    this.viewState.filterClicked();
  }

  // Views
  // TODO: Factor out as much as possible to minimize component dependency
  private viewToChange: string;

  changeView(viewId: string) {
    console.log("EC.changeView ***", viewId)
    this.viewToChange = viewId;
    this.doChangeView();
    this.viewToChange = undefined;
  }

  onPromptSave(value: string) {
    this.viewToChange = value;

    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('estimates.estimate.saveViewTitle');
    data.paragraphs = [
      this.translation.translate('estimates.estimate.saveViewPara', { name: this.viewState.getViewInfo().name })
    ];
    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('ok');
    data.confirmText = '';

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  // For EstimateCanDeactivateGuard
  promptSaveSubject = new EventEmitter<boolean>();
  private deactivating = false;

  canDeactivate() {
    if (!this.viewHasBeenEdited) return true;

    this.deactivating = true;
    this.onPromptSave(undefined);
    return this.promptSaveSubject;
  }

  private doChangeView() {
    //On selecting the active view option, the chips are getting removed so added the below condition
    if (this.viewToChange == this.viewInfoLoader.getDefaultViewId() || this.selectedEstimateView != this.viewToChange) {
      this.selectedEstimateView = this.viewToChange;
      if (this.viewToChange) {
        let view = this.views.firstOrDefault(ev => ev.id == this.viewToChange);
        if (view) {
          this.viewState.setViewInfo(view);
          //On View changes, the Sort/Group applied should be removed
          this.allViewSortInfo = [];
          this.chipItems = [];
          //assign the saved sort/group details for the selected view
          this.allViewSortInfo = this.viewState.sorts;

          this.panelToolbarItems[2].disabled = view.name == ViewInfoKeys.Takeoff;
          //Added below changes to load Chips for default sort/group
          let viewSortInfoList= new EditingViewSortInfo();
          this.allViewSortInfo.map(x=>{
            viewSortInfoList = EditingViewSortInfo.fromViewSortInfo(x);
            this.displayViewSortInfoChip(viewSortInfoList);
          });


          // For MEPTW-1824, uncomment to see the difference
          /*if (view.name != "empty") {
            console.log("EC.Footers for view: " + view.name);
            view.columns.forEach(column => {
              let row = this.flexGrid.columnFooters.rows[0];
              let displayText = this.viewStatePreMep.getFormattedGridFooterText(row, column, (fieldName: string) => this.includeFieldOnTotalsBar(fieldName));
              if (displayText && displayText.length) console.log(column.fieldDisplayName + ": " + displayText)
            });
          }*/
        }
      }
    }
  }

  confirmSaveOk() {
    const view = this.viewState.getViewInfo();
    if (view.type === ViewInfoType.TrimbleSupplied) {
      this.viewPopup.init(ViewInfoKeys.SaveAs, view, this.views);
      this.viewModal.show();
    } else {
      this.saveView(view);
      this.changeViewOrDeactivate();
    }
  }

  confirmSaveCancel() {
    this.restoreView(this.viewState.getViewInfo());
    this.changeViewOrDeactivate();
  }

  private changeViewOrDeactivate() {
    if (!this.deactivating) {
      this.doChangeView();
      this.viewToChange = undefined;
    } else {
      this.doneDeactivating();
    }
  }

  private doneDeactivating() {
    this.deactivating = false;
    return this.promptSaveSubject.emit(true);
  }

  private restoreView(view: ViewInfo): ViewInfo {
    let index = this.views.indexOf(this.views.mustFind(uv => uv.id === view.id));
    let found = this.viewState.restoreView(view);
    this.views[index] = found;
    return found;
  }

  get viewModalStyle(): { [key: string]: string } {
    return { width: '464px', left: 'calc(50% - 232px)', height: '385px', top: 'calc(50% - 192px)' };
  }

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn't select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Handler for view menu cmds
  onViewMenu(op: string) {
    const view = this.viewState.getViewInfo();

    switch (op) {
      case ViewInfoKeys.Save:
        this.saveView(view);
        break;
      case ViewInfoKeys.Default:
        this.viewInfoLoader.setDefaultViewId(view.id);
        break;
      default:
        this.viewPopup.init(op, view, this.views);
        this.viewModal.show();
        break;
    }
  }

  private saveView(view: ViewInfo) {
    this.viewInfoLoader.updateViewInfo(view);
    this.showSnackbar(this.translation.translate('estimates.snackbar.viewUpdateSuccess'), SnackbarEntryActionType.None);
  }

  closeViewModal(data: ViewOperationData) {
    if (!data) {
      // View modal is cancelled
      this.viewModal.hide();

      if (this.deactivating) {
        // For TV Save As
        this.restoreView(this.viewState.getViewInfo());
        this.doneDeactivating();
      } else if (this.viewToChange) {
        this.doChangeView();
        this.viewToChange = undefined;
      }
      return;
    }

    let op = data.operation;

    // May use command pattern
    switch (op) {
      case MoreKeys.Delete:
        this.viewInfoLoader.deleteViewInfo(data.view);
        this.viewMenuResult = data;
        this.showSnackbar(
          this.translation.translate('estimates.snackbar.viewDeleteSuccess'),
          SnackbarEntryActionType.None
        );
        // Just pick Takeoff as next
        this.changeView(ViewInfoKeys.Takeoff);
        break;
      case ViewInfoKeys.Rename:
        // Edited view won't have Rename
        this.viewInfoLoader.updateViewInfo(this.viewState.getViewInfo());
        this.viewMenuResult = data;
        this.showSnackbar(
          this.translation.translate('estimates.snackbar.viewUpdateSuccess'),
          SnackbarEntryActionType.None
        );
        break;
      case MoreKeys.Duplicate:
        this.viewInfoLoader.addViewInfo(data.clone);
        this.viewMenuResult = data;
        // Also switch view to duplicated
        this.changeView(data.clone.id);
        this.showSnackbar(
          this.translation.translate('estimates.snackbar.viewDuplicateSuccess'),
          SnackbarEntryActionType.None
        );
        break;
      case ViewInfoKeys.SaveAs:
        // Saving as itself?
        if (data.view.id !== data.clone.id) {
          // No, restore from backup, or changed UV may be saved along.
          data.view = this.restoreView(data.view);
        } else {
          // Yes, clear this
          data.view.changedByUser = false;
        }

        if (!this.viewInfoLoader.getById(data.clone.id)) {
          // Add cloned
          this.viewInfoLoader.addViewInfo(data.clone);
        } else {
          // Update copied
          this.viewInfoLoader.updateViewInfo(data.clone);
        }

        this.viewMenuResult = data;
        this.showSnackbar(
          this.translation.translate('estimates.snackbar.viewUpdateSuccess'),
          SnackbarEntryActionType.None
        );

        if (!this.deactivating) {
          if (!this.viewToChange) {
            this.changeView(data.clone.id);
          } else {
            this.doChangeView();
          }
        } else {
          this.doneDeactivating();
        }

        break;
    }

    this.viewModal.hide();
  }

  // Snackbar stuff
  showSnackbar(message: string, actionType: SnackbarEntryActionType) {
    this.snackbarService.show('hcworkspace-estimates', SnackbarEntryMessageType.Success, message, actionType);
  }

  //Event function get triggers whenever there is any change in Manage Sort/Grouping panel
  updateViewSortInfo(allViewSortInfo: ViewSortInfo[]) {
    this.allViewSortInfo = [...allViewSortInfo];
    this.viewState.sorts = this.allViewSortInfo;
  }

  displayViewSortInfoChip(viewSortInfo: EditingViewSortInfo) {
    this.isChipRow = true;
    if (this.chipItems.filter(item => item.name == viewSortInfo.name).length == 0) {
      this.chipItems.push(viewSortInfo);
    }
  }

  onRemoveChip(viewSortInfo: EditingViewSortInfo) {
    this.chipItems.remove(viewSortInfo);
    this.deleteSortedChip = viewSortInfo;
    this.allViewSortInfo.remove(viewSortInfo.viewSortInfo);
    this.updateViewSortInfo(this.allViewSortInfo);
  }

  dropChip(event: CdkDragDrop<EditingViewSortInfo[]>) {
    moveItemInArray(this.chipItems, event.previousIndex, event.currentIndex);

    // Update
    let temp: ViewSortInfo[] = [];
    this.chipItems.forEach(item => {
      let vm = this.allViewSortInfo.mustFind(vsi => vsi.fieldName === item.viewSortInfo.fieldName);
      temp.push(vm);
    });
    this.updateViewSortInfo(temp);
  }

  // Panel toolbar
  expandCollapseTitles: string[] = ['Expand', 'Collapse'];
  panelToolbarItems: PanelToolbarItem[] = [];
  sidePanelTitle: string;
  selectedPanelToolbarName: string;
  private addAttributeEnabled = false;

  private createPanelToolbarItems() {
    let item = new PanelToolbarItem();
    item.name = PtbItemNames.estimateInfo;
    item.caption = 'Estimate Info';
    item.icon = 'info';
    this.panelToolbarItems.push(item);

    // Hide it later
    item = new PanelToolbarItem();
    item.name = PtbItemNames.estimateWbs;
    item.caption = 'Estimate WBS';
    item.icon = 'wbs_type';
    // item.disabled = this.selectedEstimateView == ViewInfoKeys.Takeoff;
    this.panelToolbarItems.push(item);
    //item.visible = this.attributeFeatureEnabled;

    item = new PanelToolbarItem();
    item.name = PtbItemNames.groupSort;
    item.caption = 'Group / Sort';
    item.icon = 'add_circle';
    this.panelToolbarItems.push(item);
  }

  onPanelTooblarItem(name: string) {
    const prefix = 'estimates.estimate.panelToolbar.' + name;
    switch (name) {
      case PtbItemNames.estimateInfo:
        this.sidePanelTitle = this.translation.translate(prefix + '.panelTitle');
        break;
      case PtbItemNames.estimateWbs:
        this.sidePanelTitle = this.translation.translate(prefix + '.panelTitle');
        break;
      case PtbItemNames.groupSort:
        this.sidePanelTitle = this.translation.translate(prefix + '.panelTitle');
        this.removeEmptyRow();
        break;
    }
    this.selectedPanelToolbarName = this.panelToolbarItems.mustFind(it => it.selected).name;
    this.onOpenSidePanel();
  }

  private updatePanelToolbarTexts() {
    const prefix = 'estimates.estimate.panelToolbar.';
    this.panelToolbarItems[0].caption = this.translation.translate(prefix + PtbItemNames.estimateInfo + '.itemCaption');
    this.panelToolbarItems[1].caption = this.translation.translate(prefix + PtbItemNames.estimateWbs + '.itemCaption');
    this.panelToolbarItems[2].caption = this.translation.translate(prefix + PtbItemNames.groupSort + '.itemCaption');

    this.expandCollapseTitles[0] = this.translation.translate(prefix + 'exapnd');
    this.expandCollapseTitles[1] = this.translation.translate(prefix + 'collapse');
  }

  updateEstimate(prop: string) {
    if (prop == 'name') {
      this.transition.updateMepEstimateName();
    } else {
      this.spreadsheet.viewState.viewTableRowsChanged();
      this.transition.updateMepEstimatePayload();
    }
  }

  restrictSidePanelClosing(event){
    this.keepSidePanelOpen = event;
  }
}

enum PtbItemNames {
  estimateInfo = 'estimateInfo',
  estimateWbs = 'estimateWbs',
  groupSort = 'groupSort'
}
