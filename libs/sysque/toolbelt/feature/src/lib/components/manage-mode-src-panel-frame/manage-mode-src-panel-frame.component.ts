/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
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
import { Observable, Subject, of, take, takeUntil } from 'rxjs';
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
import { SystemCategories } from '../../models/system-categories';
import { SysQueContextMenuComponent } from 'libs/sysque/shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { ElectricalCategoryNames } from '../../../../../../shared/ui/src/lib/enums/electrical-category-names';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';

@Component({
  selector: 'sysque-manage-src-mode-panel-frame',
  templateUrl: './manage-mode-src-panel-frame.component.html',
  styleUrls: ['./manage-mode-src-panel-frame.component.scss'],
})
export class ManageModeSrcPanelFrameComponent implements OnInit, OnDestroy {
  @Input() showAddFittingBtn: boolean;
  @Input() isSystemSource: boolean;
  @Input() key: string;
  @Input() showRootPath: boolean;
  @Output() onCopyCategoryToSystem: EventEmitter<string> = new EventEmitter<string>();
  public categoryList$: Observable<TabDescription[]>;
  public fittingList$: Observable<Item[]>;
  public systemInfo$: Observable<SystemInfo[]>;
  public state: SysqueElectricalState = new SysqueElectricalState();
  public system: string = '';
  public defaultCategory: string;
  public menuItems: any[];
  public categoryMenuItems: any[];
  public destinationMenuItems: any[] = [{ text: GlobalConstants.Paste }];
  public isContextMenuVisible: boolean = this.system != '';
  public fittingList: Item[];
  public tooltipItems: TooltipItem[] = [];
  public stateSystemInfo$: Observable<SystemInfo[]>;
  public stateCategoryList$: Observable<TabDescription[]>;
  public stateFittingsList$: Observable<Item[]>;
  public selectedItems: Item[] = [];
  public categories = SystemCategories.getSystemCategories().slice(2, 7);
  public electricalCategoryNames = Object.values(ElectricalCategoryNames).map((value) => value.toLocaleLowerCase());
  private readonly closed$ = new Subject<void>();

  constructor(
    @Inject(MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN) public facade: IManageModePanelFrameFacade,
    private cd: ChangeDetectorRef,
    private sysqueStateService: SysQueStateService,
    public copyPasteService: SysQueCopyPasteService
  ) {}

