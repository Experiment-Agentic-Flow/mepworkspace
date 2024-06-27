/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, Subject, of, switchMap, take, takeUntil } from 'rxjs';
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
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { SystemCategories } from '../../models/system-categories';
import { CategoryScopeComponent } from '../category-scope/category-scope.component';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';

@Component({
  selector: 'sysque-manage-mode-dest-panel-frame',
  templateUrl: './manage-mode-dest-panel-frame.component.html',
  styleUrls: ['./manage-mode-dest-panel-frame.component.scss'],
})
export class ManageModeDestPanelFrameComponent implements OnInit, OnDestroy {
  @Input() showAddFittingBtn: boolean;
  @Input() isSystemSource: boolean;
  @Input() key: string;
  @Input() showRootPath: boolean;
  @Output() pasteError: EventEmitter<string> = new EventEmitter<string>();
  @Output() showDuplicateError: EventEmitter<PastedItemsInfo[]> = new EventEmitter<PastedItemsInfo[]>();
  public sourceState: SysqueElectricalState = new SysqueElectricalState();
  public categoryList$: Observable<TabDescription[]>;
  public fittingList$: Observable<Item[]>;
  public systemInfo$: Observable<SystemInfo[]>;
  public state: SysqueElectricalState = new SysqueElectricalState();
  public system: string = '';
  public menuItems: any[] = [
    { label: GlobalConstants.CreateSystem, disabled: false },
    { label: GlobalConstants.RenameSystem, disabled: this.system === '' },
    { label: GlobalConstants.DeleteSystem, disabled: this.system === '' },
  ];
  public isContextMenuVisible: boolean = this.system != '';
  public destinationMenuItems: any[] = [{ text: 'Paste' }];
  public fittingList: Item[];
  public tooltipItems: TooltipItem[] = [];
  public defaultCategory: string;
  public stateSystemInfo$: Observable<SystemInfo[]>;
  public stateCategoryList$: Observable<TabDescription[]>;
  public stateFittingsList$: Observable<Item[]>;
  public warningMsg: string = '';
  public copiedItemInfo: PastedItemsInfo = new PastedItemsInfo();
  public copiedItemList: PastedItemsInfo[] = [];
  public categories = SystemCategories.getSystemCategories().slice(2, 7);
  public IsCopyCategory = false;
  public isHangerSetUp = false;
  private readonly closed$ = new Subject<void>();

  @ViewChild(CategoryScopeComponent) categoryScope: CategoryScopeComponent;

