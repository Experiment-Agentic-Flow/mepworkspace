import { Component, HostListener, Inject, Input, OnInit } from '@angular/core';
import { CheckBoxConfig } from '../../../../../../shared/ui/src/lib/models/check-box-config';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, of } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SystemState } from '../../models/system-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import {
  ISystemPanelFrameFacade,
  SYSTEM_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

@Component({
  selector: 'sysque-system-panel-frame',
  templateUrl: './system-panel-frame.component.html',
  styleUrls: ['./system-panel-frame.component.scss'],
})
export class SystemPanelFrameComponent implements OnInit {
  isPanelSystem = true;
  tests = ['test1', 'test2', 'test3', 'test4', 'test5', 'test6', 'test7', 'test8'];
  system: string = '';
  menuItems: any[] = [
    { label: 'Create System', disabled: false },
    { label: 'Rename System', disabled: this.system === '' },
    { label: 'Remove System', disabled: this.system === '' },
  ];
  isContextMenuVisible: boolean = this.system != '';
  //systemState: SystemState = new SystemState();
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  fittingsList: Item[];
  @Input() manageMode: boolean;
  @Input() showRootPath: boolean;
  tooltipItems: TooltipItem[] = [];
  defaultCategory: string;
  dockedState = new SysqueElectricalState();
  //as sample data
  checkBoxConfigs: CheckBoxConfig[] = [
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('22', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
  ];

  systemInfo$: Observable<SystemInfo[]>;

  stateSystemInfo$: Observable<SystemInfo[]>;
  stateCategoryList$: Observable<TabDescription[]>;
  stateFittingsList$: Observable<Item[]>;

  constructor(
    @Inject(SYSTEM_PANEL_FRAME_FACADE_TOKEN) private facade: ISystemPanelFrameFacade
  ) {}

  
  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.system = '';
    this.isPanelSystem = true;
    this.fittingsList$ = this.facade.selectFitting();
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.getTooltipItemInfo(item);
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

    this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
  }

 
  onValueChanged(e: any) {
    if (e.value === undefined) {
      return;
    }
    this.clearFittingsAndCategories();
    this.isPanelSystem = !this.isPanelSystem;

    if (e.value) {
      this.initializeSystem(e.value);
    }

    this.updateMenuItems();
    this.retrieveCategories(e.value as string);
    this.setDefaultCategoryAndFittingList();
  }

  private clearFittingsAndCategories() {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.categoryList$ = of([]);
  }

  private initializeSystem(selectedSystem: any) {
    this.showAddFittingBtn = true;
    this.system = selectedSystem;
    this.dockedState.selectedSystem = selectedSystem;

    // this.systemState.selectedSystem = selectedSystem;
    // this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, this.systemState);
  }

  private updateMenuItems() {
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
  }

  private retrieveCategories(selectedSystem: string) {
    this.facade.notifyGetCategoryListAction(selectedSystem);
    this.categoryList$ = this.facade.selectCategories();
    this.stateCategoryList$ = this.facade.selectCategories();

    this.categoryList$.subscribe((categories) => {
      console.log('categories', categories);
      this.dockedState.categoryList = categories;
    });
  }

  setDefaultCategoryAndFittingList() {
    this.categoryList$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
      }
    });
    if (this.defaultCategory !== undefined) {
      this.facade.notifyGetFittingsListAction(this.system, this.defaultCategory);
      // this.systemState.selectedCategory = this.defaultCategory;
      // this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, this.systemState);
    }
    this.dockedState.selectedCategory = this.defaultCategory;
    this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
  }

  getTooltipItemInfo(fittingItem: Item): TooltipItem[] {
    this.tooltipItems = [
      { header: 'FittingType', value: fittingItem.fittingType, valueAsArray: [] },
      { header: 'Angle', value: fittingItem.angle, valueAsArray: [] },
      { header: 'Connectors', value: fittingItem.connectors, valueAsArray: [] },
      { header: 'Position', value: fittingItem.displayPosition, valueAsArray: [] },
      { header: 'Manufacturer', value: fittingItem.manufacturer, valueAsArray: [] },
      { header: 'Sizes', value: fittingItem.sizeRange, valueAsArray: [] },
      { header: 'Shape', value: fittingItem.shape, valueAsArray: [] },
      { header: 'Length', value: fittingItem.lengthTooltip, valueAsArray: [] },
      { header: 'Service Type', value: fittingItem.serviceType, valueAsArray: [] },
      { header: 'Service Color', value: fittingItem.serviceColor, valueAsArray: [] },
      { header: 'Lead Length', value: fittingItem.leadLength, valueAsArray: [] },
      { header: 'Bend Radius', value: fittingItem.bendRadius, valueAsArray: [] },
    ];

    return (this.tooltipItems = this.tooltipItems.filter(
      (x) => x.value !== '' && x.value !== null && x.value !== undefined
    ));
  }

  onCategoryChanged(e: any) {
    if (e.value === undefined) {
      return;
    }
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.facade.notifyGetFittingsListAction(this.system, e.value);
    this.dockedState.selectedCategory = e.value;
    this.dockedState.fittingList = this.fittingsList;
    // this.systemState.selectedCategory = e.value;
    // this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, this.systemState);
    this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
  }

  handleContextMenuItem(item: string) {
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
  beforeunloadHandler(event) {
    console.log('By refreshing this page you may lost all data.');
    this.showAddFittingBtn = false;
    this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, new SystemState());
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, new SysqueElectricalState());
    this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, new SysqueElectricalState());
    this.facade.updateLocalStorage(GlobalConstants.MANAGE_MODE_SYSTEM_STATE, new SysqueElectricalState());
  }

  addFittingClickedNotification() {
    this.facade.updateLocalStorage(GlobalConstants.DOCKED_SYSTEM_STATE, this.dockedState);
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.dockedState);
  }


  storageEventListener(event: StorageEvent) {
    if (event && event.key === GlobalConstants.DOCKED_SYSTEM_STATE) {
      this.dockedState = event.newValue && JSON.parse(event.newValue);
      this.setDockedStateSystemsAsObservable;
      this.setDockedStateCategoriesAsObservable;
    }
  }

  setDockedStateSystemsAsObservable() {
    this.stateSystemInfo$ = of(this.dockedState.systemList);
  }

  setDockedStateCategoriesAsObservable() {
    this.stateCategoryList$ = of(this.dockedState.categoryList);
  }

  setDockedStateFittingAsObservable() {
    this.stateFittingsList$ = of(this.dockedState.fittingList);
  }
}
