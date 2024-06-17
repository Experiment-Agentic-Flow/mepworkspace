/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, Subject, filter, of, take, takeUntil } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SystemState } from '../../models/system-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import {
  ADD_FITTING_PANEL_FRAME_FACADE_TOKEN,
  IAddFittingPanelFrameFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-panel-frame-facade-interface';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SysQueContextMenuComponent } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { ElectricalCategoryNames } from '../../../../../../shared/ui/src/lib/enums/electrical-category-names';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { SystemCategories } from '../../models/system-categories';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';

@Component({
  selector: 'sysque-add-fitting-panel-frame',
  templateUrl: './add-fitting-panel-frame.component.html',
  styleUrls: ['./add-fitting-panel-frame.component.scss'],
})
export class AddFittingPanelFrameComponent implements OnInit, OnDestroy {
  public isPanelSystem = true;
  public system: string = '';
  public menuItems: any[];
  public categoryMenuItems: any[];
  public isContextMenuVisible: boolean = this.system != '';
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  @Input() showRootPath: boolean;
  @Output() onShowInEnclosingFolder: EventEmitter<Item> = new EventEmitter();
  @Output() pasteError: EventEmitter<string> = new EventEmitter<string>();
  @Output() showDuplicateError: EventEmitter<PastedItemsInfo[]> = new EventEmitter<PastedItemsInfo[]>();
  @ViewChild(CategoryScopeComponent) categoryScope: CategoryScopeComponent;

  public tooltipItems: TooltipItem[] = [];
  public selectedCategory: string;
  public addFittingState = new SysqueElectricalState();
  public systemInfo$: Observable<SystemInfo[]>;
  public fittingsList: Item[] = [];
  public electricalCategoryNames = Object.values(ElectricalCategoryNames).map((value) => value.toLocaleLowerCase());
  public rightClickMenuItems = [{ text: GlobalConstants.Paste }];
  public showRightClickMenu = false;
  public selectedItems: Item[] = [];
  public categories = SystemCategories.getSystemCategories().slice(2, 7);
  public warningMsg: string = '';
  public copiedItemInfo: PastedItemsInfo = new PastedItemsInfo();
  public copiedItemList: PastedItemsInfo[] = [];
  public duplicateItemList: PastedItemsInfo[];
  public srcSelectedSystem: string;
  public srcSelectedCategory: string;
  public destSelectedSystem: string;
  public destSelectedCategory: string;
  private readonly closed$ = new Subject<void>();

