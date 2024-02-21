import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, HostListener, Inject, Input, OnInit, Output, QueryList, ViewChildren } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, of } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';

import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import {
  IManageModePanelFrameFacade,
  MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { LocalStorageService } from 'libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';
import { PasteFittingInfo } from '../../models/paste-fitting-info';
import { SystemCategories } from '../../models/system-categories';
import { CopyPasteFittingStatusInfo } from '../../models/copy-paste-fitting-info';
@Component({
  selector: 'sysque-manage-src-mode-panel-frame',
  templateUrl: './manage-mode-src-panel-frame.component.html',
  styleUrls: ['./manage-mode-src-panel-frame.component.scss'],
})
export class ManageModeSrcPanelFrameComponent implements OnInit, AfterViewInit {
  @Input() showAddFittingBtn: boolean;
  @Input() isSystemSource: boolean;
  @Input() key: string;
  @Input() showRootPath: boolean;
  @Input() replace: boolean;
  @Input() replaceAll: boolean;
  @Output() pasteError: EventEmitter<string> = new EventEmitter<string>();
  @Output() showDuplicateError: EventEmitter<CopyPasteFittingStatusInfo[]> = new EventEmitter<CopyPasteFittingStatusInfo[]>();
  destState: SysqueElectricalState = new SysqueElectricalState();
  sourceState: SysqueElectricalState = new SysqueElectricalState();
  categoryList$: Observable<TabDescription[]>;
  fittingsList$: Observable<Item[]>;
  systemInfo$: Observable<SystemInfo[]>;
  state: SysqueElectricalState = new SysqueElectricalState();
  system: string = '';
  menuItems: any[] = [
    { label: 'Create System', disabled: false },
    { label: 'Rename System', disabled: this.system === '' },
    { label: 'Remove System', disabled: this.system === '' },
  ];
  destinationMenuItems: any[] = [ { text: 'Paste' } ];
  isContextMenuVisible: boolean = this.system != '';
  fittingsList: Item[];
  tooltipItems: TooltipItem[] = [];
  defaultCategory: string;
  stateSystemInfo$: Observable<SystemInfo[]>;
  stateCategoryList$: Observable<TabDescription[]>;
  stateFittingsList$: Observable<Item[]>;
  sourceSyste: string;
  destSystem: string;
  warnigmsg: string = '';
  warningTitle: string = '';
  selectedFitting: Item[] = [];
  showAlert = false;
  pasteinfo: PasteFittingInfo = new PasteFittingInfo();
  categories = SystemCategories.getSystemCategories().slice(2, 7);
  ifExists: boolean = false;
  constructor(@Inject(MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN) private facade: IManageModePanelFrameFacade,
  public messageHandler: DotNetRequestMessageService,
  public localStorageService: LocalStorageService) {}

  ngAfterViewInit(): void {
    this.state = this.facade.getManageModeDestinationState();
    this.system = this.state.selectedSystem;
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.fittingsList = this.state.fittingList;
    this.fittingsList$ = of(this.state.fittingList);
    this.defaultCategory = this.state.selectedCategory;
  }


  ngOnInit(): void {
    debugger;
     window.addEventListener('storage', this.storageEventListener.bind(this));
     this.state = this.facade.getManageModeSourceState();
     this.menuItems = [
       { label: 'Create System', disabled: false },
       { label: 'Rename System', disabled: this.system === '' },
       { label: 'Remove System', disabled: this.system === '' },
     ];
     this.clearFittingsAndCategories();
     this.systemInfo$ = of(this.state.systemList);
     this.fittingsList$ = undefined
     this.categoryList$ = undefined
     this.fittingsList = undefined
     this.defaultCategory = undefined
     this.system = undefined
     this.state = undefined;
   }

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }
  onReplaceStatus(event: boolean[]) {
    this.replace = event[0];
    this.replaceAll = event[1];
    this.messageHandler.sendRequest('UpdateReplaceStatus', [this.replace, this.replaceAll]);
    this.onPasteEventLogic();
  }
  onContextMenuItemClick(e: any) {
    
    debugger;
    console.log(e);
    this.warnigmsg = '';
    this.destState = this.facade.getManageModeDestinationState();
    this.sourceState = this.facade.getManageModeSourceState();
    this.selectedFitting = [];
    if (this.validatePasteScenario(this.destState, this.sourceState) === false) {
      this.pasteError.emit(this.warnigmsg);
    } else {
      this.checkIfExists();
      if (!this.ifExists) {
        this.onPasteEventLogic();
      }
    }
  }

  updateFittingList(e: Item) {
    debugger;
    this.selectedFitting.push(e);
    this.facade.updateLocalStorage('srcFitting', this.selectedFitting);
  }

  onPasteEventLogic() {
    this.messageHandler.sendRequest('ExecutePaste');
    const newdestState = this.facade.getManageModeDestinationState();
    newdestState.fittingList.push(...this.pasteinfo.FItem);

    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, newdestState);
    this.systemInfo$ = of(newdestState.systemList);
    this.categoryList$ = of(newdestState.categoryList);
    this.fittingsList = newdestState.fittingList;
    this.fittingsList$ = of(newdestState.fittingList);
    this.selectedFitting = [];
  }

  private validatePasteScenario(destState: SysqueElectricalState, sourceState: SysqueElectricalState): boolean {
    if (destState.selectedSystem == sourceState.selectedSystem) {
      this.warnigmsg = 'Fittings are copied from selected system, Please paste in another system.';
      this.warningTitle = 'Cannot Paste in same system...';
      this.showAlert = true;
      return false;
    }
    if (sourceState.selectedCategory != 'IsCustomContent') {
      if (sourceState.selectedCategory != destState.selectedCategory) {
        this.warningTitle = 'Cannot Paste in different tab...';
        this.warnigmsg =
          "Fittings belongs to '" +
          sourceState.selectedCategory +
          "' Tab, Please paste in '" +
          sourceState.selectedCategory +
          "' Tab.";
        return false;
      }
    } else {
      if (destState.selectedCategory != 'IsCustomContent') {
        this.warningTitle = 'Cannot Paste in different tab...';
        this.warnigmsg = 'Fittings belongs to CustomContent Tab, Please paste in CustomContent Tab.';
        return false;
      }
    }
    this.pasteinfo.SrcSystemName = this.sourceState.selectedSystem;
    this.pasteinfo.DestSystemName = this.destState.selectedSystem;
    this.pasteinfo.SrcCategory = this.sourceState.selectedCategory;
    this.pasteinfo.DestCategory = this.destState.selectedCategory;
    this.pasteinfo.FItem = this.localStorageService.getStorage('srcFitting');
    if (this.categories.includes(SystemCategories[this.pasteinfo.SrcCategory])) {
      const response = this.messageHandler.sendRequest('CheckClearanceType');
      if (!response) {
        this.warningTitle = 'Cannot Paste in different type trays...';
        this.warnigmsg = 'Clearance and non-Clearance type fittings/tray cannot be in the same system.';
        return false;
      }
    }

    return true;
  }

  private checkIfExists() {
    debugger;
    const replaceResponse : CopyPasteFittingStatusInfo[] = this.messageHandler.sendRequest('CheckIfAlreadyExists', [this.pasteinfo]);
    if (replaceResponse.length>0) {
      this.warnigmsg = "'" + this.sourceState.fittingList[0].name + "' is already exists, do you want to replace?";
      const msgInfo: string[] = [this.warnigmsg, 'Already exists'];
      this.ifExists = true;
     
      this.showDuplicateError.emit(replaceResponse);
     
    }
  }
  onRightClick(e: MouseEvent) {
    e.preventDefault();
  }

  onValueChanged(e: any) {
    debugger;
    if (e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();

    this.state.selectedSystem = e.value;
    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, this.state);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';

    this.clearFittingsAndCategories();
    this.initializeSystem(e.value);
    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
  }

   clearFittingsAndCategories() {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.categoryList$ = of([]);
  }

  private initializeSystem(selectedSystem: any) {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.state.selectedSystem = selectedSystem;
    this.updateState();
  }

  private updateMenuItems() {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string) {
    this.categoryList$ = this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$.subscribe((categories) => {
      this.state.categoryList = categories;
    });
    this.updateState();
  }

  setDefaultCategoryAndFittingList(){
    this.categoryList$.subscribe(categories => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.state.selectedCategory =  this.defaultCategory;
      }

    });
    this.fittingsList$ = of(this.facade.notifyGetFittingsListAction(this.state.selectedSystem, this.defaultCategory))
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item);
        this.state.fittingList.push(item);
      });
      this.fittingsList = this.state.fittingList;
    });
    this.updateState();
  }

  onCategoryChanged(e: any) {
    debugger;
    if(e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();

    this.fittingsList$ = of([]);
    this.fittingsList = [];
    const result = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, e.value);
    this.state.fittingList = {...result};
    this.fittingsList = result;
    this.fittingsList$ = of(result);
    this.state.selectedCategory = e.value;
    this.updateState();
  }


  handleContextMenuItem(item: string) {
    const scope = this.isSystemSource
      ? GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE
      : GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE;
    this.facade.updateLocalStorage('scope', scope);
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

  storageEventListener(event: StorageEvent) {
    const systemActions = [
      GlobalConstants.SYSTEM_CREATION_SUCCESS,
      GlobalConstants.SYSTEM_DELETED_SUCCESS,
      GlobalConstants.SYSTEM_RENAMED_SUCCESS,
    ];

    const panelStates = [
      GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE,
    ];

    if (event && panelStates.includes(event.key) && event.newValue !== event.oldValue) {
      this.state = event.newValue && JSON.parse(event.newValue);
    }

    if (event && systemActions.includes(event.key)) {
      this.facade.updateSystemList();
      this.systemInfo$ = this.facade.selectSystems();
    }

    if (event && systemActions.includes(event.key) && event.key !== GlobalConstants.SYSTEM_CREATION_SUCCESS) {
      this.categoryList$ = of([]);
      this.fittingsList$ = of([]);
      this.fittingsList = [];
    }
  }

  updateState() {
    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, this.state);
  }
}
