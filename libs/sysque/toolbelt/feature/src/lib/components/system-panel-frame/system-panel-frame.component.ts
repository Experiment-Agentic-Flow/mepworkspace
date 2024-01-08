import { Component, HostListener, Input, OnInit } from '@angular/core';
import { CheckBoxConfig } from '../../../../../../shared/ui/src/lib/models/check-box-config';
import { getCategoryListAction, getFittingsListAction, sendPopupRoutingAction } from '../../+state/toolbelt.actions';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { Store } from '@ngrx/store';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, of } from 'rxjs';
import { selectCategories, selectFittings } from '../../+state/tool-belt.selector';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SystemState } from '../../models/system-state';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';

@Component({
  selector: 'hcworkspace-system-panel-frame',
  templateUrl: './system-panel-frame.component.html',
  styleUrls: ['./system-panel-frame.component.scss'],
})
export class SystemPanelFrameComponent  implements OnInit {
  isPanelSystem = true;
  tests = ['test1', 'test2', 'test3', 'test4', 'test5', 'test6', 'test7', 'test8'];
  system: string = '';
  menuItems: any[] = [
    { label: 'Create System', disabled: false },
    { label: 'Rename System', disabled: this.system === '' },
    { label: 'Remove System', disabled: this.system === '' },
  ];
  isContextMenuVisible: boolean = this.system != '';
  systemState: SystemState = new SystemState();
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  fittingsList: Item[];
  @Input() manageMode: boolean;
  @Input() showRootPath: boolean;
  tooltipItems: TooltipItem[] = [];
  defaultCategory: string;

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

  constructor(private store: Store<ToolBeltState>, private localStorageService: LocalStorageService) {
  }
  ngOnInit(): void {
    this.fittingsList$ = this.store.select(selectFittings);
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.getTooltipItemInfo(item);
        this.fittingsList.push(item);
      });
    });
  }
 
  onValueChanged(e: any) {
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    this.categoryList$ = of([]);
    
    this.isPanelSystem = !this.isPanelSystem;
    if (e.value) {
      this.showAddFittingBtn = true;
      this.system = e.value;
      this.systemState.selectedSystem = e.value;
      this.localStorageService.updateStorage(GlobalConstants.SYSTEM_STATE, this.systemState);
    }

    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';

    this.store.dispatch(getCategoryListAction({ systemName: e.value }));
    this.categoryList$ = this.store.select(selectCategories);

    this.setDefaultCategoryAndFittingList();
  }

  setDefaultCategoryAndFittingList(){
    this.categoryList$.subscribe(categories => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
      }
    });
    if(this.defaultCategory !== undefined) {
      this.store.dispatch(getFittingsListAction({ systemName: this.system, category: this.defaultCategory }));
      this.fittingsList$ = this.store.select(selectFittings);
      this.fittingsList$.subscribe((data) => {
        data.forEach((item) => {
          item.tooltipItems = this.getTooltipItemInfo(item);
          this.fittingsList.push(item);
        });
      });
    }
  }

  getTooltipItemInfo(fittingItem: Item): TooltipItem[] {
    this.tooltipItems = [
      { header: 'FittingType', value: fittingItem.fittingType },
      { header: 'Angle', value: fittingItem.angle },
      { header: 'Connectors', value: fittingItem.connectors },
      { header: 'Position', value: fittingItem.displayPosition },
      { header: 'Manufacturer', value: fittingItem.manufacturer },
      { header: 'Sizes', value: fittingItem.sizeRange },
      { header: 'Shape', value: fittingItem.shape },
      { header: 'Length', value: fittingItem.lengthTooltip },
      { header: 'Service Type', value: fittingItem.serviceType},
      { header: 'Service Color', value: fittingItem.serviceColor },
      { header: 'Lead Length', value: fittingItem.leadLength },
      { header: 'Bend Radius', value: fittingItem.bendRadius }
    ];

    return this.tooltipItems = this.tooltipItems.filter(x => x.value !== '' && x.value !== null && x.value !== undefined);
  }

  onCategoryChanged(e: any) {
    this.store.dispatch(getFittingsListAction({ systemName: this.system, category: e.value }));
    this.systemState.selectedCategory = e.value;
    this.localStorageService.updateStorage(GlobalConstants.SYSTEM_STATE, this.systemState);
  }

  handleContextMenuItem(item: string) {
    let sysquePopupConfig = new SysquePopupConfig();
    switch (item) {
      case 'Create System':
        createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
        this.store.dispatch(sendPopupRoutingAction({ route: GlobalConstants.CREATE_SYSTEM_NAME_DIALOG, width: sysquePopupConfig.width, height: sysquePopupConfig.height }));
        break;

      case 'Rename System':
        createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
        this.store.dispatch(sendPopupRoutingAction({ route: GlobalConstants.RENAME_SYSTEM_NAME_DIALOG, width: sysquePopupConfig.width, height: sysquePopupConfig.height }));
        break;

      case 'Remove System':
        createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
        this.store.dispatch(sendPopupRoutingAction({ route: GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG, width: sysquePopupConfig.width, height: sysquePopupConfig.height }));
        break;

      default:
        break;
    }
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeunloadHandler(event) {
    console.log('By refreshing this page you may lost all data.');
    this.showAddFittingBtn = false;
    this.localStorageService.updateStorage(GlobalConstants.SYSTEM_STATE, new SystemState());
  }
}