  constructor(
    @Inject(ADD_FITTING_PANEL_FRAME_FACADE_TOKEN) public facade: IAddFittingPanelFrameFacade,
    public copyPasteService: SysQueCopyPasteService,
    private cdr: ChangeDetectorRef,
    private sysqueStateService: SysQueStateService
  ) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));

    // Set initial state for sysqueStateService
    this.sysqueStateService.setElectricalState(this.facade.getDockedState());

    // Subscribe to electricalState changes
    this.sysqueStateService.electricalState$.pipe(takeUntil(this.closed$)).subscribe((state) => {
      this.addFittingState = state;
      // Once state changes, update relevant data
      this.updateData();
    });

    // Call initial updateData
    this.updateData();

    // Update copy paste values
    this.updateCopyPasteValues();
  }

  public ngOnDestroy(): void {
    window.removeEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));
    this.closed$.next();
    this.closed$.complete();
  }

  private updateData(): void {
    // Update local variables based on current state
    this.system = this.addFittingState.selectedSystem;
    this.selectedCategory = this.addFittingState.selectedCategory;
    this.fittingsList = this.facade.getFittings(this.system, this.selectedCategory);

    // Update menu items
    this.menuItems = [
      { label: GlobalConstants.CreateSystem, disabled: false },
      { label: GlobalConstants.RenameSystem, disabled: this.system === '' },
      { label: GlobalConstants.DeleteSystem, disabled: this.system === '' },
    ];

    this.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      {
        label: GlobalConstants.RenameCategory,
        disabled: this.electricalCategoryNames.includes(this.addFittingState.selectedCategory.toLocaleLowerCase()),
      },
      {
        label: GlobalConstants.DeleteCategory,
        disabled: this.electricalCategoryNames.includes(this.addFittingState.selectedCategory.toLocaleLowerCase()),
      },
    ];

    // Emit changes
    this.systemInfo$ = of(this.addFittingState.systemList);
    this.fittingsList$ = of(this.fittingsList);
    this.categoryList$ = of(this.addFittingState.categoryList);

    // Detect changes
    this.cdr.detectChanges();
  }

  public onValueChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;

    this.clearFittingsAndCategories();
    this.sysqueStateService.updateProperty('selectedSystem', e.value);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
      this.addFittingState.selectedCategory.toLocaleLowerCase()
    );
    this.categoryMenuItems[2].disabled = this.electricalCategoryNames.includes(
      this.addFittingState.selectedCategory.toLocaleLowerCase()
    );

    this.categoryList$ = of([]);
    this.initializeSystem(e.value);
    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
  }

  private initializeSystem(selectedSystem: any): void {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.sysqueStateService.updateProperty('selectedSystem', selectedSystem);
    this.updateState();
  }

  private updateMenuItems(): void {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string): void {
    this.categoryList$ = this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$.subscribe((categories) => {
      this.sysqueStateService.updateProperty('categoryList', categories);
      this.addFittingState.categoryList = categories;
    });
    this.updateState();
  }

  private clearFittingsAndCategories(): void {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
  }

  public updateCopyPasteValues(): void {
    this.copiedItemList = [];
    this.duplicateItemList = [];
    this.selectedItems = [];
    this.copyPasteService.setCopiedItemsName([]);
    this.copyPasteService.setCopiedItemsList([]);
    this.copyPasteService.setDuplicateItemsList([]);
  }

  public setDefaultCategoryAndFittingList(): void {
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.selectedCategory = categories[0].tabName;
        this.sysqueStateService.updateProperty('selectedCategory', this.selectedCategory);
      }
    });
    this.fittingsList$ = of(
      this.facade.getFittings(this.addFittingState.selectedSystem, this.addFittingState.selectedCategory)
    );
    this.sysqueStateService.updateProperty('fittingList', []);
    this.fittingsList$.pipe(takeUntil(this.closed$)).subscribe((data) => {
      const fittingList = [];
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.selectedCategory);
        fittingList.push(item);
      });
      this.sysqueStateService.updateProperty('fittingList', fittingList);
      this.fittingsList = fittingList;
    });
    this.addFittingState.selectedCategory = this.selectedCategory;
    this.updateState();
  }

  public updateState(): void {
    this.sysqueStateService.setElectricalState(this.addFittingState);
  }

  public onCategoryChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    const result = this.facade.notifyGetFittingsListAction(this.addFittingState.selectedSystem, e.value);
    this.sysqueStateService.updateProperty('fittingList', result);
    this.fittingsList = result;
    this.fittingsList$ = of(result);
    this.sysqueStateService.updateProperty('selectedCategory', e.value);
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
      this.addFittingState.selectedCategory.toLocaleLowerCase()
    );
    this.categoryMenuItems[2].disabled = this.electricalCategoryNames.includes(
      this.addFittingState.selectedCategory.toLocaleLowerCase()
    );
    this.updateState();
  }

  //#region Copy-Paste logic

  public onRightClick(e: MouseEvent): void {
    if (
      this.selectedItems.length > 0 &&
      this.srcSelectedSystem !== this.addFittingState.selectedSystem &&
      (e.target as Element).tagName.toLowerCase() !== 'img'
    ) {
      this.showRightClickMenu = true;
      e.preventDefault();
    } else {
      this.showRightClickMenu = false;
    }
  }

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  public onContextMenuShowing(event): void {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  public updateCopiedItemList(e: Item): void {
    this.copyPasteService.copiedItemsList$
      .pipe(
        filter((data) => data && data.length > 0),
        takeUntil(this.closed$)
      )
      .subscribe((data) => {
        this.selectedItems = data;
      });
    if (!this.selectedItems.includes(e)) {
      this.selectedItems.push(e);
    }
    this.srcSelectedSystem = this.addFittingState.selectedSystem;
    this.srcSelectedCategory = this.addFittingState.selectedCategory;
    this.copyPasteService.setCopiedItemsList(this.selectedItems);
  }

  public onContextMenuItemClick(event): void {
    if (event.itemData.text === GlobalConstants.Paste) {
      this.warningMsg = '';
      this.copiedItemInfo = new PastedItemsInfo();
      this.destSelectedSystem = this.addFittingState.selectedSystem;
      this.destSelectedCategory = this.addFittingState.selectedCategory;
      if (this.validatePasteScenario() === false) {
        this.pasteError.emit(this.warningMsg);
      } else {
        this.checkForDuplicateItems();
      }
    }
  }

  public validatePasteScenario(): boolean {
    const ifDestCategoryIsCustomContent = this.checkIfCustomContent(this.destSelectedSystem);
    const ifSrcCategoryIsCustomContent = this.checkIfCustomContent(this.srcSelectedSystem);
    if (this.destSelectedSystem === this.srcSelectedSystem) {
      this.warningMsg = GlobalConstants.BothSelectedSystemSame;
      return false;
    }
    if (ifSrcCategoryIsCustomContent != 'true') {
      if (this.srcSelectedCategory !== this.destSelectedCategory) {
        this.warningMsg =
          GlobalConstants.FittingsBelogsTo +
          this.srcSelectedCategory +
          GlobalConstants.PleasePasteIn +
          this.srcSelectedCategory +
          "' tab.";
        return false;
      }
    } else {
      if (ifDestCategoryIsCustomContent != 'true') {
        this.warningMsg = GlobalConstants.CustomContentFitting;
        return false;
      }
    }

    this.getSelectedItemsDetails();
    const result = this.categories.filter((category) => {
      if (category.text == this.copiedItemInfo.category) {
        return true;
      }
    });
    if (result) {
      const isSrcClearance = this.addFittingState.systemList.find(
        (x) => x.name === this.srcSelectedSystem
      )?.isClearance;
      const isDestClearance = this.addFittingState.systemList.find(
        (x) => x.name === this.destSelectedSystem
      )?.isClearance;
      const response = isSrcClearance === isDestClearance;
      if (!response) {
        this.warningMsg = GlobalConstants.ClearanceSystemTypeMisMatch;
        return false;
      }
    }
    return true;
  }

  public checkIfCustomContent(categoryName: string): string {
    const selectedCategory = this.addFittingState.categoryList.find((category) => category.tabName === categoryName);
    return selectedCategory ? selectedCategory.isCustomContent.toLowerCase() : '';
  }

  public checkForDuplicateItems(): void {
    const duplicateItemLists: PastedItemsInfo[] = this.facade.checkForDuplicateItems(this.copiedItemList);
    let filteredList = duplicateItemLists.filter((item) => item.isDuplicate);
    if (duplicateItemLists.length > 0 && filteredList.length > 0) {
      this.onPasteEventLogic(duplicateItemLists.filter((item) => !item.isDuplicate));
      this.warningMsg = "'" + this.addFittingState.fittingList[0].name + GlobalConstants.DoReplaceExistingItem;
      this.showDuplicateError.emit(filteredList);
    } else {
      this.onPasteEventLogic(this.copiedItemList);
    }
  }

  public onPasteEventLogic(copiedItems: PastedItemsInfo[]): void {
    this.facade.executePasteItemsAction(copiedItems);
    this.facade.updateLocalStorage(GlobalConstants.CanExecutePasteLogic, false);
    this.updateStatus();
    this.resetItemStyle(null, false);
  }

  public updateStatus(): void {
    this.systemInfo$ = of(this.addFittingState.systemList);
    this.categoryList$ = of(this.addFittingState.categoryList);
    this.selectedItems = [];
    this.onCategoryChanged({
      value: this.addFittingState.selectedCategory,
      event: 'event from storage event listener',
    });
    this.updateCopyPasteValues();
  }

  public resetItemStyle(item: Item, isCancel: boolean): void {
    this.categoryScope.resetStyle(item, isCancel);
  }

  public getSelectedItemsDetails(): void {
    this.copiedItemList = [];
    this.selectedItems.forEach((item) => {
      this.copiedItemInfo = new PastedItemsInfo();
      this.copiedItemInfo.copiedItem = item;
      this.copiedItemInfo.srcSystemName = this.srcSelectedSystem;
      this.copiedItemInfo.destSystemName = this.destSelectedSystem;
      this.copiedItemInfo.category = this.destSelectedCategory;
      this.copiedItemList.push(this.copiedItemInfo);
    });
  }

  public removeItem(item: Item): void {
    this.resetItemStyle(item, true);
    let srcCopied: Item[] = [];
    this.copyPasteService.copiedItemsList$.pipe(takeUntil(this.closed$)).subscribe((data) => {
      srcCopied = data;
    });
    const srcCopiedIndex = srcCopied.findIndex((i) => i.name === item.name);
    if (srcCopiedIndex !== -1) {
      srcCopied.splice(srcCopiedIndex, 1);
    }
    this.copyPasteService.setCopiedItemsList(srcCopied);
    this.facade.updateLocalStorage(GlobalConstants.DuplicateItemsUpdate, true);
  }

  //#endregion

  @ViewChild('systemContextMenu') systemContextMenu: SysQueContextMenuComponent;
  @ViewChild('categoryContextMenu') categoryContextMenu: SysQueContextMenuComponent;
  public closeOtherContextMenu(currentContextMenu: SysQueContextMenuComponent): void {
    // Close other context menu
    [this.systemContextMenu, this.categoryContextMenu].forEach((contextMenu) => {
      if (contextMenu !== currentContextMenu) {
        contextMenu.hideContextMenu();
      }
    });
  }

  public handleContextMenuItem(item: string) {
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.addFittingState);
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

      case GlobalConstants.DeleteSystem:
        createDialog(sysquePopupConfig, GlobalConstants.DELETE_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.DELETE_SYSTEM_NAME_DIALOG,
          sysquePopupConfig.width,
          sysquePopupConfig.height
        );
        break;

      default:
        break;
    }
  }

  public handleCategoryContextMenuItem(item: string): void {
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.addFittingState);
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
      case GlobalConstants.DeleteCategory:
        createDialog(sysquePopupConfig, GlobalConstants.DELETE_CATEGORY_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(
          GlobalConstants.DELETE_CATEGORY_NAME_DIALOG,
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
  public beforeunloadHandler(event): void {
    this.showAddFittingBtn = false;
    this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, new SystemState());
  }

  public manageModeClicked(): void {
    this.facade.saveChanges(GlobalConstants.Fitting2Manage);
  }

  public doneClicked(): void {
    this.facade.saveChanges(GlobalConstants.Fitting2Docked);
    this.facade.resetManageState();
    this.facade.resetFittingModeState();
    this.cdr.detectChanges();
  }

  public showInEnclosingFolder(item: Item): void {
    this.onShowInEnclosingFolder.emit(item);
  }

  public storageEventListener(event: StorageEvent): void {
    if (!event) return;

    switch (event.key) {
      case GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY:
        const data = JSON.parse(event.newValue);
        this.sysqueStateService.setElectricalState(data);
        this.fittingsList$ = of(this.addFittingState.fittingList);
        this.cdr.detectChanges();
        break;
      case GlobalConstants.SYSTEM_CREATION_SUCCESS:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.storageEventCreateSystem();
        }
        break;
      case GlobalConstants.SYSTEM_DELETED_SUCCESS:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.storageEventDeleteSystem();
        }
        break;
      case GlobalConstants.SYSTEM_RENAMED_SUCCESS:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.storageEventRenameSystem();
        }
        break;
      case GlobalConstants.SYSTEM_DUPLICATED_SUCCESS:
      case GlobalConstants.IMPORT_SYSTEMS_SUCCESS:
      case GlobalConstants.REORDERED_SYSTEMS_SUCCESS:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.storageEventDuplicateImportReorderedSystem();
        }
        break;
      case GlobalConstants.CATEGORY_CREATION_SUCCESS:
      case GlobalConstants.CATEGORY_RENAMED_SUCCESS:
      case GlobalConstants.CATEGORY_DELETED_SUCCESS:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.storageEventListenerForCategories(event.key);
        }
        break;
      case GlobalConstants.CanExecutePasteLogic:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.copyPasteService.duplicateItemList$.pipe(takeUntil(this.closed$)).subscribe((data) => {
            this.copiedItemList = data;
          });
          this.onPasteEventLogic(this.copiedItemList);
        }
        break;
      case GlobalConstants.LINE_GRAPHICS_SUCCESS:
        if(event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.onCategoryChanged({ value: this.selectedCategory });
        }
        break;
    }
  }

  //#region Category operations

  /**
   * Handles storage events for category options
   * @param key - key to identify the storage event
   */
  private storageEventListenerForCategories(key: string): void {
    let categoryList: TabDescription[];
    this.categoryList$.pipe(take(1)).subscribe((response) => {
      categoryList = response;
    });

    this.retrieveCategories(this.addFittingState.selectedSystem);

    // Handle category changes
    if (key === GlobalConstants.CATEGORY_RENAMED_SUCCESS) {
      this.storageEventRenameCategory(categoryList);
    } else if (key === GlobalConstants.CATEGORY_DELETED_SUCCESS) {
      this.storageEventDeleteCategory();
    }

    // Update state
    this.onCategoryChanged({
      value: this.addFittingState.selectedCategory,
      event: 'event from storage event listener',
    });
  }

  /**
   * Handles storage event for category renaming
   */
  private storageEventRenameCategory(categoryList: TabDescription[]): void {
    // When a category is renamed, the selected category should be updated
    for (let i = 0; i < categoryList.length; i++) {
      if (categoryList[i].tabName !== this.addFittingState.categoryList[i].tabName) {
        this.addFittingState.selectedCategory = this.addFittingState.categoryList[i].tabName;
        break;
      }
    }
  }

  /**
   * Handles storage event for category deletion
   */
  private storageEventDeleteCategory(): void {
    // When a category is deleted, the selected category should be the first one
    this.addFittingState.selectedCategory = this.addFittingState.categoryList[0].tabName;
  }

  //#endregion

  //#region Systems operations

  /**
   * Handle the events for Create System
   */
  private storageEventCreateSystem(): void {
    this.updateSystemsList();

    // Select the newly created system
    this.addFittingState.selectedSystem =
      this.addFittingState.systemList[this.addFittingState.systemList.length - 1].name;

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.addFittingState);

    // Update the state
    this.onValueChanged({
      value: this.addFittingState.selectedSystem,
      event: 'create',
    });
  }

  /**
   * Handle the events for Rename System
   */
  private storageEventRenameSystem(): void {
    let systemsList: SystemInfo[] = [];
    this.systemInfo$.pipe(take(1)).subscribe((response) => {
      systemsList = response;
    });
    this.updateSystemsList();

    // Select the renamed system
    for (let index = 0; index < systemsList.length; index++) {
      if (systemsList[index].name !== this.addFittingState.systemList[index].name) {
        this.addFittingState.selectedSystem = this.addFittingState.systemList[index].name;
        break;
      }
    }

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.addFittingState);

    // Update the state
    this.onValueChanged({
      value: this.addFittingState.selectedSystem,
      event: 'rename',
    });
  }

  /**
   * Handle the events for Delete System
   */
  private storageEventDeleteSystem(): void {
    let systemsList: SystemInfo[] = [];
    this.systemInfo$.pipe(take(1)).subscribe((response) => {
      systemsList = response;
    });
    this.updateSystemsList();

    // Select the first system in the list if the deleted system was the first one
    // Otherwise, select the system that was before the deleted one
    if (systemsList[0].name !== this.addFittingState.systemList[0].name) {
      this.addFittingState.selectedSystem = this.addFittingState.systemList[0].name;
    } else if (
      systemsList[systemsList.length - 1].name !==
      this.addFittingState.systemList[this.addFittingState.systemList.length - 1].name
    ) {
      this.addFittingState.selectedSystem =
        this.addFittingState.systemList[this.addFittingState.systemList.length - 1].name;
    } else {
      for (let index = 1; index < systemsList.length; index++) {
        if (systemsList[index].name !== this.addFittingState.systemList[index].name) {
          this.addFittingState.selectedSystem = this.addFittingState.systemList[index - 1].name;
          break;
        }
      }
    }

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.addFittingState);

    // Update the state
    this.onValueChanged({
      value: this.addFittingState.selectedSystem,
      event: 'delete',
    });
  }

  /**
   * Handle the events for Duplicate System, Import Systems and Reordered Systems
   */
  private storageEventDuplicateImportReorderedSystem(): void {
    const systemSelected = this.addFittingState.selectedSystem;

    this.updateSystemsList();

    this.addFittingState.selectedSystem = systemSelected;
  }

  /**
   * This method updates the systems list in the state
   */
  private updateSystemsList(): void {
    this.facade.updateSystemList();
    this.systemInfo$ = this.facade.selectSystems();
    this.systemInfo$.subscribe((response) => {
      this.addFittingState.systemList = response;
    });
  }

  //#endregion
}