  constructor(
    @Inject(MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN) public facade: IManageModePanelFrameFacade,
    private cd: ChangeDetectorRef,
    public sysqueStateService: SysQueStateService,
    public copyPasteService: SysQueCopyPasteService
  ) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.sysqueStateService.manageDest$.pipe(takeUntil(this.closed$)).subscribe((state) => {
      this.state = state;
      this.updateData();
    });
    this.menuItems = [
      { label: GlobalConstants.CreateSystem, disabled: false },
      { label: GlobalConstants.RenameSystem, disabled: this.system === '' },
      { label: GlobalConstants.DeleteSystem, disabled: this.system === '' },
    ];
    this.IsCopyCategory = false;
    this.updateData();
  }

  private updateData(): void {
    this.systemInfo$ = of(this.state.systemList);
    this.system = this.state.selectedSystem;
    this.categoryList$ = of(this.state.categoryList);
    this.fittingList$ = of(this.state.fittingList);
    this.fittingList = this.state.fittingList;
    this.defaultCategory = this.state.selectedCategory;
    this.state.selectedSystem = this.system;
    this.cd.detectChanges();
  }

  public ngOnDestroy(): void {
    window.removeEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));
    this.closed$.next();
    this.closed$.complete();
  }

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  public onContextMenuShowing(event): void {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

  public onContextMenuItemClick(event): void {
    if (event.itemData.text === 'Paste') {
      this.warningMsg = '';
      this.IsCopyCategory = false;
      this.copiedItemInfo = new PastedItemsInfo();
      this.sourceState = this.sysqueStateService.getManageSrcState();
      if (this.validatePasteScenario(this.state, this.sourceState) === false) {
        this.pasteError.emit(this.warningMsg);
      } else {
        this.checkForDuplicateItems();
      }
    }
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

  public onPasteEventLogic(copiedItems: PastedItemsInfo[]): void {
    this.facade.executePasteItemsAction(copiedItems);
    this.facade.updateLocalStorage(GlobalConstants.CanExecutePasteLogic, false);
    this.updateStatus();
    this.resetItemStyle(null, false);
  }

  public executeCopyCategoryLogic(isReplaceAll: boolean): void {
    this.facade.logicToExecuteForCopyCategory(isReplaceAll);
    this.updateStatus();
  }

  public updateStatus(): void {
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.fittingList$ = this.facade.getFittings(this.state.selectedSystem, this.state.selectedCategory);
    this.fittingList$.pipe(takeUntil(this.closed$)).subscribe((response) => {
      this.fittingList = response;
    });
    this.copyPasteService.setCopiedItemsName([]);
    this.copyPasteService.setCopiedItemsList([]);
    this.copyPasteService.setDuplicateItemsList([]);
  }

  public resetItemStyle(item: Item, isCancel: boolean): void {
    this.categoryScope.resetStyle(item, isCancel);
  }

  public validatePasteScenario(destState: SysqueElectricalState, sourceState: SysqueElectricalState): boolean {
    const ifDestCategoryIsCustomContent = this.checkIfCustomContent(destState);
    const ifSrcCategoryIsCustomContent = this.checkIfCustomContent(sourceState);

    if (destState.selectedSystem == sourceState.selectedSystem) {
      this.IsCopyCategory
        ? (this.warningMsg = GlobalConstants.CopyCategorySameSystem)
        : (this.warningMsg = GlobalConstants.BothSelectedSystemSame);
      return false;
    }
    if (ifSrcCategoryIsCustomContent != 'true') {
      if (sourceState.selectedCategory != destState.selectedCategory) {
        this.IsCopyCategory
          ? (this.warningMsg =
              GlobalConstants.CopyCategoryMismatched +
              sourceState.selectedCategory +
              GlobalConstants.CopyCategoryMismatchedPart)
          : (this.warningMsg =
              GlobalConstants.CategoryMismatched +
              sourceState.selectedCategory +
              GlobalConstants.CategoryMismatchedPart +
              sourceState.selectedCategory +
              GlobalConstants.CategoryMismatchedPart2);
        return false;
      }
    } else {
      if (ifDestCategoryIsCustomContent != 'true') {
        this.IsCopyCategory
          ? (this.warningMsg =
              GlobalConstants.CopyCategoryMismatched +
              sourceState.selectedCategory +
              GlobalConstants.CopyCategoryMismatchedPart)
          : (this.warningMsg = GlobalConstants.CustomContentFitting);
        return false;
      }
    }

    this.getSelectedItemsDetails();
    const result = this.categories.some((category) => category.text == this.copiedItemInfo.category);
    if (result) {
      const isSrcClearance = sourceState.systemList.find((x) => x.name === sourceState.selectedSystem)?.isClearance;
      const isDestClearance = destState.systemList.find((x) => x.name === destState.selectedSystem)?.isClearance;
      const response = isSrcClearance === isDestClearance;
      if (!response) {
        this.warningMsg = GlobalConstants.ClearanceSystemTypeMisMatch;
        return false;
      }
    }
    return true;
  }

  public checkIfCustomContent(state: SysqueElectricalState): string {
    const selectedCategory = state.categoryList.find((category) => category.tabName === state.selectedCategory);
    return selectedCategory ? selectedCategory.isCustomContent.toLowerCase() : '';
  }

  public getSelectedItemsDetails(): void {
    let copiedItems: Item[] = [];
    this.copyPasteService.copiedItemsList$.subscribe((data) => {
      copiedItems = data;
    });
    const list = this.IsCopyCategory ? this.sourceState.fittingList : copiedItems;
    this.copiedItemList = [];
    Object.values(list).forEach((item) => {
      this.copiedItemInfo = new PastedItemsInfo();
      this.copiedItemInfo.copiedItem = item;
      this.copiedItemInfo.srcSystemName = this.sourceState.selectedSystem;
      this.copiedItemInfo.destSystemName = this.state.selectedSystem;
      this.copiedItemInfo.category = this.sourceState.selectedCategory;
      this.copiedItemInfo.destCategory = this.state.selectedCategory;
      this.copiedItemInfo.isDestCustomContent = this.state.categoryList.filter(
        (category) => category.tabName == this.state.selectedCategory
      )[0]?.isCustomContent;
      this.copiedItemList.push(this.copiedItemInfo);
    });
  }

  public checkForDuplicateItems(): void {
    let duplicateItemLists: PastedItemsInfo[];
    this.facade
      .checkForDuplicateItemsInDestination(this.copiedItemList)
      .pipe(takeUntil(this.closed$))
      .subscribe((response) => {
        duplicateItemLists = response;
      });
    let filteredList = duplicateItemLists.filter((item) => item.isDuplicate);
    if (duplicateItemLists.length > 0 && filteredList.length > 0) {
      this.warningMsg = "'" + this.sourceState.fittingList[0].name + GlobalConstants.DoReplaceExistingItem;
      this.IsCopyCategory
        ? this.facade.updateLocalStorage(GlobalConstants.CopyCategory, {
            status: 'true',
            destSystem: this.state.selectedSystem,
          })
        : this.showDuplicateError.emit(duplicateItemLists);
    } else {
      this.onPasteEventLogic(this.copiedItemList);
    }
  }

  public onRightClick(e: MouseEvent): void {
    e.preventDefault();
  }

  public onValueChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();
    this.categoryList$ = of([]);
    this.state.selectedSystem = e.value;
    this.sysqueStateService.updateDestProperty('selectedSystem', e.value);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';

    this.initializeSystem(e.value);
    this.systemInfo$ = of(this.state.systemList);

    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, this.state);

    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
  }

  public clearFittingsAndCategories(): void {
    this.fittingList$ = of([]);
    this.fittingList = [];
  }

  private initializeSystem(selectedSystem: any): void {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.state.selectedSystem = selectedSystem;
    this.updateState();
  }

  private updateMenuItems(): void {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string): void {
    this.categoryList$ = this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$.subscribe((categories) => {
      this.state.categoryList = categories;
    });
    this.updateState();
  }

  public setDefaultCategoryAndFittingList(): void {
    this.categoryList$.pipe(
      take(1),
      switchMap((categories) => {
        if (categories && categories.length > 0) {
          this.defaultCategory = categories[0].tabName;
          console.log('category', this.defaultCategory);
          this.sysqueStateService.updateDestProperty('selectedCategory', this.defaultCategory);
        }

        return this.facade.getFittings(this.state.selectedSystem, this.defaultCategory);
      }),
      take(1)
    ).subscribe((data) => {
      const fittingList = [];
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.defaultCategory);
        fittingList.push(item);
      });
      this.sysqueStateService.updateDestProperty('fittingList', fittingList);
      this.fittingList = fittingList;
      console.log('fitting', this.fittingList);
      this.updateState();
    });
  }

  public onCategoryChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();

    this.fittingList$ = of([]);
    this.fittingList = [];
    this.fittingList$ = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, e.value);
    this.fittingList$.pipe(takeUntil(this.closed$)).subscribe((response) => {
      this.state.fittingList = { ...response };
      this.fittingList = response;
    });
    this.state.selectedCategory = e.value;
    this.defaultCategory = e.value;
    this.updateState();
  }

  public handleContextMenuItem(item: string): void {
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

  public storageEventListener(event: StorageEvent): void {
    if (!event) return;

    switch (event.key) {
      case GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE:
        this.state.fittingList = [];
        this.state = event.newValue && JSON.parse(event.newValue);
        this.cd.detectChanges();
        break;
      case GlobalConstants.SYSTEM_CREATION_SUCCESS:
        if (event.newValue === GlobalConstants.TRUE.toLocaleLowerCase()) {
          this.updateSystemsList();

          // Update the state
          this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);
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
      case GlobalConstants.CopyCategoryReplaceDuplicate:
        if (event.newValue === 'true' || event.newValue === 'false') {
          this.executeCopyCategoryLogic(JSON.parse(event.newValue));
        }
        break;
      case GlobalConstants.CopyCategoryIsHangerSetUp:
        if (event.newValue === 'true' || event.newValue === 'false') {
          this.isHangerSetUp = JSON.parse(event.newValue);
          this.checkForDuplicateItemsForCopyCategory();
        }
        break;
      case GlobalConstants.LINE_GRAPHICS_SUCCESS:
        this.onCategoryChanged({ value: this.state.selectedCategory });
        break;
    }
  }
  
  //#region Category operations

  /**
   * Handles storage events for category options
   * @param key - key to identify the storage event
   */
  private storageEventListenerForCategories(key: string): void {
    this.sourceState = this.sysqueStateService.getManageSrcState();
    let categoryList: TabDescription[];
    this.categoryList$.pipe(take(1)).subscribe((response) => {
      categoryList = response;
    });

    this.retrieveCategories(this.state.selectedSystem);

    if (key === GlobalConstants.CATEGORY_RENAMED_SUCCESS) {
      this.storageEventRenameCategory(categoryList);
    } else if (key === GlobalConstants.CATEGORY_DELETED_SUCCESS) {
      this.storageEventDeleteCategory();
    }

    this.onCategoryChanged({ value: this.state.selectedCategory, event: 'event from storage event listener' });

    
    this.sysqueStateService.setManageDestState(this.state);
  }

  /**
   * Handles storage event for category renaming
   */
  private storageEventRenameCategory(categoryList: TabDescription[]): void {
    // When a category is renamed, the selected category should be updated
    if (this.state.selectedSystem !== this.sourceState.selectedSystem) {
      return;
    }

    // If source system is the same as the destination system
    // Check if the selected category in destination is the same as the renamed category in source
    // If it is, update the selected category in destination with the renamed category
    for (let i = 0; i < categoryList.length; i++) {
      if (
        categoryList[i].tabName !== this.state.categoryList[i].tabName &&
        categoryList[i].tabName === this.state.selectedCategory
      ) {
        this.state.selectedCategory = this.state.categoryList[i].tabName;
        break;
      }
    }
    
    this.sysqueStateService.setManageDestState(this.state);
  }

  /**
   * Handles storage event for category deletion
   */
  private storageEventDeleteCategory(): void {
    // When a category is deleted, the selected category should be the first one
    if (this.state.selectedSystem !== this.sourceState.selectedSystem) {
      return;
    }

    // If source system is the same as the destination system
    // The selected category should be the first one
    this.state.selectedCategory = this.state.categoryList[0].tabName;
    
    this.sysqueStateService.setManageDestState(this.state);
  }

  //#endregion

  //#region Systems operations

  /**
   * Handle the events for Rename System
   */
  private storageEventRenameSystem(): void {
    const selectedSystem = this.state.selectedSystem;
    let systemsList: SystemInfo[] = [];
    this.systemInfo$.pipe(take(1)).subscribe((response) => {
      systemsList = response;
    });

    this.updateSystemsList();

    if (this.getSystemsNameList().includes(this.state.selectedSystem)) {
      return;
    }

    // If the renamed system is the selected system in destination
    // Select the renamed system
    // Otherwise, let the selected system be the same
    for (let index = 0; index < systemsList.length; index++) {
      if (systemsList[index].name !== this.state.systemList[index].name) {
        this.state.selectedSystem = this.state.systemList[index].name;
        break;
      }
    }

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);

    // Update the state if selectedSystem changed
    if (selectedSystem !== this.state.selectedSystem) {
      this.onValueChanged({
        value: this.state.selectedSystem,
        event: 'rename',
      });
    }
    this.sysqueStateService.setManageDestState(this.state);
  }

  /**
   * Handle the events for Delete System
   */
  private storageEventDeleteSystem(): void {
    const selectedSystem = this.state.selectedSystem;
    let systemsList: SystemInfo[] = [];
    this.systemInfo$.pipe(take(1)).subscribe((response) => {
      systemsList = response;
    });

    this.updateSystemsList();

    if (this.getSystemsNameList().includes(this.state.selectedSystem)) {
      return;
    }

    // Select the first system in the list if the deleted system was the first one
    // Otherwise, select the system that was before the deleted one
    if (systemsList[0].name !== this.state.systemList[0].name) {
      this.state.selectedSystem = this.state.systemList[0].name;
    } else if (
      systemsList[systemsList.length - 1].name !== this.state.systemList[this.state.systemList.length - 1].name
    ) {
      this.state.selectedSystem = this.state.systemList[this.state.systemList.length - 1].name;
    } else {
      for (let index = 1; index < systemsList.length; index++) {
        if (systemsList[index].name !== this.state.systemList[index].name) {
          this.state.selectedSystem = this.state.systemList[index - 1].name;
          break;
        }
      }
    }

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);

    // Update the state if selectedSystem changed
    if (selectedSystem !== this.state.selectedSystem) {
      this.onValueChanged({
        value: this.state.selectedSystem,
        event: 'delete',
      });
    }
    this.sysqueStateService.setManageDestState(this.state);
  }

  /**
   * Handle the events for Duplicate System, Import Systems and Reordered Systems
   */
  private storageEventDuplicateImportReorderedSystem(): void {
    const systemSelected = this.state.selectedSystem;

    this.updateSystemsList();

    this.state.selectedSystem = systemSelected;

    this.sysqueStateService.setManageDestState(this.state);
  }

  /**
   * This method updates the systems list in the state
   */
  private updateSystemsList(): void {
    this.facade.updateSystemList();
    this.systemInfo$ = this.facade.selectSystems();
    this.systemInfo$.subscribe((response) => {
      this.state.systemList = response;
    });
  }

  /**
   * This method returns the list of system names
   * @returns - List of system names
   */
  private getSystemsNameList(): string[] {
    let systemsList: string[] = [];
    this.systemInfo$.pipe(take(1)).subscribe((response) => {
      systemsList = response.map((system) => system.name);
    });
    return systemsList;
  }

  //#endregion

  public updateState(): void {
    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, this.state);
  }

  public validateCopyCategory(): void {
    this.sourceState = this.sysqueStateService.getManageSrcState();
    this.IsCopyCategory = true;

    if (!this.validatePasteScenario(this.state, this.sourceState)) {
      this.pasteError.emit(this.warningMsg);
      return;
    }

    if (this.copiedItemInfo.category.toLowerCase() !== GlobalConstants.BuildingLayout) {
      this.checkForDuplicateItemsForCopyCategory();
      return;
    }
    const result = this.state.isHangerNeeded;
    if (result) {
      this.facade.updateLocalStorage(GlobalConstants.ShowHangerSetUp, 'true');
      return;
    }

    this.checkForDuplicateItemsForCopyCategory();
  }

  public checkForDuplicateItemsForCopyCategory(): void {
    this.facade
      .checkForDuplicateItemsInDestForCopyCategory(this.copiedItemList)
      .pipe(takeUntil(this.closed$))
      .subscribe((result) => {
        if (result) {
          this.facade.updateLocalStorage(GlobalConstants.CopyCategory, {
            status: 'true',
            destSystem: this.state.selectedSystem,
          });
        } else {
          this.executeCopyCategoryLogic(result);
        }
      });
  }
}
