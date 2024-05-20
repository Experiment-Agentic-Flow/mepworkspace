/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, HostListener, Inject, Input, NgZone, OnInit, ViewChild } from '@angular/core';
import { CheckBoxConfig } from '../../../../../../shared/ui/src/lib/models/check-box-config';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, Subscription, of } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import {
  ISystemPanelFrameFacade,
  SYSTEM_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';
import { RootPathSelectorComponent } from '../root-path-selector/root-path-selector.component';

import { PanelDetails } from '../../models/panel-detail';
import { BooleanObject } from '../../models/boolean-object';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-item';
import { CircuitList } from '../../models/paneldata-info';
import { PanelCircuitDataReturnCodes } from '../../models/panel-circuit-data-return-codes';

@Component({
  selector: 'sysque-system-panel-frame',
  templateUrl: './system-panel-frame.component.html',
  styleUrls: ['./system-panel-frame.component.scss'],
})
export class SystemPanelFrameComponent implements OnInit {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  @Input() manageMode: boolean;
  @Input() showRootPath: boolean;
  isPanelSystem = false;
  system: string = '';
  menuItems: any[] = [
    { label: 'Create System', disabled: false },
    { label: 'Rename System', disabled: this.system === '' },
    { label: 'Remove System', disabled: this.system === '' },
  ];
  isContextMenuVisible: boolean = this.system != '';
  fittingsList: Item[];
  tooltipItems: TooltipItem[] = [];
  selectedCategory: string;
  dockedState = new SysqueElectricalState();
  projectList$: Observable<string[]>;
  panelList$: Observable<PanelDetails[]>;
  circuitList$: Observable<string[]>;
  panelType$: Observable<BooleanObject>;
  panelsList: PanelDetails[] = [];
  circuitList: string[] = [];
  isHangerNeed: boolean = false;
  isClearanceNeed: boolean = false;
  isClearanceNeed$: Observable<BooleanObject>;
  isHangerNeed$: Observable<BooleanObject>;
  dockVars$: Observable<boolean[]>;
  showClearance: boolean = false;
  //as sample data
  checkBoxConfigs: CheckBoxConfig[] = [];
  checkedCircuit: CheckBoxConfig[] = [];
  numberInput: SysqueNumberBoxVM[] = [];
  systemInfo$: Observable<SystemInfo[]>;
  stateSystemInfo$: Observable<SystemInfo[]>;
  stateCategoryList$: Observable<TabDescription[]>;
  stateFittingsList$: Observable<Item[]>;
  isLoading = false;
  areMissing = false;
  isError = false;
  dialogTitle = '';
  dialogBody = '';
  buttonOkOrYes = '';
  isButtonNoDisabled = true;
  alertType: string;
  alertMessage: string;
  showClose = false;
  downloadProgress = 10;
  disableApplyBtn = true;
  selectedItem: SelectedPanelDataItem;
  selectedCircuits: CircuitList[] = [];
  showApplyBtn = false;

  constructor(
    @Inject(SYSTEM_PANEL_FRAME_FACADE_TOKEN) public facade: ISystemPanelFrameFacade,
    private zone: NgZone,
    private cd: ChangeDetectorRef
  ) {}

  ProjectList$: Observable<string[]>;
  projectSubscription: Subscription;
  WireSpecList$: Observable<string[]>;
  wireSpecSubscription: Subscription;
  projectList: string[] = [];
  wireSpecList: string[] = [];

  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.facade.getConfigurationLocation();
    this.system = '';
    this.showApplyBtn = false;
    this.isPanelSystem = false;
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.dockedState.selectedSystem = '';
    this.fittingsList$ = this.facade.selectFitting();
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.selectedCategory);
        this.fittingsList.push(item);
        this.dockedState.fittingList.push(item);
      });
      this.dockedState.fittingList = data;
    });

    this.systemInfo$ = this.facade.selectSystems();
    this.stateSystemInfo$ = this.facade.selectSystems();
    this.systemInfo$.subscribe((data) => {
      this.dockedState.systemList = data;
    });

    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  @ViewChild(RootPathSelectorComponent) roothPath: RootPathSelectorComponent;
  ngAfterViewInit() : void {
    if (this.roothPath) {
      this.roothPath.rootPathChanged.subscribe((value) => {
        if (value === true) {
          this.checkIfMissingFamilies();
          this.cd.detectChanges();
        }
      });
    }
  }

 public onValueChanged(e: any) : void {
    this.system = e.value;
    this.showApplyBtn = true;
    this.checkedCircuit = [];
    this.checkIfMissingFamilies();
    this.facade.updateLocalStorage(GlobalConstants.SELECTED_SYSTEM_NAME, this.system);
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.isPanelSystem = !this.isPanelSystem;
    if (e.value === undefined) {
      return;
    }
    this.clearFittingsAndCategories();
    if (e.value) {
      this.initializeSystem(e.value);
    }

    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public onHangertValueChanged(event: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.dockedState.isHangerNeeded = event.detail;
    this.facade.updateHangerNeeded(this.system, event.detail as boolean);
    this.isHangerNeed$ = this.facade.selectHangerNeeded();
    this.isHangerNeed$.subscribe((data) => {
      this.isHangerNeed = data.value;
    });
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public updateIsClearance(event: boolean) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.dockedState.isCableTrayClearanceNeeded = event;
    this.facade.updateClearance(this.system, event);
    this.isClearanceNeed$ = this.facade.selectClearance();
    this.isClearanceNeed$.subscribe((data) => {
      this.isClearanceNeed = data.value;
    });
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public onProjectValueChanged(event: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.ClearValueOnProjectChange();
    this.dockedState.projectName = event;
    this.facade.getWireFillList(event, this.dockedState.selectedCategory);
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
    this.WireSpecList$ = this.facade.selectWireFillList();
    this.wireSpecSubscription = this.WireSpecList$.subscribe((response) => {
      this.wireSpecList = response;
    });
  }

  private ClearValueOnProjectChange() : void {
    this.circuitList$ = of([]);
    this.circuitList = [];
    this.WireSpecList$ = of([]);
    this.wireSpecList = [];
    this.dockedState.wirefillSpec = '';
  }

  public onWireFillValueChanged(event: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.dockedState.wirefillSpec = event;
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public checkIfMissingFamilies() : void {
    const result: DownloadFamiliesReturnCodes = this.facade.checkIfUnreferencedFamilies(this.system);
    switch (result) {
      case DownloadFamiliesReturnCodes.Download:
        this.areMissing = true;
        this.isError = false;
        this.buttonOkOrYes = 'YES';
        this.isButtonNoDisabled = false;
        this.dialogTitle = 'Download unreferenced families';
        this.dialogBody =
          'The system has found that there are unreferenced families in your systems, would you like the system to download these for you now?';
        break;
      case DownloadFamiliesReturnCodes.NotDownload:
        this.areMissing = false;
        this.isError = false;
        break;
      case DownloadFamiliesReturnCodes.NoRootPath:
        this.areMissing = false;
        this.isError = true;
        this.dialogTitle = 'No Root Path selected';
        this.dialogBody = 'Please select Root Path for the families.';
        this.buttonOkOrYes = 'OK';
        this.isButtonNoDisabled = true;
        break;
      case DownloadFamiliesReturnCodes.Error:
        this.areMissing = false;
        this.isError = true;
        this.dialogTitle = 'Unable to download unreferenced families';
        this.dialogBody = 'Unable to download unreferenced families... Please contact administrator';
        this.buttonOkOrYes = 'OK';
        this.isButtonNoDisabled = true;
        break;
    }
  }

  public onYesClick() : void {
    this.areMissing = false;
    if (this.buttonOkOrYes === 'YES') {
      this.isLoading = true;
      this.showClose = false;
      this.alertType = AlertType.Info;
      this.alertMessage = '<strong>Downloading</strong>  unreferenced families for ' + this.system;
      this.downloadProgress = 10;
      const intervalId = setInterval(() => {
        this.zone.run(() => {
          this.downloadProgress = (this.downloadProgress || 0) + 20;
          if (this.downloadProgress >= 100) {
            clearInterval(intervalId);
            this.isError = !this.facade.downloadUnreferencedFamilies(this.system);
            if (this.isError) {
              this.dialogTitle = 'Unable to download missing families';
              this.dialogBody = 'Unable to download missing families... Please contact administrator';
              this.buttonOkOrYes = 'OK';
              this.isButtonNoDisabled = true;
            } else {
              this.onCategoryChanged({ value: this.selectedCategory });
            }
            this.isLoading = false;
          }
        });
      }, 1500);
    } else {
      this.isError = false;
    }
  }

  public onNoClick() : void {
    this.areMissing = false;
    this.isLoading = false;
    this.onCategoryChanged({ value: this.selectedCategory });
  }

  public onTextInputChanged(event: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    if (this.numberInput.some((item) => item.label === event.label)) {
      this.numberInput = this.numberInput.filter((item) => item.label !== event.label);
      this.dockedState.cableTrayNumberText = [];
      this.numberInput.push(event);
    } else {
      this.numberInput.push(event);
    }
    this.dockedState.cableTrayNumberText = this.numberInput;
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public clearFittingsAndCategories() : void {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.categoryList$ = of([]);
    this.circuitList$ = of([]);
    this.panelList$ = of([]);
    this.projectList$ = of([]);
    this.projectList = [];
    this.wireSpecList = [];
    this.dockedState.projectName = '';
    this.dockedState.wirefillSpec = '';
    this.dockedState.cableTrayNumberText = [];
    this.dockedState.projectAndPanelName = [];
    this.dockedState.checkBoxConfigs = [];
    this.checkBoxConfigs = [];
    this.panelsList = [];
    this.disableApplyBtn = true;
  }

  private initializeSystem(selectedSystem: any) : void {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.dockedState.selectedSystem = selectedSystem;
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
    this.InitializeSystemTypeInfo(selectedSystem);
  }

  private InitializeSystemTypeInfo(selectedSystem: any) : void {
    this.facade.checkPanelType(selectedSystem);
    this.getIsHangerAndClearanceValue(selectedSystem);

    this.initializeSystemType();
  }

  private getIsHangerAndClearanceValue(selectedSystem: any) : void {
    this.dockedState.isHangerNeeded = this.dockedState.systemList.find(
      (x) => x.name === selectedSystem
    ).isHangerEnabled;
    this.dockedState.isCableTrayClearanceNeeded = this.dockedState.systemList.find(
      (x) => x.name === selectedSystem
    ).isClearance;
  }

  public initializeSystemType() : void {
    this.panelType$ = this.facade.selectPanelType();
    this.panelType$.subscribe((data) => {
      this.isPanelSystem = data.value;
    });
    if (this.isPanelSystem) {
      this.facade.notifyGetDockablePanelListAction();
      this.panelList$ = this.facade.selectDockablePanelList();

      this.panelList$.subscribe((data) => {
        this.panelsList = data;
      });
      this.facade.updateLocalStorage(GlobalConstants.PANEL_LIST, this.panelsList);
    } else {
      this.facade.getProjectList();
      this.ProjectList$ = this.facade.selectProjectList();
      this.projectSubscription = this.ProjectList$.subscribe((response) => {
        this.projectList = response;
        this.facade.updateLocalStorage(GlobalConstants.PROJECT_LIST, this.projectList);
      });
    }
  }

  private updateMenuItems() : void {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string) {
    this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$ = this.facade.selectCategories();
    this.stateCategoryList$ = this.facade.selectCategories();

    this.categoryList$.subscribe((categories) => {
      this.dockedState.categoryList = categories;
    });
  }

  public setDefaultCategoryAndFittingList()  : void{
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.selectedCategory = categories[0].tabName;
      }
    });
    if (this.selectedCategory !== undefined) {
      this.facade.notifyGetFittingsListAction(this.system, this.selectedCategory);
    }
    this.dockedState.selectedCategory = this.selectedCategory;
    if (this.selectedCategory == GlobalConstants.Conduit || this.selectedCategory == GlobalConstants.FieldFabConduit) {
      this.showClearance = false;
    } else {
      this.showClearance = true;
    }
  }

  public getUpdatedCircuit(event: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    if (event.checked === false) {
      this.checkedCircuit = this.checkedCircuit.filter((item) => item.label !== event.label);
      if (this.checkedCircuit.length === 0) {
        this.disableApplyBtn = true;
      }
    } else {
      this.checkedCircuit.push(event);
      const selectionExist = this.facade.getLocalStorage(GlobalConstants.ELEMENT_SELECTION_STATUS);
      this.disableApplyBtn = selectionExist === 'true' ? false : true;
    }
    this.dockedState.checkBoxConfigs = this.checkedCircuit;
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
    this.cd.detectChanges();
  }

  public onPanelValueChanged(event: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.checkBoxConfigs = [];
    this.checkedCircuit = [];
    this.circuitList$ = of([]);
    this.disableApplyBtn = true;
    this.facade.getCircuitList(event.PanelName, event.ProjectName);
    this.circuitList$ = this.facade.selectCircuitList();
    this.circuitList$.subscribe((data) => {
      this.circuitList = data;
    });

    this.circuitList.forEach((element) => {
      this.checkBoxConfigs.push(CheckBoxConfig.create(element, false));
    });

    this.dockedState.projectAndPanelName = [event.ProjectName, event.PanelName];
    this.dockedState.checkBoxConfigs = [];
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public onCategoryChanged(e: any) : void {
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    if (e.value === undefined) {
      return;
    }
    this.selectedCategory = e.value;
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.facade.notifyGetFittingsListAction(this.dockedState.selectedSystem, e.value);
    this.dockedState.selectedCategory = e.value;
    this.dockedState.fittingList = this.fittingsList;
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  public handleContextMenuItem(item: string) : void {
    this.facade.updateLocalStorage(GlobalConstants.SCOPE, GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);

    let sysquePopupConfig = new SysquePopupConfig();
    switch (item) {
      case 'Create System':
        createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;

      case 'Rename System':
        createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;

      case 'Remove System':
        createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;

      default:
        break;
    }
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler() {
    this.showAddFittingBtn = false;
  }

  public storageEventListener(event: StorageEvent) : void {
    if (!event) return;
    switch (event.key) {
      case GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY:
        this.dockedState = event.newValue && JSON.parse(event.newValue);
        break;
      case GlobalConstants.CONFIGURATION_LOCATION:
        this.clearFittingsAndCategories();
        this.showAddFittingBtn = null;
        break;
      case GlobalConstants.SYSTEM_CREATION_SUCCESS:
      case GlobalConstants.SYSTEM_DELETED_SUCCESS:
      case GlobalConstants.SYSTEM_RENAMED_SUCCESS:
        this.facade.updateSystemList();
        this.stateSystemInfo$ = this.facade.selectSystems();
        this.stateSystemInfo$.subscribe((response) =>{
          this.dockedState.systemList = response;
          this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
        })
        if (event.key !== GlobalConstants.SYSTEM_CREATION_SUCCESS) {
          this.categoryList$ = of([]);
          this.fittingsList$ = of([]);
          this.stateCategoryList$ = of([]);
          this.fittingsList = [];
        }
        break;
      case GlobalConstants.CATEGORY_CREATION_SUCCESS:
      case GlobalConstants.CATEGORY_RENAMED_SUCCESS:
        this.retrieveCategories(this.dockedState.selectedSystem);
        this.onCategoryChanged({ value: this.dockedState.selectedCategory });
        break;
      case GlobalConstants.SYSTEM_DUPLICATED_SUCCESS:
        this.facade.updateSystemList();
        this.stateSystemInfo$ = this.facade.selectSystems();
        break;
      case GlobalConstants.ELEMENT_SELECTION_STATUS:
        this.enableApplyBtn(JSON.parse(event.newValue));
        break;
      case GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE:
        this.showAlertWindow(event);
        break;
      case GlobalConstants.ADD_FITTING_MODE_CLICKED:
        this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
      default:
        console.log('Unhandled storage event key:', event.key);
    }
  }

  public showAlertWindow(event: StorageEvent) : void {
    const response = JSON.parse(event.newValue);
    let componentAlertTitle = '';
    let msgContent = '';
    switch (response) {
      case PanelCircuitDataReturnCodes.InvalidSelection:
        componentAlertTitle = GlobalConstants.SelectDockableApplyPanelErrorTitle;
        msgContent = GlobalConstants.SelectDockableApplyPanelErrorBody;
        break;
      case PanelCircuitDataReturnCodes.Success:
        componentAlertTitle = GlobalConstants.SelectDockableApplyPanelApplied;
        msgContent = GlobalConstants.SelectDockableApplyPanelAppliedBody;
        break;
      case PanelCircuitDataReturnCodes.CableTrayMismatch:
        componentAlertTitle = GlobalConstants.SelectApplyPanelSelectionMismatch;
        msgContent = GlobalConstants.SelectDockableDataSelectConduitBody;
        break;
      case PanelCircuitDataReturnCodes.ConduitMismatch:
        componentAlertTitle = GlobalConstants.SelectApplyPanelSelectionMismatch;
        msgContent = GlobalConstants.SelectDockableDataSelectCableBody;
        break;
      case PanelCircuitDataReturnCodes.InvalidWireFillSelection:
        componentAlertTitle = GlobalConstants.SelectDockableApplyWireFillErrorTitle;
        msgContent = GlobalConstants.SelectDockableApplyWireFillErrorBody;
        break;
      case PanelCircuitDataReturnCodes.WireFillApplied:
        const fittingCount = this.facade.getLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_FITTING_COUNT);
        componentAlertTitle = GlobalConstants.SelectDockableApplyWireFillApplied;
        msgContent =
          GlobalConstants.SelectDockableApplyWireFillAppliedBody +
          ' ' +
          fittingCount +
          ' ' +
          GlobalConstants.SelectDockableApplyWireFillAppliedWithFittingCount;
        break;
      default:
        break;
    }
    this.facade.updateLocalStorage(GlobalConstants.MSG_TITLE, componentAlertTitle);
    this.facade.updateLocalStorage(GlobalConstants.MSG_CONTENT, msgContent);
  }

  public applyPanelData()  : void{
    this.populateSelectedCircuits();
    this.selectedItem = {
      selectedProjectName: this.dockedState.projectAndPanelName[0],
      selectedPanelName: this.dockedState.projectAndPanelName[1],
      selectedCircuitLists: this.selectedCircuits,
      selectedSystemName: this.dockedState.selectedSystem,
      selectedCategory: this.dockedState.selectedCategory,
      selectedWireFillSpec: '',
    };
    this.facade.applyPanelDataLogic(this.selectedItem, false);
  }

  public populateSelectedCircuits() : void {
    this.selectedCircuits = [];
    this.dockedState = this.facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    this.dockedState.checkBoxConfigs.forEach((element) => {
      this.selectedCircuits.push({ circuitName: element.label, isSelected: element.checked });
    });
  }

  public enableApplyBtn(newValue: string) : void {
    if (newValue == 'true' && this.checkedCircuit.length > 0) {
      this.disableApplyBtn = false;
    } else {
      this.disableApplyBtn = true;
    }
  }
}
