import { ChangeDetectorRef, Component, OnInit, ViewChild ,Output,EventEmitter} from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { DotNetRequestMessageService, ReceiveMessageHandler } from '@mep/web-browser-bridge';
import {
  InitializeHangerSpecifications,
  InitializeRootPath,
  InitializeSystemInfo,
  InitializeToolbeltAccordionGroups,
  ShowSysquePopupAction,
  setAddFittingModeAction,
  showAddFittingResultPanelAction,
} from '../+state/toolbelt.actions';
import {
  selectAddFittingMode,
  selectRootPath,
  selectShowAddFittingResultPanel,
  selectSysquePopup,
  selectSystemInfo,
  selectToolBeltItems,
} from '../+state/tool-belt.selector';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { SystemDef } from '../../../../../toolbelt/data-access/src/lib/domain/system-def';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';


@Component({
  selector: 'hcworkspace-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent implements OnInit {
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
  updatedRootPath: string = "";
  msgobject: any;
  dummyVisible: boolean=false;
  msgPopupTitle: string="";
  msgPopupContent: string="";
  constructor(
    private store: Store<ToolBeltState>,
    private cdr: ChangeDetectorRef,
    private readonly receiveMessageService: ReceiveMessageHandler
  ) {
  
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
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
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

  public handleStorageEvent(event: StorageEvent): void {
    console.log('event', event);
debugger;
    if (event.key === 'msgPopUp') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      console.log('msgPopUp');
      console.log(response);
      this.msgobject = response;
      this.dummyVisible = true;
      this.msgPopupTitle = this.msgobject['title'];
      this.msgPopupContent=this.msgobject['content'];
     // this.msgPopupTitle  = this.localStorageService.getStorage('msgPopUp');

      
    }

    
}

}