  public ngOnDestroy(): void {
    window.removeEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));
    this.closed$.next();
    this.closed$.complete();
  }

  public ngOnInit(): void {
    window.addEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));
    this.sysqueStateService.manageSrc$.pipe(takeUntil(this.closed$)).subscribe((state) => {
      this.state = state;
      this.updateData();
    });

    this.clearFittingsAndCategories();
    this.copyPasteService.setCopiedItemsList([]);
    // Call initial updateData
    this.updateData();
  }

  private updateData(): void {
    this.system = this.state.selectedSystem;
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.defaultCategory = this.state.selectedCategory;
    this.fittingList = this.state.fittingList;
    this.fittingList$ = of(this.fittingList);
    this.menuItems = [
      { label: GlobalConstants.CreateSystem, disabled: false },
      { label: GlobalConstants.RenameSystem, disabled: this.system === '' },
      { label: GlobalConstants.DeleteSystem, disabled: this.system === '' },
    ];
    this.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      {
        label: GlobalConstants.RenameCategory,
        disabled: this.electricalCategoryNames.includes(this.state.selectedCategory.toLocaleLowerCase()),
      },
      {
        label: GlobalConstants.DeleteCategory,
        disabled: this.electricalCategoryNames.includes(this.state.selectedCategory.toLocaleLowerCase()),
      },
      { divider: true, disabled: true },
      { label: GlobalConstants.CopyCategoryToSystem, disabled: this.defaultCategory === '' },
    ];
    this.cd.detectChanges();
  }

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  public onContextMenuShowing(event): void {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
  }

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

  public updateCopiedItemList(e: Item): void {
    this.copyPasteService.copiedItemsList$.pipe(takeUntil(this.closed$)).subscribe((data) => {
      this.selectedItems = data;
    });
    if (!this.selectedItems.includes(e)) {
      this.selectedItems.push(e);
    }
    this.copyPasteService.setCopiedItemsList(this.selectedItems);
  }

  public onRightClick(e: MouseEvent): void {
    e.preventDefault();
  }

  public onValueChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.sysqueStateService.updateSrcProperty('selectedSystem', e.value);
    this.system = e.value;
    this.sysqueStateService.setManageSrcState(this.state);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
    this.clearFittingsAndCategories();
    this.initializeSystem(e.value);
    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
      this.state.selectedCategory.toLocaleLowerCase()
    );
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
      this.state.selectedCategory.toLocaleLowerCase()
    );
    this.categoryMenuItems[2].disabled = this.electricalCategoryNames.includes(
      this.state.selectedCategory.toLocaleLowerCase()
    );
  }

  public clearFittingsAndCategories(): void {
    this.categoryList$ = of([]);
    this.fittingList$ = of([]);
    this.fittingList = [];
    this.copyPasteService.setCopiedItemsName([]);
    this.copyPasteService.setCopiedItemsList([]);
    this.copyPasteService.setDuplicateItemsList([]);
  }

  private initializeSystem(selectedSystem: any): void {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.sysqueStateService.updateSrcProperty('selectedSystem', selectedSystem);
    this.updateState();
  }

  private updateMenuItems(): void {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string): void {
    this.categoryList$ = this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$.subscribe((categories) => {
      this.sysqueStateService.updateSrcProperty('categoryList', categories);
      this.state.categoryList = categories;
    });
    this.updateState();
  }

  public setDefaultCategoryAndFittingList(): void {
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.sysqueStateService.updateSrcProperty('selectedCategory', this.defaultCategory);
      }
    });
    this.fittingList$ = this.facade.getFittings(this.state.selectedSystem, this.state.selectedCategory);
    const fittingList = [];
    this.fittingList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.defaultCategory);
        fittingList.push(item);
      });
      this.sysqueStateService.updateSrcProperty('fittingList', fittingList);
      this.fittingList = fittingList;
    });
    this.updateState();
  }

  public onCategoryChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();
    this.fittingList$ = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, e.value);
    this.fittingList$.pipe(takeUntil(this.closed$)).subscribe((response) => {
      this.sysqueStateService.updateSrcProperty('fittingList', response);
      this.fittingList = response;
      this.sysqueStateService.updateSrcProperty('selectedCategory', e.value);
      this.defaultCategory = e.value;
      this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
        this.state.selectedCategory.toLocaleLowerCase()
      );
      this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
        this.state.selectedCategory.toLocaleLowerCase()
      );
      this.updateState();
    });
  }

  public handleContextMenuItem(item: string): void {
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);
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
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);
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
      case GlobalConstants.CopyCategoryToSystem:
        this.onCopyCategoryToSystem.emit(this.defaultCategory);
        break;
    }
  }

  public storageEventListener(event: StorageEvent): void {
    if (!event) return;

    switch (event.key) {
      case GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE:
        this.state = event.newValue && JSON.parse(event.newValue);
        this.fittingList$ = of(this.state.fittingList);
        this.cd.detectChanges();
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
          this.onCategoryChanged({ value: this.state.selectedCategory, event: 'event from storage event listener' });
        }
        break;
      case GlobalConstants.LINE_GRAPHICS_SUCCESS:
        this.onCategoryChanged({ value: this.state.selectedCategory });
        break;
    }
  }

  //#region Category options

  /**
   * Handles storage events for category options
   * @param key - key to identify the storage event
   */
  private storageEventListenerForCategories(key: string): void {
    let categoryList: TabDescription[];
    this.categoryList$.pipe(take(1)).subscribe((response) => {
      categoryList = response;
    });

    this.retrieveCategories(this.state.selectedSystem);

    // Handle category changes
    if (key === GlobalConstants.CATEGORY_RENAMED_SUCCESS) {
      this.storageEventRenameCategory(categoryList);
    } else if (key === GlobalConstants.CATEGORY_DELETED_SUCCESS) {
      this.storageEventDeleteCategory();
    }

    // Update state
    this.onCategoryChanged({
      value: this.state.selectedCategory,
      event: 'event from storage event listener',
    });
  }

  /**
   * Handles storage event for category renaming
   */
  private storageEventRenameCategory(categoryList: TabDescription[]): void {
    // When a category is renamed, the selected category should be updated
    for (let i = 0; i < categoryList.length; i++) {
      if (categoryList[i].tabName !== this.state.categoryList[i].tabName) {
        this.state.selectedCategory = this.state.categoryList[i].tabName;
        break;
      }
    }
  }

  /**
   * Handles storage event for category deletion
   */
  private storageEventDeleteCategory(): void {
    // When a category is deleted, the selected category should be the first one
    this.state.selectedCategory = this.state.categoryList[0].tabName;
  }

  //#endregion

  //#region Systems operations

  /**
   * Handle the events for Create System
   */
  private storageEventCreateSystem(): void {
    this.updateSystemsList();

    // Select the newly created system
    this.state.selectedSystem = this.state.systemList[this.state.systemList.length - 1].name;

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);

    // Update the state
    this.onValueChanged({
      value: this.state.selectedSystem,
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
      if (systemsList[index].name !== this.state.systemList[index].name) {
        this.state.selectedSystem = this.state.systemList[index].name;
        break;
      }
    }

    // Update the state
    this.facade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.state);

    // Update the state
    this.onValueChanged({
      value: this.state.selectedSystem,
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

    // Update the state
    this.onValueChanged({
      value: this.state.selectedSystem,
      event: 'delete',
    });
  }

  /**
   * Handle the events for Duplicate System, Import Systems and Reordered Systems
   */
  private storageEventDuplicateImportReorderedSystem(): void {
    const systemSelected = this.state.selectedSystem;

    this.updateSystemsList();

    this.state.selectedSystem = systemSelected;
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

  //#endregion

  public updateState(): void {
    this.sysqueStateService.setManageSrcState(this.state);
  }
}
