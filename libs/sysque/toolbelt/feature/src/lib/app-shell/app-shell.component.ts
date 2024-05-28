/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Component,
  OnInit,
  ViewChild,
  OnDestroy,
  Inject,
  NgZone,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Observable } from 'rxjs';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import {
  APP_SHELL_FACADE_TOKEN,
  IAppShellFacade,
} from '../../../../../toolbelt/data-access/src/lib/domain/facades-models/app-shell-facade-interface';
import { GlobalConstants } from '../constants/global-constants';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';
import { DownloadFamiliesReturnCodes } from '../models/download-families-return-codes';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';
import { createDialog } from '../popup-dialog-factory/popup-dialog.facade';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { WorksharingService } from '../../../../../toolbelt/utils/src/lib/sysque-worksharing/sysque-worksharing.service';

@Component({
  selector: 'sysque-app-shell',
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent implements OnInit, OnDestroy {
  @ViewChild(SysquePopupAdDirective, { static: true }) adPopupDirective!: SysquePopupAdDirective;
  public elementMovementDialog = '';
  public showElementMovement = false;
  public processEnabled = true;
  public alertName = '';
  toolBeltItems$: Observable<ToolGroup[]>;
  addFittingMode$: Observable<boolean>;
  showAddFittingResultPanel$: Observable<boolean>;
  systemInfo$: Observable<SystemInfo[]>;
  rootPath$: Observable<string>;
  config: SysquePopupConfig = null;
  msgPopupVisible: boolean = false;
  selectSysquePopup$: any;
  targetWidth: number = window.innerWidth;
  targetHeight: number = window.innerHeight;
  minWidth: number = 610;
  minHeight: number = 820;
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
  isInvalidShortcut: boolean = false;
  public isWorksharingSyncNecessary = false;
  public isDuplicateTypeNotFound = false;
  public isWorksharingSyncInProgress = false;
  public syncInProgressTitle = GlobalConstants.WorksharingProgressTitle;
  public syncInProgressBody = GlobalConstants.WorksharingProgressBody;

  constructor(
    @Inject(APP_SHELL_FACADE_TOKEN) public facade: IAppShellFacade,
    private worksharingService: WorksharingService,
    private zone: NgZone,
    private cd: ChangeDetectorRef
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

    this.selectSysquePopup$.subscribe((comp: SysquePopupConfig) => this.resolvePopupVisibility(comp));
    this.facade.updateStorage(GlobalConstants.MSG_TITLE, '');
    this.facade.updateStorage(GlobalConstants.MSG_CONTENT, '');

    this.worksharingService.worksharingInProgress$.subscribe((value) => {
      this.isWorksharingSyncInProgress = value;
      this.cd.detectChanges();
    });
    this.worksharingService.worksharingSyncNecessary$.subscribe((value) => this.setWorksharingSyncNecessary(value));
    this.worksharingService.defaultTypeNotFoundForDuplicate$.subscribe((value) =>
      this.setDefaultTypeNotFoundForDuplicate(value)
    );
  }

  ngAfterViewInit() {
    this.checkIfMissingFamilies();
    this.cd.detectChanges();
  }

  private setWorksharingSyncNecessary(value: boolean): void {
    if (value === true) {
      this.dialogTitle = GlobalConstants.WorksharingSyncNecessaryTitle;
      this.dialogBody = GlobalConstants.WorksharingSyncNecessaryBody;
    }

    this.isWorksharingSyncNecessary = value;
    this.cd.detectChanges();
  }

  private setDefaultTypeNotFoundForDuplicate(value: boolean): void {
    if (value === true) {
      this.dialogTitle = GlobalConstants.DuplicationDefaultTypeNotFoundTitle;
      this.dialogBody = GlobalConstants.DuplicationDefaultTypeNotFoundBody;
    }
    this.isDuplicateTypeNotFound = value;
    this.cd.detectChanges();
  }

  checkInvalidShortcuts() {
    const result: Observable<ElectricalSettingsReturnCodes> = this.facade.checkInvalidShortcuts();
    result.subscribe((response) => {
      if (response === ElectricalSettingsReturnCodes.InvalidShortcutsOpening) {
        this.isInvalidShortcut = true;
        this.dialogTitle = 'Invalid shortcut';
        this.dialogBody = "Please re-assign Menu's shortkeys.";
      }
    });
  }

  openElectricalSettings() {
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.ELECTRICAL_SETTINGS_DIALOG);
    this.facade.sendPopupRoutingAction(
      GlobalConstants.ELECTRICAL_SETTINGS_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
    this.isInvalidShortcut = false;
  }

  public onShiftValueOk() {
    this.elementMovementDialog = '';
    this.showElementMovement = false;
  }

  /**
   * Handle the emitted process enabled toggle value
   * @param processEnabled The value of the process enable toggle
   */
  public emitProcessEnable(processEnabled: boolean): void {
    this.processEnabled = processEnabled;
    this.alertType = AlertType.Warning;
    this.alertName = GlobalConstants.ProcessEnabledTitle;
    this.alertMessage = GlobalConstants.ProcessEnabledStop;
  }

  /**
   * Handle the emitted return code
   * @param returnCode The emitted return code after the event of the rotation of an element
   */
  public emitRotateElementReturnCode(returnCode: RotateElementReturnCodes): void {
    switch (returnCode) {
      case RotateElementReturnCodes.AssemblySelected:
        this.elementMovementDialog = GlobalConstants.AssemblySelected;
        break;
      case RotateElementReturnCodes.IncorrectStructure:
        this.elementMovementDialog = GlobalConstants.RotateElementIncorrectStructure;
        break;
      case RotateElementReturnCodes.InvalidSelection:
        this.elementMovementDialog = GlobalConstants.RotateElementInvalidSelection;
        break;
    }
    this.showElementMovement = true;
  }

  /**
   * Handle the emitted return code
   * @param returnCode The emitted return code after the event of the shifting of an element
   */
  public emitShiftElementReturnCode(returnCode: ShiftSegmentReturnCodes): void {
    if (returnCode === ShiftSegmentReturnCodes.AssemblySelected) {
      this.elementMovementDialog = GlobalConstants.AssemblySelected;
      this.showElementMovement = true;
    } else if (returnCode === ShiftSegmentReturnCodes.FieldFabSelected) {
      this.elementMovementDialog = GlobalConstants.ShiftElementFieldFabSelected;
      this.showElementMovement = true;
    }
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
        this.checkInvalidShortcuts();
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
            this.isError = this.facade.downloadMissingFamilies();
            if (!this.isError) {
              this.dialogTitle = 'Unable to download missing families';
              this.dialogBody = 'Unable to download missing families... Please contact administrator';
              this.buttonOkOrYes = 'OK';
              this.isButtonNoDisabled = true;
            } else {
              this.checkInvalidShortcuts();
              this.isError = false;
              this.areMissing = false;
            }
            this.isLoading = false;
          }
        });
      }, 1500);
    }
    if (this.buttonOkOrYes === 'OK') {
      this.isError = false;
      this.checkInvalidShortcuts();
    }
  }

  onNoClick() {
    this.areMissing = false;
    this.isLoading = false;
    this.checkInvalidShortcuts();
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

  okClick() {
    this.msgPopupVisible = false;
    this.facade.updateStorage(GlobalConstants.MSG_TITLE, '');
    this.facade.updateStorage(GlobalConstants.MSG_CONTENT, '');
    this.dialogTitle = '';
    this.dialogBody = '';
  }

  okClickDuplicate() {
    this.dialogTitle = '';
    this.dialogBody = '';
    this.isDuplicateTypeNotFound = false;
  }

  okClickWorksharingSync(){
    this.dialogTitle = '';
    this.dialogBody = '';
    this.isWorksharingSyncNecessary = false;
  }

  public handleStorageEvent(event: StorageEvent): void {
    this.msgPopupVisible = false;
    if (event.key === GlobalConstants.MSG_TITLE || event.key === GlobalConstants.MSG_CONTENT) {
      if (JSON.parse(event.newValue) === '') {
        return;
      } else {
        this.dialogTitle = this.facade.getStorage(GlobalConstants.MSG_TITLE);
        this.dialogBody = this.facade.getStorage(GlobalConstants.MSG_CONTENT);
        if (this.dialogTitle && this.dialogBody) {
          this.msgPopupVisible = true;
        }
      }
    }
  }
}
