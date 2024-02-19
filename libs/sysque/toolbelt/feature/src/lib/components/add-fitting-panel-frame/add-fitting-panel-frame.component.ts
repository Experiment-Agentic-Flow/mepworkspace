import { AfterViewInit, ChangeDetectorRef, Component, HostListener, Inject, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, of } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SystemState } from '../../models/system-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ADD_FITTING_PANEL_FRAME_FACADE_TOKEN, IAddFittingPanelFrameFacade } from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-panel-frame-facade-interface';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { DxContextMenuComponent } from 'devextreme-angular/ui/context-menu';

@Component({
  selector: 'sysque-add-fitting-panel-frame',
  templateUrl: './add-fitting-panel-frame.component.html',
  styleUrls: ['./add-fitting-panel-frame.component.scss'],
})
export class AddFittingPanelFrameComponent  implements OnInit,  AfterViewInit {
  isPanelSystem = true;
  system: string = '';
  menuItems: any[];
  isContextMenuVisible: boolean = this.system != '';
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  @Input() showRootPath: boolean;

  tooltipItems: TooltipItem[] = [];
  defaultCategory: string;
  addFittingState = new SysqueElectricalState();
  systemInfo$: Observable<SystemInfo[]>;
  fittingsList: Item[]=[];

  constructor(
            @Inject(ADD_FITTING_PANEL_FRAME_FACADE_TOKEN) private facade: IAddFittingPanelFrameFacade, private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit(): void {
   this.addFittingState = this.facade.getAddFittingState();
    this.system = this.addFittingState.selectedSystem;
    this.defaultCategory = this.addFittingState.selectedCategory;
    this.menuItems = [
      { label: 'Create System', disabled: false },
      { label: 'Rename System', disabled: this.system === '' },
      { label: 'Remove System', disabled: this.system === '' },
    ];
    this.systemInfo$ = of(this.addFittingState.systemList);
    this.fittingsList$ = of(this.addFittingState.fittingList)
    this.categoryList$ = of(this.addFittingState.categoryList)
    this.fittingsList = this.addFittingState.fittingList;
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
   // this.system = this.addFittingState.selectedSystem;
    this.menuItems = [
      { label: 'Create System', disabled: false },
      { label: 'Rename System', disabled: this.system === '' },
      { label: 'Remove System', disabled: this.system === '' },
    ];
    // this.systemInfo$ = of(this.addFittingState.systemList);
    // this.fittingsList$ = of(this.addFittingState.fittingList)
    // this.categoryList$ = of(this.addFittingState.categoryList)
    // this.fittingsList = this.addFittingState.fittingList;
  }
 
  onValueChanged(e: any) {
    
    // if(e.value === undefined) return;
    //   this.addFittingState.selectedSystem = e.value;
    //   this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);
    // this.menuItems[1].disabled = this.system === '';
    // this.menuItems[2].disabled = this.system === '';
    // this.categoryList$ =this.facade.notifyGetCategoryListAction(e.value as string);

    // this.categoryList$.subscribe(categories => {
    //   this.addFittingState.categoryList = categories;
    // });
    // this.setDefaultCategoryAndFittingList();
//debugger;
    if (e.value === undefined || e.event === undefined) return;

    this.addFittingState.selectedSystem = e.value;
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';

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

  setDefaultCategoryAndFittingList(){
    this.categoryList$.subscribe(categories => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.addFittingState.selectedCategory =  this.defaultCategory;
      }

    });
    this.fittingsList$ = of(this.facade.notifyGetFittingsListAction(this.addFittingState.selectedSystem, this.defaultCategory))
    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.facade.getTooltipItemInfo(item);
        this.addFittingState.fittingList.push(item);
      });
      this.fittingsList = this.addFittingState.fittingList;
    });
    this.updateState();
    this.cdr.detectChanges();
  }

  updateState() {
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState)
 }

  onCategoryChanged(e: any) {
    if(e.value === undefined || e.event === undefined) return;
    this.fittingsList$ = of([]);
    this.fittingsList = [];
    const result = this.facade.notifyGetFittingsListAction(this.addFittingState.selectedSystem, e.value);
    this.addFittingState.fittingList = result;
    this.fittingsList = result;
    this.fittingsList$ = of(result);
    this.addFittingState.selectedCategory = e.value;
    this.updateState();
  }

  handleContextMenuItem(item: string) {
    this.facade.updateLocalStorage('scope', GlobalConstants.ADD_FITTING_SYSTEM_STATE);
    let sysquePopupConfig = new SysquePopupConfig();
    switch (item) {
      case 'Create System':
        createDialog(sysquePopupConfig, GlobalConstants.CREATE_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(GlobalConstants.CREATE_SYSTEM_NAME_DIALOG, sysquePopupConfig.width, sysquePopupConfig.height);
        break;

      case 'Rename System':
        createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
       this.facade.sendPopupRoutingAction(GlobalConstants.RENAME_SYSTEM_NAME_DIALOG, sysquePopupConfig.width, sysquePopupConfig.height);
        break;

      case 'Remove System':
        createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
        this.facade.sendPopupRoutingAction(GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG, sysquePopupConfig.width, sysquePopupConfig.height);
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
  }

  manageModeClicked(){
    this.facade.saveChanges(GlobalConstants.Fitting2Manage);
  }

  doneClicked(){
    this.facade.saveChanges(GlobalConstants.Fitting2Docked);
    this.facade.resetManageState();
    this.facade.resetFittingModeState();
    this.cdr.detectChanges();
  }

  storageEventListener(event: StorageEvent) {
    const systemActions = [GlobalConstants.SYSTEM_CREATION_SUCCESS, GlobalConstants.SYSTEM_DELETED_SUCCESS, GlobalConstants.SYSTEM_RENAMED_SUCCESS];

    if(event.key === GlobalConstants.ADD_FITTING_SYSTEM_STATE){
      const data = JSON.parse(event.newValue);
      this.addFittingState = data;
      this.fittingsList$ = of(this.addFittingState.fittingList);
      this.cdr.detectChanges();
    }

    if (event &&  systemActions.includes(event.key)) {
      this.facade.updateSystemList();
      this.systemInfo$ = this.facade.selectSystems();
    }

    if (event && systemActions.includes(event.key) && event.key !== GlobalConstants.SYSTEM_CREATION_SUCCESS) {
      this.categoryList$ = of([]); 
      this.fittingsList$ = of([]);
      this.fittingsList = []; 
    }
  }
}
