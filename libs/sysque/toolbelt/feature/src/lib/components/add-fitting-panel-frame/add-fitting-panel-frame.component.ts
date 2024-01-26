import { AfterViewInit, ChangeDetectorRef, Component, HostListener, Inject, Input, OnInit } from '@angular/core';
import { CheckBoxConfig } from '../../../../../../shared/ui/src/lib/models/check-box-config';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, of } from 'rxjs';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { SystemState } from '../../models/system-state';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { TooltipItem } from '../../../../../data-access/src/lib/domain/tooltip-item';
import { ISystemPanelFrameFacade, SYSTEM_PANEL_FRAME_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ADD_FITTING_PANEL_FRAME_FACADE_TOKEN, IAddFittingPanelFrameFacade } from '@hcworkspace/sysque/toolbelt/data-access';

@Component({
  selector: 'sysque-add-fitting-panel-frame',
  templateUrl: './add-fitting-panel-frame.component.html',
  styleUrls: ['./add-fitting-panel-frame.component.scss'],
})
export class AddFittingPanelFrameComponent  implements OnInit,  AfterViewInit {
  isPanelSystem = true;
  // tests = ['test1', 'test2', 'test3', 'test4', 'test5', 'test6', 'test7', 'test8'];
  system: string = '';
  menuItems: any[] = [
    { label: 'Create System', disabled: false },
    { label: 'Rename System', disabled: this.system === '' },
    { label: 'Remove System', disabled: this.system === '' },
  ];
  isContextMenuVisible: boolean = this.system != '';
  systemState: SystemState = new SystemState();
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() fittingsList$: Observable<Item[]>;
  @Input() showAddFittingBtn: boolean;
  @Input() showRootPath: boolean;
  
  tooltipItems: TooltipItem[] = [];
  defaultCategory: string;
  //fittingsList: Item[];
  addFittingState = new SysqueElectricalState(); 
  systemInfo$: Observable<import("c:/sysque/web/mepworkspace/libs/sysque/toolbelt/data-access/src/lib/domain/system-info").SystemInfo[]>;

  // //as sample data
  // checkBoxConfigs: CheckBoxConfig[] = [
  //   CheckBoxConfig.create('11', true),
  //   CheckBoxConfig.create('22', false),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('1', false),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('11', true),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('10', true),
  //   CheckBoxConfig.create('7', true),
  //   CheckBoxConfig.create('1', false),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('11', true),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('10', true),
  //   CheckBoxConfig.create('7', true),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('10', true),
  //   CheckBoxConfig.create('7', true),
  //   CheckBoxConfig.create('1', false),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('11', true),
  //   CheckBoxConfig.create('12', false),
  //   CheckBoxConfig.create('10', true),
  //   CheckBoxConfig.create('7', true),
  // ];

  constructor(
            @Inject(ADD_FITTING_PANEL_FRAME_FACADE_TOKEN) private facade: IAddFittingPanelFrameFacade, private cdr: ChangeDetectorRef) {
  }
  ngAfterViewInit(): void {
    // this.addFittingState = this.facade.getAddFittingState();
    // console.log('add state', this.addFittingState);
    // this.systemInfo$ = of(this.addFittingState.systemList);
    // this.fittingsList$ = of(this.addFittingState.fittingList)
    // this.categoryList$ = of(this.addFittingState.categoryList)
    
    this.addFittingState = this.facade.getDockedState();
    console.log('add state', this.addFittingState);
    this.systemInfo$ = of(this.addFittingState.systemList);
    this.fittingsList$ = of(this.addFittingState.fittingList)
    this.categoryList$ = of(this.addFittingState.categoryList)
  //   this.addFittingState.fittingList = [];
  //   this.fittingsList$.subscribe((data) => {
  //     data.forEach((item) => {
  //       item.tooltipItems = this.getTooltipItemInfo(item);
  //       this.addFittingState.fittingList.push(item);
  //     });
  // });
}
  ngOnInit(): void {

    window.addEventListener('storage', this.storageEventListener.bind(this));
  }
    // this.system = '';
    // this.isPanelSystem = true;
    // this.fittingsList$.subscribe((data) => {
    //   data.forEach((item) => {
    //     item.tooltipItems = this.getTooltipItemInfo(item);
    //     this.fittingsList.push(item);
    //   });
    // });
    // this.addFittingState = this.facade.getAddFittingState();
    // this.fittingsList$ = of(this.addFittingState.fittingList)
    // this.categoryList$ = of(this.addFittingState.categoryList)

