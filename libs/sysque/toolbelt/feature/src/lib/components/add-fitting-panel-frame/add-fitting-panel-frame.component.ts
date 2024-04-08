/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Inject,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, of } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SystemState } from '../../models/system-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import {
  ADD_FITTING_PANEL_FRAME_FACADE_TOKEN,
  IAddFittingPanelFrameFacade
} from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-panel-frame-facade-interface';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SysQueContextMenuComponent } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { ElectricalCategoryNames } from '../../../../../../shared/ui/src/lib/enums/electrical-category-names';

@Component({
  selector: 'sysque-add-fitting-panel-frame',
  templateUrl: './add-fitting-panel-frame.component.html',
  styleUrls: ['./add-fitting-panel-frame.component.scss'],
})
export class AddFittingPanelFrameComponent implements OnInit, AfterViewInit {
  isPanelSystem = true;
  system: string = '';
  menuItems: any[];
  categoryMenuItems: any[];
  isContextMenuVisible: boolean = this.system != '';
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  @Input() showRootPath: boolean;
  @Output() onShowInEnclosingFolder: EventEmitter<Item> = new EventEmitter();

  tooltipItems: TooltipItem[] = [];
  defaultCategory: string;
  addFittingState = new SysqueElectricalState();
  systemInfo$: Observable<SystemInfo[]>;
  fittingsList: Item[] = [];
  electricalCategoryNames = Object.values(ElectricalCategoryNames).map((value) => value.toLocaleLowerCase());

  constructor(
    @Inject(ADD_FITTING_PANEL_FRAME_FACADE_TOKEN) public facade: IAddFittingPanelFrameFacade,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.addFittingState = this.facade.getAddFittingState();
    this.system = this.addFittingState.selectedSystem;
    this.defaultCategory = this.addFittingState.selectedCategory;
    this.menuItems = [
      { label: GlobalConstants.CreateSystem, disabled: false },
      { label: GlobalConstants.RenameSystem, disabled: this.system === '' },
      { label: GlobalConstants.RemoveSystem, disabled: this.system === '' },
    ];
    this.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      { label: GlobalConstants.RenameCategory, disabled: this.electricalCategoryNames.includes(this.addFittingState.selectedCategory.toLocaleLowerCase()) },
      { label: GlobalConstants.RemoveCategory, disabled: this.defaultCategory === '' },
    ];
    this.systemInfo$ = of(this.addFittingState.systemList);
    this.fittingsList$ = of(this.addFittingState.fittingList);
    this.categoryList$ = of(this.addFittingState.categoryList);
    this.fittingsList = this.facade.getFittings(this.system, this.defaultCategory);
    this.fittingsList$ = of(this.fittingsList);
    this.cdr.detectChanges();
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.addFittingState = this.facade.getAddFittingState();

