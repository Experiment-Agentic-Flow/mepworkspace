/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  AfterViewInit,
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
import { Observable, Subject, of, takeUntil } from 'rxjs';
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
export class ManageModeDestPanelFrameComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() showAddFittingBtn: boolean;
  @Input() isSystemSource: boolean;
  @Input() key: string;
  @Input() showRootPath: boolean;
  @Output() pasteError: EventEmitter<string> = new EventEmitter<string>();
  @Output() showDuplicateError: EventEmitter<PastedItemsInfo[]> = new EventEmitter<PastedItemsInfo[]>();
  public sourceState: SysqueElectricalState = new SysqueElectricalState();
  public categoryList$: Observable<TabDescription[]>;
  public fittingsList$: Observable<Item[]>;
  public systemInfo$: Observable<SystemInfo[]>;
  public state: SysqueElectricalState = new SysqueElectricalState();
  public system: string = '';
  public menuItems: any[] = [
    { label: 'Create System', disabled: false },
    { label: 'Rename System', disabled: this.system === '' },
    { label: 'Remove System', disabled: this.system === '' },
  ];
  public isContextMenuVisible: boolean = this.system != '';
  public destinationMenuItems: any[] = [{ text: 'Paste' }];
  public fittingsList: Item[];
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
    private sysqueStateService: SysQueStateService,
    public copyPasteService: SysQueCopyPasteService
  ) {}

  public ngAfterViewInit(): void {
    this.state = this.facade.getManageModeDestinationState();
    this.system = this.state.selectedSystem;
    this.state.selectedSystem = undefined;
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.fittingsList$ = of(this.state.fittingList);
    this.defaultCategory = this.state.selectedCategory;
    this.state.selectedSystem = this.system;
    this.facade
      .getFittings(this.system, this.defaultCategory)
      .pipe(takeUntil(this.closed$))
      .subscribe((response) => {
        this.fittingsList = response;
      });
    this.fittingsList$ = of(this.fittingsList);
    this.cd.detectChanges();
  }

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.sysqueStateService.manageDest$.pipe(takeUntil(this.closed$)).subscribe((state) => {
      console.log(state);
    });
    this.menuItems = [
      { label: 'Create System', disabled: false },
      { label: 'Rename System', disabled: this.system === '' },
      { label: 'Remove System', disabled: this.system === '' },
    ];
    this.clearFittingsAndCategories();
    this.categoryList$ = of([]);
    this.systemInfo$ = of(this.state.systemList);
    this.fittingsList$ = undefined;
    this.categoryList$ = undefined;
    this.fittingsList = undefined;
    this.defaultCategory = undefined;
    this.system = undefined;
    this.state = undefined;
    this.IsCopyCategory = false;
    this.facade.getLocalStorageUpdate().subscribe((data) => {
      if (data === GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE) {
        this.facade
          .getFittings(this.system, this.defaultCategory)
          .pipe(takeUntil(this.closed$))
          .subscribe((response) => {
            this.fittingsList = response;
          });
        this.fittingsList$ = of(this.fittingsList);
      }
    });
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
    this.fittingsList$ = this.facade.getFittings(this.state.selectedSystem, this.state.selectedCategory);
    this.fittingsList$.pipe(takeUntil(this.closed$)).subscribe((response) => {
      this.fittingsList = response;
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
    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, this.state);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';

    this.clearFittingsAndCategories();
    this.categoryList$ = of([]);
    this.initializeSystem(e.value);
    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
  }

  public clearFittingsAndCategories(): void {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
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
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.state.selectedCategory = this.defaultCategory;
      }
    });
    this.fittingsList$ = this.facade.getFittings(this.state.selectedSystem, this.state.selectedCategory);
    this.state.fittingList = [];
    this.fittingsList$.pipe(takeUntil(this.closed$)).subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.defaultCategory);
        this.state.fittingList.push(item);
      });
      this.fittingsList = this.state.fittingList;
    });
    this.updateState();
  }

  public onCategoryChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();

    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.fittingsList$ = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, e.value);
    this.fittingsList$.pipe(takeUntil(this.closed$)).subscribe((response) => {
      this.state.fittingList = { ...response };
      this.fittingsList = response;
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

  public storageEventListener(event: StorageEvent): void {
    const systemActions = [
      GlobalConstants.SYSTEM_CREATION_SUCCESS,
      GlobalConstants.SYSTEM_DELETED_SUCCESS,
      GlobalConstants.SYSTEM_RENAMED_SUCCESS,
      GlobalConstants.SYSTEM_DUPLICATED_SUCCESS,
    ];

    const categoryActions = [GlobalConstants.CATEGORY_CREATION_SUCCESS, GlobalConstants.CATEGORY_RENAMED_SUCCESS];

    const panelStates = [GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE];

    if (event && panelStates.includes(event.key) && event.newValue !== event.oldValue) {
      this.state.fittingList = [];
      this.state = event.newValue && JSON.parse(event.newValue);
      this.cd.detectChanges();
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
    if (event && event.key == GlobalConstants.CanExecutePasteLogic && event.newValue === 'true') {
      this.copyPasteService.duplicateItemList$.pipe(takeUntil(this.closed$)).subscribe((data) => {
        this.copiedItemList = data;
      });
      this.onPasteEventLogic(this.copiedItemList);
    }

    if (
      event &&
      event.key == GlobalConstants.CopyCategoryReplaceDuplicate &&
      (event.newValue === 'true' || event.newValue === 'false')
    ) {
      this.executeCopyCategoryLogic(JSON.parse(event.newValue));
    }

    if (
      event &&
      event.key == GlobalConstants.CopyCategoryIsHangerSetUp &&
      (event.newValue === 'true' || event.newValue === 'false')
    ) {
      this.isHangerSetUp = JSON.parse(event.newValue);
      this.checkForDuplicateItemsForCopyCategory();
    }
  }

  public storageEventListenerForCategories(key: string): void {
    this.sourceState = this.sysqueStateService.getManageSrcState();
    let categoryList: TabDescription[];
    let currentCategory = this.state.selectedCategory;
    this.categoryList$.subscribe((categories) => {
      categoryList = categories;
    });
    this.retrieveCategories(this.state.selectedSystem);
    if (key === GlobalConstants.CATEGORY_CREATION_SUCCESS) {
      this.state.selectedCategory = currentCategory;
    }
    if (
      key === GlobalConstants.CATEGORY_RENAMED_SUCCESS &&
      this.state.selectedSystem === this.sourceState.selectedSystem
    ) {
      for (let i = 0; i < categoryList.length; i++) {
        if (
          categoryList[i].tabName !== this.state.categoryList[i].tabName &&
          categoryList[i].tabName === this.state.selectedCategory
        ) {
          this.state.selectedCategory = this.state.categoryList[i].tabName;
          break;
        }
      }
    }
    this.onCategoryChanged({ value: this.state.selectedCategory, event: 'event from storage event listener' });
    this.cd.detectChanges();
  }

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