    // this.addFittingState = this.facade.getAddFittingState();
    // console.log('add state', this.addFittingState);
    // this.systemInfo$ = of(this.addFittingState.systemList);
    // this.fittingsList$ = of(this.addFittingState.fittingList)
    // this.categoryList$ = of(this.addFittingState.categoryList)
   // this.addFittingState = this.facade.getAddFittingState();


    // this.systemInfo$ = of(this.addFittingState.systemList);
    // this.fittingsList$ = of(this.addFittingState.fittingList)
    // this.categoryList$ = of(this.addFittingState.categoryList)
  //}
 
  onValueChanged(e: any) {
    if(e.value === undefined) return;
      this.addFittingState.selectedSystem = e.value;
      this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);
    this.menuItems[1].disabled = this.system === '';
    this.menuItems[2].disabled = this.system === '';
    this.categoryList$ =this.facade.notifyGetCategoryListAction(e.value as string)
    this.categoryList$.subscribe(categories => {
      this.addFittingState.categoryList = categories;
    });
    this.setDefaultCategoryAndFittingList();
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);

  }

  setDefaultCategoryAndFittingList(){
    this.categoryList$.subscribe(categories => {
      if (categories && categories.length > 0) {
        this.defaultCategory = categories[0].tabName;
        this.addFittingState.selectedCategory =  this.defaultCategory
      }
    });
  }

  getTooltipItemInfo(fittingItem: Item): TooltipItem[] {
    this.tooltipItems = [
      { header: 'FittingType', value: fittingItem.fittingType , valueAsArray:[]},
      { header: 'Angle', value: fittingItem.angle , valueAsArray:[]},
      { header: 'Connectors', value: fittingItem.connectors , valueAsArray:[]},
      { header: 'Position', value: fittingItem.displayPosition, valueAsArray:[] },
      { header: 'Manufacturer', value: fittingItem.manufacturer , valueAsArray:[]},
      { header: 'Sizes', value: fittingItem.sizeRange, valueAsArray:[] },
      { header: 'Shape', value: fittingItem.shape , valueAsArray:[]},
      { header: 'Length', value: fittingItem.lengthTooltip , valueAsArray:[]},
      { header: 'Service Type', value: fittingItem.serviceType, valueAsArray:[]},
      { header: 'Service Color', value: fittingItem.serviceColor , valueAsArray:[]},
      { header: 'Lead Length', value: fittingItem.leadLength , valueAsArray:[]},
      { header: 'Bend Radius', value: fittingItem.bendRadius , valueAsArray:[]}
    ];
    
    return this.tooltipItems = this.tooltipItems.filter(x => x.value !== '' && x.value !== null && x.value !== undefined);
  }

  onCategoryChanged(e: any) {
    if(e.value === undefined) return;
    this.fittingsList$ = of([]);
    // this.fittingsList = [];
    
    this.fittingsList$ = of(this.facade.notifyGetFittingsListAction(this.addFittingState.selectedSystem, e.value))
    // this.systemState.selectedCategory = e.value;
    // this.facade.updateLocalStorage(GlobalConstants.SYSTEM_STATE, this.systemState);
    this.addFittingState.selectedCategory = e.value;
    this.addFittingState.fittingList = [];
    this.facade.updateLocalStorage(GlobalConstants.ADD_FITTING_SYSTEM_STATE, this.addFittingState);

    this.fittingsList$.subscribe((data) => {
      data.forEach((item) => {
        item.tooltipItems = this.getTooltipItemInfo(item);
        this.addFittingState.fittingList.push(item);
      });
  });

  }

  handleContextMenuItem(item: string) {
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

  private storageEventListener(event: StorageEvent) {
   console.log('storage event', event);
   
  }
 
}
