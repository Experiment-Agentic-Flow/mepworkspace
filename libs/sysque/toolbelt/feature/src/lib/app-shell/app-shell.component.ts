import {
  Component,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
  OnDestroy,
  Inject,
  NgZone,
  ChangeDetectorRef,
} from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SystemDef } from '../../../../../toolbelt/data-access/src/lib/domain/system-def';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import {
  APP_SHELL_FACADE_TOKEN,
  IAppShellFacade,
} from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { GlobalConstants } from '../constants/global-constants';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { DownloadFamiliesReturnCodes } from '../models/download-families-return-codes';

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
  isLoading = false;
  areMissing = false;
  isError = false;
  dialogTitle = '';
  dialogBody = '';
  buttonOkOrYes = '';
  isButtonNoDisabled = true;
  alertType: string;
  alertMessage: string;
  showClose = false;
  downloadProgress = 10;

  constructor(
    @Inject(APP_SHELL_FACADE_TOKEN) public facade: IAppShellFacade,
    private zone: NgZone,
    private cd: ChangeDetectorRef
  ) {}
  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnInit(): void {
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
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngAfterViewInit() {
    this.downloadCustomContentFamilies();
    this.checkIfMissingFamilies();
    this.cd.detectChanges();
  }

  downloadCustomContentFamilies() {
    if(!this.facade.checkIfMissingCustomFamilies()){
      return;
    }
    this.isLoading = true;
    this.alertType = AlertType.Info;
    this.alertMessage = '<strong>Downloading</strong>  custom content families';
    this.downloadProgress = 10;
    const intervalId = setInterval(() => {
      this.zone.run(() => {
        this.cd.detectChanges();
        this.downloadProgress = (this.downloadProgress || 0) + 20;
        if (this.downloadProgress >= 100) {
          clearInterval(intervalId);
          this.facade.downloadCustomContentFamilies();
          this.isLoading = false;
        }
      });
    }, 1500);
  }

  checkIfMissingFamilies() {
    const result: DownloadFamiliesReturnCodes = this.facade.checkIfMissingFamilies();
    switch (result) {
      case DownloadFamiliesReturnCodes.Download:
        this.areMissing = true;
        this.isError = false;
        this.buttonOkOrYes = 'YES';
        this.isButtonNoDisabled = false;
        this.dialogTitle = 'Download missing families';
        this.dialogBody = 'SysQue has found there are families missing. Would you like to download these now?';
        break;
      case DownloadFamiliesReturnCodes.NotDownload:
        this.areMissing = false;
        this.isError = false;
        break;
      case DownloadFamiliesReturnCodes.Error:
        this.areMissing = false;
        this.isError = true;
        this.dialogTitle = 'Unable to download missing families';
        this.dialogBody = 'Unable to download missing families... Please contact administrator';
        this.buttonOkOrYes = 'OK';
        this.isButtonNoDisabled = true;
        break;
    }
  }

  onYesClick() {
    this.areMissing = false;
    if (this.buttonOkOrYes === 'YES') {
      this.isLoading = true;
      this.showClose = false;
      this.alertType = AlertType.Info;
      this.alertMessage = '<strong>Downloading</strong>  missing families';
      this.downloadProgress = 10;
      const intervalId = setInterval(() => {
        this.zone.run(() => {
          this.cd.detectChanges();
          this.downloadProgress = (this.downloadProgress || 0) + 20;
          if (this.downloadProgress >= 100) {
            clearInterval(intervalId);
            this.isError = !this.facade.downloadMissingFamilies();
            if (this.isError) {
              this.dialogTitle = 'Unable to download missing families';
              this.dialogBody = 'Unable to download missing families... Please contact administrator';
              this.buttonOkOrYes = 'OK';
              this.isButtonNoDisabled = true;
            }
            this.isLoading = false;
          }
        });
      }, 1500);
    } else {
      this.isError = false;
    }
  }

  onNoClick() {
    this.areMissing = false;
    this.isLoading = false;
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
