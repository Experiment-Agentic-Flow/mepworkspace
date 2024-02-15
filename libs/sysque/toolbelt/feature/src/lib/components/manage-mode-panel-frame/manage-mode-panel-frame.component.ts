import { AfterViewInit, ChangeDetectorRef, Component, HostListener, Inject, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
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

@Component({
  selector: 'sysque-manage-mode-panel-frame',
  templateUrl: './manage-mode-panel-frame.component.html',
  styleUrls: ['./manage-mode-panel-frame.component.scss'],
})
export class ManageModePanelFrameComponent implements OnInit, AfterViewInit {
  @Input() showAddFittingBtn: boolean;
  @Input() isSystemSource: boolean;
  @Input() key: string;
  @Input() showRootPath: boolean;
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

  constructor(@Inject(MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN) private facade: IManageModePanelFrameFacade) {}

  ngAfterViewInit(): void {
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.fittingsList = this.state.fittingList;
    this.fittingsList$ = of(this.state.fittingList);
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.state = this.isSystemSource
      ? this.facade.getManageModeSourceState()
      : this.facade.getManageModeDestinationState();
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.fittingsList = this.state.fittingList;
    this.fittingsList$ = of(this.state.fittingList);
    this.menuItems = [
      { label: 'Create System', disabled: false },
      { label: 'Rename System', disabled: this.system === '' },
      { label: 'Remove System', disabled: this.system === '' },
    ];
  }


  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  onRightClick(e: MouseEvent) {
    e.preventDefault();
  }

  onValueChanged(e: any) {
    if (e.value === undefined || e.event === undefined) return;

    this.state.selectedSystem = e.value;
    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, this.state);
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

  setDefaultCategoryAndFittingList() {
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.state.selectedCategory = this.defaultCategory;
      }
    });
    if (this.defaultCategory !== undefined) {
      const result = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, this.state.selectedCategory);
      this.state.fittingList = result;
    }
    this.updateState();
  }

  onCategoryChanged(e: any) {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    const result = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, e.value);
    this.state.fittingList = result;
    this.fittingsList = result;
    this.state.selectedCategory = e.value;
    this.updateState();
  }

  handleContextMenuItem(item: string) {
    const scope = this.isSystemSource
      ? GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE
      : GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE;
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
      GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE,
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
    this.isSystemSource
      ? this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, this.state)
      : this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, this.state);
  }
}
