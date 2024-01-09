import { ChangeDetectorRef, Component, OnInit, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import {  ReceiveMessageHandler } from '@mep/web-browser-bridge';
import {
  InitializeHangerSpecifications,
  InitializeRootPath,
  InitializeSystemInfo,
  InitializeToolbeltAccordionGroups,
  ShowSysquePopupAction,
  setAddFittingModeAction,

} from '../+state/toolbelt.actions';
import {
  selectAddFittingMode,
  selectRootPath,
 
  selectSysquePopup,
  selectSystemInfo,
  selectToolBeltItems,
} from '../+state/tool-belt.selector';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { SystemDef } from '../../../../../toolbelt/data-access/src/lib/domain/system-def';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { showAddFittingResultPanelAction } from '../+state/curate-search/curate-search-actions';
import { selectShowAddFittingResultPanel } from '../+state/curate-search/curate-search-selector';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { ConvertOptionReturnCodes } from '../models/placecoupling-return-codes';



@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit, OnDestroy {
  @ViewChild(SysquePopupAdDirective, { static: true }) adPopupDirective!: SysquePopupAdDirective;
  toolBeltItems$: Observable<ToolGroup[]>;
  addFittingMode$: Observable<boolean>;
  showAddFittingResultPanel$: Observable<boolean>;
  systemInfo$: Observable<SystemInfo[]>;
  systemInfo: SystemInfo[] = [];
  sysDef$: Observable<SystemDef[]>;
  rootPath$: Observable<string>;
  sysDef: SystemDef[] = [];
  sysDefSub: Subscription = new Subscription();
  config: SysquePopupConfig = null;
  key = 'name';
  disabled = false;
  showClearButton = false;
  systemPlaceHolder = 'System';
  updatedRootPath: string = '';
  msgPopupVisible: boolean = false;
  msgPopupTitle: string = '';
  msgPopupContent: string = '';
  newValue: string = '';
  componentAlertTitle: string;
  msgcontent: string;
  constructor(
    private store: Store<ToolBeltState>,
    private cdr: ChangeDetectorRef,
    public localStorageService: LocalStorageService,
    private readonly receiveMessageService: ReceiveMessageHandler
  ) {}
  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnInit(): void {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
    this.store.dispatch(InitializeSystemInfo());
    this.store.dispatch(InitializeHangerSpecifications());
    this.store.dispatch(InitializeRootPath());
    this.toolBeltItems$ = this.store.select(selectToolBeltItems);
    this.systemInfo$ = this.store.select(selectSystemInfo);
    this.addFittingMode$ = this.store.select(selectAddFittingMode);
    this.showAddFittingResultPanel$ = this.store.select(selectShowAddFittingResultPanel);
    this.store.select(selectSysquePopup).subscribe((comp) => this.resolvePopupVisibility(comp));
    this.cdr.detectChanges();
    this.localStorageService.updateStorage('msgTitle', '');
    this.localStorageService.updateStorage('msgContent', '');
    this.msgPopupContent = '';
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
console.log('ConvertSystemResponse');
    this.localStorageService.localStorageUpdate$.subscribe((key) => {
      debugger;
      if (key === 'ConvertSystemResponse' ) {
       this.newValue = this.localStorageService.getStorage('ConvertSystemResponse');
      }
       if(key ===  'PlaceCouplingResponse')
       {
        this.newValue = this.localStorageService.getStorage('PlaceCouplingResponse');
       }
        this.showAlertForConvertSystem(this.newValue);
      });
    
  }
  

  resolvePopupVisibility(config: SysquePopupConfig) {
    if (config) {
      this.config = config;

      const container = this.adPopupDirective.viewContainerRef;
      container.clear();
      const compRef = container.createComponent(config.component);
      if (compRef) {
        compRef.instance['data'] = config.data;
        compRef.instance['dragEnabled'] = config.dragEnabled;
        compRef.instance['height'] = config.height;
        compRef.instance['width'] = config.width;
        compRef.instance['hideOnOutsideClick'] = config.hideOnOutsideClick;
        compRef.instance['showCloseButton'] = config.showCloseButton;
        compRef.instance['componentTitle'] = config.componentTitle;
        compRef.instance['visible'] = config.visible;
        compRef.instance['close'].subscribe(() => {
          this.store.dispatch(ShowSysquePopupAction({ sysquePopupConfig: null }));
        });
      }
    }
  }

  onDoneClick() {
    this.store.dispatch(setAddFittingModeAction({ mode: false }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: false }));
  }

  public handleStorageEvent(): void {
    this.msgPopupVisible = false;
    this.msgPopupTitle = this.localStorageService.getStorage('ConvertSystemResponse');
    this.msgPopupContent = this.localStorageService.getStorage('ConvertSystemResponse');

    if (this.msgPopupTitle && this.msgPopupContent) {
      this.msgPopupVisible = true;
    }
  }

  showAlertForConvertSystem(nVal: string) {
    debugger;
    console.log('nVal', nVal);
    //const response: keyof typeof ConvertOptionReturnCodes = JSON.parse(nVal);
    switch (nVal) {
      case ConvertOptionReturnCodes.Success.toString():
        this.componentAlertTitle = '';
        this.msgcontent = '';
        break;
      case ConvertOptionReturnCodes.NoFittingSupport.toString():
        this.msgcontent = 'Some Fittings do not support Convert System functionality.';
        break;
      case ConvertOptionReturnCodes.NoSelection.toString():
        this.msgcontent = 'Please Select at least one FabConduit.';
        break;
      case ConvertOptionReturnCodes.ConduitTypeRequired.toString():
        this.componentAlertTitle = 'FabConduit Type Required.';
        this.msgcontent = 'This Fab Conduit Type is not Available.';
        break;
      case ConvertOptionReturnCodes.NoSelectionCt.toString():
        this.msgcontent = 'Please select at least one CableTray.';
        break;
      case ConvertOptionReturnCodes.IsWireMeshAndClearance.toString():
        this.msgcontent = 'Selected structure does not support.';
        break;
      case ConvertOptionReturnCodes.CableTrayTypeRequired.toString():
        this.componentAlertTitle = 'CableTray Type Required.';
        this.msgcontent = 'This CableTray Type is not Available.';
        break;
      case ConvertOptionReturnCodes.CableTraySizeMismatch.toString():
        this.componentAlertTitle = 'Convert System';
        this.msgcontent = 'CableTray Size not found for the Selected System.';
        break;
      default:
        break;
    }
  }
}
