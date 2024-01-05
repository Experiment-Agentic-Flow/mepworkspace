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
    this.msgPopupTitle = this.localStorageService.getStorage('msgTitle');
    this.msgPopupContent = this.localStorageService.getStorage('msgContent');

    if (this.msgPopupTitle && this.msgPopupContent) {
      this.msgPopupVisible = true;
    }
  }
}
