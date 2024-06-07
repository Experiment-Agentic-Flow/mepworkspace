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
import { Observable, Subject, takeUntil } from 'rxjs';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';
import { ToolGroup } from '../models/tool-item-group';
import { SysquePopupConfig } from '../models/sysque-popup-config';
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
import { SystemPanelFrameComponent } from '../components/system-panel-frame/system-panel-frame.component';
import { PastedItemsInfo } from '../models/pasted-items-info';
import { Item } from '../../../../data-access/src/lib/domain/item';
import { SysQueCopyPasteService } from '../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';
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
  public toolBeltItems$: Observable<ToolGroup[]>;
  public config: SysquePopupConfig = null;
  public msgPopupVisible: boolean = false;
  public selectSysquePopup$: any;
  public isLoading = false;
  public areMissing = false;
  public isError = false;
  public dialogTitle = '';
  public dialogBody = '';
  public buttonOkOrYes = '';
  public isButtonNoDisabled = true;
  public alertType: string;
  public alertMessage: string;
  public isAlertShown = false;
  public showClose = false;
  public downloadProgress = 10;
  public isInvalidShortcut = false;
  public confirmationButton = '';
  public disapprovalButton = '';
  public isDisapprovalButtonDisabled = true;

  //#region Copy/Paste members

  public replaceAll = false;
  public showDialog = false;
  public duplicateItemList: PastedItemsInfo[];
  public duplicateListIndex = 0;
  public itemName = '';
  public currentItem: Item;
  public destSelectedSystem: string;
  @ViewChild(SystemPanelFrameComponent) systemPanelFrameComponent: SystemPanelFrameComponent;

  //#endregion

  //#region Worksharing members

  public isWorksharingSyncNecessary = false;
  public isDuplicateTypeNotFound = false;
  public isWorksharingSyncInProgress = false;
  public syncInProgressTitle = GlobalConstants.WorksharingProgressTitle;
  public syncInProgressBody = GlobalConstants.WorksharingProgressBody;
  public worksharingDialogTitle = '';
  public worksharingDialogBody = '';
  private readonly closed$ = new Subject<void>();
  
  //#endregion

  constructor(
    @Inject(APP_SHELL_FACADE_TOKEN) public facade: IAppShellFacade,
    public copyPasteService: SysQueCopyPasteService,
    private worksharingService: WorksharingService,
    private zone: NgZone,
    private cd: ChangeDetectorRef
  ) {}

  public ngOnDestroy(): void {
    window.removeEventListener(GlobalConstants.STORAGE, this.handleStorageEvent.bind(this));
    this.closed$.next();
    this.closed$.complete();
  }

  public ngOnInit(): void {
    window.addEventListener(GlobalConstants.STORAGE, this.handleStorageEvent.bind(this));
    this.facade.initializeData();
    this.toolBeltItems$ = this.facade.selectToolBeltItems();
    this.selectSysquePopup$ = this.facade.selectSysquePopup();

    this.selectSysquePopup$.subscribe((comp: SysquePopupConfig) => this.resolvePopupVisibility(comp));
    this.facade.updateStorage(GlobalConstants.MSG_TITLE, '');
    this.facade.updateStorage(GlobalConstants.MSG_CONTENT, '');

    this.worksharingService.worksharingInProgress$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      this.isWorksharingSyncInProgress = value;
      this.cd.detectChanges();
    });
    this.worksharingService.worksharingSyncNecessary$.pipe(takeUntil(this.closed$)).subscribe((value) => this.setWorksharingSyncNecessary(value));
    this.worksharingService.defaultTypeNotFoundForDuplicate$.pipe(takeUntil(this.closed$)).subscribe((value) =>
      this.setDefaultTypeNotFoundForDuplicate(value)
    );
  }

  public ngAfterViewInit(): void {
    this.checkIfMissingFamilies();
    this.cd.detectChanges();
  }

  public checkInvalidShortcuts(): void {
    const result: Observable<ElectricalSettingsReturnCodes> = this.facade.checkInvalidShortcuts();
    result.subscribe((response) => {
      if (response === ElectricalSettingsReturnCodes.InvalidShortcutsOpening) {
        this.isInvalidShortcut = true;
        this.dialogTitle = GlobalConstants.InvalidShortcutsTitle;
        this.dialogBody = GlobalConstants.InvalidShortcutsBody;
      }
    });
  }

  public openElectricalSettings(): void {
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.ELECTRICAL_SETTINGS_DIALOG);
    this.facade.sendPopupRoutingAction(
      GlobalConstants.ELECTRICAL_SETTINGS_DIALOG,
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
    this.isInvalidShortcut = false;
  }

  public onShiftValueOk(): void {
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

  public checkIfMissingFamilies(): void {
    let result: DownloadFamiliesReturnCodes;
    this.facade.checkIfMissingFamilies().pipe(takeUntil(this.closed$)).subscribe((response) => {
      result = response;
    })
    switch (result) {
      case DownloadFamiliesReturnCodes.Download:
        this.areMissing = true;
        this.isError = false;
        this.confirmationButton = GlobalConstants.Yes;
        this.isDisapprovalButtonDisabled = false;
        this.disapprovalButton = GlobalConstants.No;
        this.dialogTitle = GlobalConstants.DownloadMissingFamiliesTitle;
        this.dialogBody = GlobalConstants.DownloadMissingFamiliesBody;
        break;
      case DownloadFamiliesReturnCodes.NotDownload:
        this.areMissing = false;
        this.isError = false;
        this.checkInvalidShortcuts();
        break;
      case DownloadFamiliesReturnCodes.Error:
        this.areMissing = false;
        this.isError = true;
        this.dialogTitle = GlobalConstants.TitleForUnableToDownloadMissingFamilies;
        this.dialogBody = GlobalConstants.BodyForUnableToDownloadMissingFamilies;
        this.confirmationButton = GlobalConstants.Dismiss;
        this.isDisapprovalButtonDisabled = true;
        break;
    }
  }

  public onConfirmationClick(): void {
    this.areMissing = false;
    if (this.confirmationButton === GlobalConstants.Yes) {
      this.isLoading = true;
      this.showClose = false;
      this.alertType = AlertType.Info;
      this.alertMessage = '<strong>Downloading</strong>  ' + GlobalConstants.MissingFamilies;
      this.downloadProgress = 10;
      const intervalId = setInterval(() => {
        this.zone.run(() => {
          this.cd.detectChanges();
          this.downloadProgress = (this.downloadProgress || 0) + 20;
          if (this.downloadProgress >= 100) {
            clearInterval(intervalId);
            this.facade.downloadMissingFamilies().pipe(takeUntil(this.closed$)).subscribe((response) => {
              this.isError = response;
            })
            if (!this.isError) {
              this.dialogTitle = GlobalConstants.TitleForUnableToDownloadMissingFamilies;
              this.dialogBody = GlobalConstants.BodyForUnableToDownloadMissingFamilies;
              this.confirmationButton = GlobalConstants.Dismiss;
              this.isDisapprovalButtonDisabled = true;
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
    if (this.confirmationButton === GlobalConstants.Dismiss) {
      this.isError = false;
      this.checkInvalidShortcuts();
    }
  }

  public onDisapprovalClick(): void {
    this.areMissing = false;
    this.isLoading = false;
    this.checkInvalidShortcuts();
  }

  public resolvePopupVisibility(config: SysquePopupConfig): void {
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

  public onDoneClick(): void {
    this.facade.onDoneAction();
  }

  public okClick(): void {
    this.msgPopupVisible = false;
    this.facade.updateStorage(GlobalConstants.MSG_TITLE, '');
    this.facade.updateStorage(GlobalConstants.MSG_CONTENT, '');
    this.dialogTitle = '';
    this.dialogBody = '';
  }

  public onCloseButtonAlertClicked(): void {
    this.isAlertShown = false;
    this.alertMessage = '';
  }

  public okClickDuplicate(): void {
    this.worksharingService.setDefaultTypeNotFoundForDuplicate(false);
  }

  public okClickWorksharingSync(): void {
    this.worksharingService.setWorksharingSyncNecessary(false);
  }

  public handleStorageEvent(event: StorageEvent): void {
    this.msgPopupVisible = false;
    if (JSON.parse(event.newValue) === '') {
      return;
    }
    if (event.key === GlobalConstants.MSG_TITLE || event.key === GlobalConstants.MSG_CONTENT) {
      this.dialogTitle = this.facade.getStorage(GlobalConstants.MSG_TITLE);
      this.dialogBody = this.facade.getStorage(GlobalConstants.MSG_CONTENT);
      if (this.dialogTitle && this.dialogBody) {
        this.msgPopupVisible = true;
      }
    }
    if (event.key === GlobalConstants.DuplicateItemsUpdate) {
      const response = JSON.parse(event.newValue);
      if (response) {
        this.onShowDuplicateError(this.duplicateItemList);
      }
    }
  }

  //#region Copy Paste logic

  public onPasteError(event: string): void {
    this.alertMessage = event;
    this.alertType = AlertType.Warning;
    this.showDialog = false;
    this.isAlertShown = true;

    setTimeout(() => {
      this.alertMessage = '';
      this.isAlertShown = false;
    }, 3000);
  }

  public onShowDuplicateError(event: PastedItemsInfo[]): void {
    if (this.duplicateItemList && this.duplicateListIndex > this.duplicateItemList.length - 1) {
      this.executePasteLogic();
      return;
    }
    if (!this.duplicateItemList) {
      this.copyPasteService.setDuplicateItemsList([]);
      this.facade.updateLocalStorage(GlobalConstants.CanExecutePasteLogic, false);
      this.duplicateItemList = event;
      this.replaceAll = false;
    }

    if (!this.replaceAll) {
      this.getAlertInfo();
    }
  }

  public executePasteLogic(): void {
    this.duplicateItemList = this.duplicateItemList.filter((item) => !item.isCancel);
    if (this.duplicateItemList.length > 0) {
      this.copyPasteService.setDuplicateItemsList(this.duplicateItemList);
      this.facade.updateLocalStorage(GlobalConstants.CanExecutePasteLogic, true);
    }
    this.duplicateItemList = null;
    this.duplicateListIndex = 0;
    this.replaceAll = false;
  }

  public getAlertInfo(): void {
    this.itemName = this.duplicateItemList[this.duplicateListIndex].copiedItem.name;
    this.currentItem = this.duplicateItemList[this.duplicateListIndex].copiedItem;
    this.destSelectedSystem = this.duplicateItemList[this.duplicateListIndex].destSystemName;
    this.dialogTitle = GlobalConstants.ReplaceItemTitle;
    this.dialogBody = GlobalConstants.ReplaceItemContent + this.itemName + ' in ' + this.destSelectedSystem + '?';
    this.showDialog = true;
    this.duplicateListIndex++;
  }

  public onReplaceClick(): void {
    if (this.replaceAll) {
      this.updateItemsOnReplaceAllCheck();
    } else {
      this.updateItemsOnReplaceClick();
    }
  }

  public updateItemsOnReplaceClick(): void {
    this.showDialog = false;
    let indexToUpdate = this.duplicateItemList.findIndex((item) => item.copiedItem.name === this.itemName);
    this.duplicateItemList[indexToUpdate].isReplace = true;
    this.copyPasteService.setDuplicateItemsList(this.duplicateItemList);
    this.onShowDuplicateError(this.duplicateItemList);
  }

  public onCancelClick(): void {
    this.showDialog = false;
    let indexToUpdate = this.duplicateItemList.findIndex((item) => item.copiedItem.name === this.itemName);
    this.duplicateItemList[indexToUpdate].isCancel = true;
    if (this.replaceAll) {
      this.replaceAll = false;
    }
    this.systemPanelFrameComponent.removeItem(this.currentItem);
  }

  public onReplaceAll(event: any): void {
    this.replaceAll = event.detail;
  }

  public updateItemsOnReplaceAllCheck(): void {
    this.showDialog = false;
    this.duplicateItemList = this.duplicateItemList.map((item) => {
      if (item.isDuplicate) {
        return { ...item, isReplaceAll: true };
      } else {
        return item;
      }
    });
    this.executePasteLogic();
  }

  //#endregion

  private setWorksharingSyncNecessary(value: boolean): void {
    if (value === true) {
      this.worksharingDialogTitle = GlobalConstants.WorksharingSyncNecessaryTitle;
      this.worksharingDialogBody = GlobalConstants.WorksharingSyncNecessaryBody;
    } else if (value === false){
      this.worksharingDialogTitle = '';
      this.worksharingDialogBody = '';
    }

    this.isWorksharingSyncNecessary = value;
    this.cd.detectChanges();
  }

  private setDefaultTypeNotFoundForDuplicate(value: boolean): void {
    if (value === true) {
      this.worksharingDialogTitle = GlobalConstants.DuplicationDefaultTypeNotFoundTitle;
      this.worksharingDialogBody = GlobalConstants.DuplicationDefaultTypeNotFoundBody;
    } else if (value === false){
      this.worksharingDialogTitle = '';
      this.worksharingDialogBody = '';
    }

    this.isDuplicateTypeNotFound = value;
    this.cd.detectChanges();
  }
}
