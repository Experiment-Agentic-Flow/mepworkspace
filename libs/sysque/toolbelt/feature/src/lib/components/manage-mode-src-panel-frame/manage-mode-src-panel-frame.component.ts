/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren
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
import { SystemCategories } from '../../models/system-categories';
import { SysQueContextMenuComponent } from 'libs/sysque/shared/ui/src/lib/components/sysque-context-menu/sysque-context-menu.component';
import { ElectricalCategoryNames } from '../../../../../../shared/ui/src/lib/enums/electrical-category-names';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';

@Component({
  selector: 'sysque-manage-src-mode-panel-frame',
  templateUrl: './manage-mode-src-panel-frame.component.html',
  styleUrls: ['./manage-mode-src-panel-frame.component.scss'],
})
export class ManageModeSrcPanelFrameComponent implements OnInit {
  @Input() showAddFittingBtn: boolean;
  @Input() isSystemSource: boolean;
  @Input() key: string;
  @Input() showRootPath: boolean;
  @Output() onCopyCategoryToSystem: EventEmitter<string> = new EventEmitter<string>();
  public categoryList$: Observable<TabDescription[]>;
  public fittingsList$: Observable<Item[]>;
  public systemInfo$: Observable<SystemInfo[]>;
  public state: SysqueElectricalState = new SysqueElectricalState();
  public system: string = '';
  public defaultCategory: string;
  public menuItems: any[];
  public categoryMenuItems: any[];
  public destinationMenuItems: any[] = [{ text: 'Paste' }];
  public isContextMenuVisible: boolean = this.system != '';
  public fittingsList: Item[];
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
    private sysqueStateService: SysQueStateService
  ) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.sysqueStateService.manageSrc$.pipe(takeUntil(this.closed$)).subscribe((state) => {
      this.state = state;
      this.updateData();
    });

    this.clearFittingsAndCategories();
    this.facade.updateLocalStorage(GlobalConstants.SrcCopiedItems, []);
    // Call initial updateData
    this.updateData();
  }

  private updateData(): void {
    this.system = this.state.selectedSystem;
    this.systemInfo$ = of(this.state.systemList);
    this.categoryList$ = of(this.state.categoryList);
    this.defaultCategory = this.state.selectedCategory;
    this.fittingsList = this.facade.getFittings(this.system, this.defaultCategory);
    this.fittingsList$ = of(this.fittingsList);
    this.menuItems = [
      { label: GlobalConstants.CreateSystem, disabled: false },
      { label: GlobalConstants.RenameSystem, disabled: this.system === '' },
      { label: GlobalConstants.RemoveSystem, disabled: this.system === '' },
    ];
    this.categoryMenuItems = [
      { label: GlobalConstants.CreateCategory, disabled: false },
      {
        label: GlobalConstants.RenameCategory,
        disabled: this.electricalCategoryNames.includes(this.state.selectedCategory.toLocaleLowerCase()),
      },
      {
        label: GlobalConstants.RenameCategory,
        disabled: this.electricalCategoryNames.includes(this.state.selectedCategory.toLocaleLowerCase()),
      },
      { label: GlobalConstants.RemoveCategory, disabled: this.defaultCategory === '' },
      { divider: true, disabled: true },
      { label: GlobalConstants.CopyCategoryToSystem, disabled: this.defaultCategory === '' },
    ];
    this.cd.detectChanges();
  }

  public ngOnInit(): void {
    window.addEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));
    this.state = this.facade.getManageModeSourceState();
    this.clearFittingsAndCategories();
    this.categoryList$ = of([]);
    this.systemInfo$ = of(this.state.systemList);
    this.fittingsList$ = undefined;
    this.categoryList$ = undefined;
    this.fittingsList = undefined;
    this.defaultCategory = undefined;
    this.system = undefined;
    this.state = undefined;
    this.selectedItems = [];
    this.facade.updateLocalStorage(GlobalConstants.SrcCopiedItems, []);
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
    this.selectedItems = this.facade.getLocalStorageUpdateForCopiedItems();
    if (!this.selectedItems.includes(e)) {
      this.selectedItems.push(e);
    }
    this.facade.updateLocalStorage(GlobalConstants.SrcCopiedItems, this.selectedItems);
  }

  public onRightClick(e: MouseEvent): void {
    e.preventDefault();
  }

  public onValueChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.sysqueStateService.updateSrcProperty('selectedSystem', e.value);
    // this.state.selectedSystem = e.value;
    this.system = e.value;
    this.sysqueStateService.setManageSrcState(this.state);
    // this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, this.state);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
    this.categoryList$ = of([]);
    this.clearFittingsAndCategories();
    this.categoryList$ = of([]);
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
  }

  public clearFittingsAndCategories(): void {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.facade.updateLocalStorage(GlobalConstants.CopiedItems, []);
    this.facade.updateLocalStorage(GlobalConstants.SrcCopiedItems, []);
    this.facade.updateLocalStorage(GlobalConstants.ReplaceItemsUpdate, []);
  }

  private initializeSystem(selectedSystem: any): void {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.sysqueStateService.updateSrcProperty('selectedSystem', selectedSystem);
    // this.state.selectedSystem = selectedSystem;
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
      // this.state.categoryList = categories;
    });
    this.updateState();
  }

  public setDefaultCategoryAndFittingList(): void {
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.sysqueStateService.updateSrcProperty('selectedCategory', this.defaultCategory);
        // this.state.selectedCategory = this.defaultCategory;
      }
    });
    this.fittingsList$ = of(this.facade.getFittings(this.state.selectedSystem, this.state.selectedCategory));
    const fittingList = [];
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item, this.defaultCategory);
        fittingList.push(item);
      });
      this.sysqueStateService.updateSrcProperty('fittingList', fittingList);
      this.fittingsList = fittingList;
    });
    this.updateState();
  }

  public onCategoryChanged(e: any): void {
    if (e.value === undefined || e.event === undefined) return;
    this.clearFittingsAndCategories();

    this.fittingsList$ = of([]);
    this.fittingsList = [];
    const result = this.facade.notifyGetFittingsListAction(this.state.selectedSystem, e.value);
    this.sysqueStateService.updateSrcProperty('fittingList', { ...result });
    // this.state.fittingList = { ...result };
    this.fittingsList = result;
    this.fittingsList$ = of(result);
    this.sysqueStateService.updateSrcProperty('selectedCategory', e.value);
    // this.state.selectedCategory = e.value;
    this.defaultCategory = e.value;
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
      this.state.selectedCategory.toLocaleLowerCase()
    );
    this.categoryMenuItems[1].disabled = this.electricalCategoryNames.includes(
      this.state.selectedCategory.toLocaleLowerCase()
    );
    this.updateState();
  }

  public handleContextMenuItem(item: string): void {
    const scope = this.isSystemSource
      ? GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE
      : GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE;
    this.facade.updateLocalStorage(GlobalConstants.SCOPE, scope);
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

  public handleCategoryContextMenuItem(item: string): void {
    const scope = this.isSystemSource
      ? GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE
      : GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE;
    this.facade.updateLocalStorage(GlobalConstants.SCOPE, scope);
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
      case GlobalConstants.CopyCategoryToSystem:
        this.onCopyCategoryToSystem.emit(this.defaultCategory);
        break;
    }
  }

  public storageEventListener(event: StorageEvent): void {
    if(!event) return;
    const systemActions = [
      GlobalConstants.SYSTEM_CREATION_SUCCESS,
      GlobalConstants.SYSTEM_DELETED_SUCCESS,
      GlobalConstants.SYSTEM_RENAMED_SUCCESS,
      GlobalConstants.SYSTEM_DUPLICATED_SUCCESS,
    ];

    const categoryActions = [GlobalConstants.CATEGORY_CREATION_SUCCESS, GlobalConstants.CATEGORY_RENAMED_SUCCESS];

    const panelStates = [GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE];

    if (panelStates.includes(event.key) && event.newValue !== event.oldValue) {
      this.state = event.newValue && JSON.parse(event.newValue);
      this.cd.detectChanges();
    }

    if (systemActions.includes(event.key)) {
      this.facade.updateSystemList();
      this.systemInfo$ = this.facade.selectSystems();
    }

    if (categoryActions.includes(event.key)) {
      this.storageEventListenerForCategories(event.key);
    }

    if (event && systemActions.includes(event.key) && event.key !== GlobalConstants.SYSTEM_CREATION_SUCCESS) {
      this.categoryList$ = of([]);
      this.fittingsList$ = of([]);
      this.fittingsList = [];
    }

    if (event.key === GlobalConstants.CanExecutePasteLogic && event.newValue === 'true'){
      this.onCategoryChanged({ value: this.state.selectedCategory, event: 'event from storage event listener' });
    }
  }

  public storageEventListenerForCategories(key: string): void {
    let categoryList: TabDescription[];
    const currentCategory = this.state.selectedCategory;
    this.categoryList$.subscribe((categories) => {
      categoryList = categories;
    });
    this.retrieveCategories(this.state.selectedSystem);
    if (key === GlobalConstants.CATEGORY_CREATION_SUCCESS) {
      this.state.selectedCategory = currentCategory;
    }
    if (key === GlobalConstants.CATEGORY_RENAMED_SUCCESS) {
      for (let i = 0; i < categoryList.length; i++) {
        if (categoryList[i].tabName !== this.state.categoryList[i].tabName) {
          this.state.selectedCategory = this.state.categoryList[i].tabName;
          break;
        }
      }
    }
    this.onCategoryChanged({ value: this.state.selectedCategory, event: 'event from storage event listener' });
    this.onCategoryChanged({ value: this.state.selectedCategory, event: 'event from storage event listener' });
    this.cd.detectChanges();
  }

  public updateState(): void {
    this.sysqueStateService.setManageSrcState(this.state);
  }
}
