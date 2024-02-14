import {  Component, OnInit, ViewChild,OnDestroy, Inject, HostListener } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SystemDef } from '../../../../../toolbelt/data-access/src/lib/domain/system-def';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { APP_SHELL_FACADE_TOKEN, IAppShellFacade } from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { GlobalConstants } from '../constants/global-constants';



@Component({
  selector: 'sysque-app-shell',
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
  selectSysquePopup$: any;
  transformScale ='scale(1)';
  targetWidth: number = window.innerWidth;
  targetHeight: number = window.innerHeight;
  minWidth: number = 610; 
  minHeight: number = 820;

  constructor(
    @Inject(APP_SHELL_FACADE_TOKEN) public facade: IAppShellFacade,
  ) {}

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    this.facade.initializeData();
    this.toolBeltItems$ = this.facade.selectToolBeltItems();
    this.systemInfo$ = this.facade.selectSystemInfo();
    this.addFittingMode$ = this.facade.selectAddFittingMode();
    this.showAddFittingResultPanel$ = this.facade.selectShowAddFittingResultPanel();
    this.selectSysquePopup$ = this.facade.selectSysquePopup();

    this.selectSysquePopup$.subscribe((comp) => this.resolvePopupVisibility(comp));
    this.facade.updateStorage(GlobalConstants.MSG_TITLE, '');
    this.facade.updateStorage(GlobalConstants.MSG_CONTENT, '');
    this.msgPopupContent = '';
  }
  
  @HostListener('window:resize', ['$event'])
  onResize(event) {
    // const scale = event.target.innerWidth / 1920;
    // this.targetWidth = Math.max(this.minWidth, event.target.innerWidth) - 220;
    // this.targetHeight = Math.max(this.minHeight, event.target.innerHeight)- 220;
    console.log('Window real resized to :' , this.targetWidth, this.targetHeight);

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
          this.facade.dispatchShowSysquePopupAction({ sysquePopupConfig: null });
        });
      }
    }
  }

  onDoneClick() {
    this.facade.onDoneAction();
  }

  public handleStorageEvent(event: StorageEvent): void {
    this.msgPopupVisible = false;
    if (event.key === GlobalConstants.MSG_TITLE || event.key === GlobalConstants.MSG_CONTENT) {
      if (JSON.parse(event.newValue) === '') {
        return;
      } else {
       
    this.msgPopupTitle = this.facade.getStorage(GlobalConstants.MSG_TITLE);
    this.msgPopupContent = this.facade.getStorage(GlobalConstants.MSG_CONTENT);
    if (this.msgPopupTitle && this.msgPopupContent) {
      this.msgPopupVisible = true;
    }
  }
  }
}
}