    this.systemInfo$ = undefined;
    this.fittingsList$ = undefined;
    this.categoryList$ = undefined;
    this.fittingsList = undefined;
    this.system = undefined;
    this.defaultCategory = undefined;
  }

  onValueChanged(e: any) {
    if (e.value === undefined || e.event === undefined) return;

    this.addFittingState.selectedSystem = e.value;
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(this.addFittingState.selectedCategory.toLocaleLowerCase());

    this.clearFittingsAndCategories();
    this.initializeSystem(e.value);
    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
  }

  private initializeSystem(selectedSystem: any) {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.addFittingState.selectedSystem = selectedSystem;
    this.updateState();
  }

  private updateMenuItems() {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string) {
    this.categoryList$ = this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$.subscribe((categories) => {
      this.addFittingState.categoryList = categories;
    });
    this.updateState();
  }

  clearFittingsAndCategories() {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.categoryList$ = of([]);
  }

  setDefaultCategoryAndFittingList() {
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.addFittingState.selectedCategory = this.defaultCategory;
      }
    });
    this.fittingsList$ = of(
      this.facade.getFittings(this.addFittingState.selectedSystem, this.addFittingState.selectedCategory)
    );
    this.addFittingState.fittingList = [];
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.defaultCategory);
        this.addFittingState.fittingList.push(item);
      });
      this.fittingsList = this.addFittingState.fittingList;
    });
    this.updateState();
  }

  updateState() {
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);
  }

  onCategoryChanged(e: any) {
    if (e.value === undefined || e.event === undefined) return;
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    const result = this.facade.notifyGetFittingsListAction(this.addFittingState.selectedSystem, e.value);
    this.addFittingState.fittingList = result;
    this.fittingsList = result;
    this.fittingsList$ = of(result);
    this.addFittingState.selectedCategory = e.value;
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(this.addFittingState.selectedCategory.toLocaleLowerCase());
    this.updateState();
  }

  @ViewChild('systemContextMenu') systemContextMenu: SysQueContextMenuComponent;
  @ViewChild('categoryContextMenu') categoryContextMenu: SysQueContextMenuComponent;
  closeOtherContextMenu(currentContextMenu: SysQueContextMenuComponent): void {
    // Close other context menu
    [this.systemContextMenu, this.categoryContextMenu].forEach((contextMenu) => {
      if (contextMenu !== currentContextMenu) {
        contextMenu.hideContextMenu();
      }
    });
  }

  handleContextMenuItem(item: string) {
    this.facade.updateLocalStorage('scope', GlobalConstants.ADD_FITTING_SYSTEM_STATE);
    let sysquePopupConfig = new SysquePopupConfig();
    switch (item) {
      case GlobalConstants.CreateSystem:
        createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.CREATE_SYSTEM_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;

      case GlobalConstants.RenameSystem:
        createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.RENAME_SYSTEM_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;

      case GlobalConstants.RemoveSystem:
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

  handleCategoryContextMenuItem(item: string): void {
    this.facade.updateLocalStorage('scope', GlobalConstants.ADD_FITTING_SYSTEM_STATE);
    let sysquePopupConfig = new SysquePopupConfig();
    switch (item) {
      case GlobalConstants.CreateCategory:
        createDialog(sysquePopupConfig, GlobalConstants.CREATE_CATEGORY_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.CREATE_CATEGORY_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;
      case GlobalConstants.RemoveCategory:
        createDialog(sysquePopupConfig, GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;
      case GlobalConstants.RenameCategory:
        createDialog(sysquePopupConfig, GlobalConstants.RENAME_CATEGORY_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.RENAME_CATEGORY_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;
    }
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(event) {
    console.log('By refreshing this page you may lost all data.');
    this.showAddFittingBtn = false;
    this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, new SystemState());
  }

  manageModeClicked() {
    this.facade.saveChanges(GlobalConstants.Fitting2Manage);
  }

  doneClicked() {
    this.facade.saveChanges(GlobalConstants.Fitting2Docked);
    this.facade.resetManageState();
    this.facade.resetFittingModeState();
    this.cdr.detectChanges();
  }

  showInEnclosingFolder(item: Item): void {
    this.onShowInEnclosingFolder.emit(item);
  }

  storageEventListener(event: StorageEvent) {
    const systemActions = [
      GlobalConstants.SYSTEM_CREATION_SUCCESS,
      GlobalConstants.SYSTEM_DELETED_SUCCESS,
      GlobalConstants.SYSTEM_RENAMED_SUCCESS,
    ];

    const categoryActions = [GlobalConstants.CATEGORY_CREATION_SUCCESS, GlobalConstants.CATEGORY_RENAMED_SUCCESS];

    if (event.key === GlobalConstants.ADD_FITTING_SYSTEM_STATE) {
      const data = JSON.parse(event.newValue);
      this.addFittingState = data;
      this.cdr.detectChanges();
    }

    if (event && systemActions.includes(event.key)) {
      this.facade.updateSystemList();
      this.systemInfo$ = this.facade.selectSystems();
    }

    if (event && categoryActions.includes(event.key)) {
      this.storageEventListenerForCategories(event.key);
    }

    if (event && systemActions.includes(event.key) && event.key !== GlobalConstants.SYSTEM_CREATION_SUCCESS) {
      this.categoryList$ = of([]);
      this.fittingsList$ = of([]);
      this.fittingsList = [];
    }
  }

  storageEventListenerForCategories(key: string): void {
    let categoryList: TabDescription[];
    const currentCategory = this.addFittingState.selectedCategory;
    this.categoryList$.subscribe((categories) => {
      categoryList = categories;
    });
    this.retrieveCategories(this.addFittingState.selectedSystem);
    if (key === GlobalConstants.CATEGORY_CREATION_SUCCESS) {
      this.addFittingState.selectedCategory = currentCategory;
    }
    if (key === GlobalConstants.CATEGORY_RENAMED_SUCCESS) {
      for (let i = 0; i < categoryList.length; i++) {
        if (categoryList[i].tabName !== this.addFittingState.categoryList[i].tabName) {
          this.addFittingState.selectedCategory = this.addFittingState.categoryList[i].tabName;
          break;
        }
      }
    }
    this.onCategoryChanged({ value: this.addFittingState.selectedCategory, event: "event from storage event listener" });
  }
}
