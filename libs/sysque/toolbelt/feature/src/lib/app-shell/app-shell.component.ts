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
import { ProcessingService } from '../../../../../toolbelt/utils/src/lib/sysque-processing/sysque-processing.service';
import { DockableMessagesService } from '../../../../../toolbelt/utils/src/lib/sysque-dockable-messages/sysque-dockable-messages.service';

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
  private readonly closed$ = new Subject<void>();

  //#endregion

  //#region Processing members

  public isProcessingInProgress = false;
  public isProcessingNoAccess = false;
  public isProcessingNoActiveDocument = false;
  public isProcessingExtendTrimError = false;
  public isProcessingConduitRunsBendAngleError = false;
  public isProcessingConduitRunsAngleError = false;
  public isMaximumAngleExceeded = false;
  public maxAngle = 0;
  public bendAngle = 0;

  //#endregion

  //#region Dockable Error Message Popup

    public isSelectionMismatchCableTray = false;
    public isInvalidSelection = false;
    public isStructureSelectionMissing = false;
    public isSelectionMismatchConduits = false;
    public isFittingsOrStraightsSelectionRequired = false;
    public isSystemSelectionRequired = false;
    public isConduitSelectionNominalSize = false;
    public isFamilyNotExists = false;
    public isSelectionMismatchEquipment = false;
    public isSpecificationMissing = false;
    public isCodeCheckingExceedingMaximumAngle = false;

  //#endregion

  //#region popup dialog and progress bar members

  public progressBarTitle = '';
  public progressBarBody = '';
  public popupDialogTitle = '';
  public popupDialogBody = '';

  //#endregion

  constructor(
    @Inject(APP_SHELL_FACADE_TOKEN) public facade: IAppShellFacade,
    public copyPasteService: SysQueCopyPasteService,
    private worksharingService: WorksharingService,
    private processingService: ProcessingService,
    private dockableMessagesService: DockableMessagesService,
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

    this.initializeSubscriptions();
  }

  public ngAfterViewInit(): void {
    this.checkIfMissingFamilies();
    this.cd.detectChanges();
  }

  public shouldDisplayPopup(): boolean {
    return (
        this.isProcessingNoAccess || this.isProcessingNoActiveDocument || this.isInvalidSelection ||
      this.isWorksharingSyncNecessary || this.isDuplicateTypeNotFound || this.isProcessingExtendTrimError ||
        this.isProcessingConduitRunsBendAngleError || this.isProcessingConduitRunsAngleError || this.isSelectionMismatchCableTray ||
        this.isSelectionMismatchConduits || this.isSelectionMismatchEquipment || this.isSystemSelectionRequired ||
        this.isFamilyNotExists || this.isStructureSelectionMissing || this.isFittingsOrStraightsSelectionRequired ||
        this.isFittingsOrStraightsSelectionRequired || this.isSpecificationMissing || this.isCodeCheckingExceedingMaximumAngle
    );
  }

  public getPopupMessageType(): string {
    if (this.isProcessingNoAccess) {
      return 'ProcessingNoAccess';
    } 
    if (this.isProcessingNoActiveDocument) {
      return 'ProcessingNoActiveDocument';
    } 
    if (this.isWorksharingSyncNecessary) {
      return 'SyncNecessary';
    } 
    if (this.isDuplicateTypeNotFound) {
      return 'NoDuplicateType';
    }
    if (this.isProcessingExtendTrimError) {
      return 'ProcessingExtendTrimError';
    }
    if (this.isProcessingConduitRunsBendAngleError) {
      return 'ProcessingConduitRunsBendAngleError';
    }
    if (this.isProcessingConduitRunsAngleError) {
      return 'ProcessingConduitRunsAngleError';
    }
    if(this.isSelectionMismatchCableTray){
      return 'SelectionMismatchCableTray';
    }
    if(this.isInvalidSelection){
      return 'InvalidSelection';
    }
    if(this.isStructureSelectionMissing){
      return 'StructureSelectionMissing';
    }
    if(this.isSelectionMismatchConduits){
      return 'SelectionMismatchConduits';
    }
    if(this.isSelectionMismatchEquipment){
      return 'SelectionMismatchEquipment';
    }
    if(this.isConduitSelectionNominalSize){
      return 'ConduitSelectionNominalSize';
    }
    if(this.isFamilyNotExists){
      return 'FamilyNotExists';
    }
    if(this.isFittingsOrStraightsSelectionRequired){
      return 'FittingsOrStraightsSelectionRequired';
    }
    if(this.isSystemSelectionRequired){
      return 'SystemSelectionRequired';
    }
    if(this.isSpecificationMissing){
      return 'SpecificationMissing';
    }
    if(this.isCodeCheckingExceedingMaximumAngle)
    {
      return 'CodeCheckingExceedingMaximumAngle';
    }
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
    this.facade.checkIfMissingFamilies().pipe(takeUntil(this.closed$)).subscribe((downloadResponse) => {
      switch (downloadResponse) {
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
    })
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

  public okClickPopupMessage(messageType: string): void {
    switch (messageType) {
      case 'Duplicate':
        this.worksharingService.setDefaultTypeNotFoundForDuplicate(false);
        break;
      case 'WorksharingSync':
        this.worksharingService.setWorksharingSyncNecessary(false);
        break;
      case 'ProcessingNoAccess':
        this.processingService.setProcessingWorksharingNoAccess(false);
        break;
        case 'ProcessingNoActiveDocument':
            this.processingService.setProcessingNoActiveDocument(false);
            break;
     
      case 'ProcessingExtendTrimError':
        this.processingService.setProcessingExtendTrimError(false);
        break;
      case 'ProcessingConduitRunsBendAngleError':
        this.processingService.setProcessingConduitRunsBendAngleError(false);
        break;
      case 'ProcessingConduitRunsAngleError':
        this.processingService.setProcessingConduitRunsAngleError(0, 0);
        break;
      case 'SelectionMismatchCableTray':
        this.dockableMessagesService.setSelectionMismatchCodeChecking(false);
        break;
      case 'StructureSelectionMissing':
        this.dockableMessagesService.setStructureSelectionMissing(false);
        break;
      case 'InvalidSelection':
        this.dockableMessagesService.setInvalidSelection(false);
        break;
      case 'SelectionMismatchConduits':
        this.dockableMessagesService.setSelectionMismatchConduits(false);
        break;
      case 'FittingsOrStraightsSelectionRequired':
        this.dockableMessagesService.setFittingsOrStraightsSelectionRequired(false);
        break;
      case 'SystemSelectionRequired':
        this.dockableMessagesService.setSystemSelectionRequired(false);
        break;
      case 'ConduitSelectionNominalSize':
        this.dockableMessagesService.setConduitSelectionNominalSize(false);
        break;
      case 'FamilyNotExists':
        this.dockableMessagesService.setFamilyNotExists(false);
        break;
      case 'SelectionMismatchEquipment':
        this.dockableMessagesService.setSelectionMismatchEquipment(false);
        break; 
      case 'SpecificationMissing':
        this.dockableMessagesService.setSpecificationMissing(false);
        break;  
      case 'CodeCheckingExceedingMaximumAngle':
        this.dockableMessagesService.setCodeCheckingExceedingMaximumAngle(false,0,0);
        break;
    }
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

  private initializeSubscriptions(): void {
    this.worksharingService.worksharingSyncNecessary$
      .pipe(takeUntil(this.closed$))
      .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'SyncNecessary'));

    this.worksharingService.defaultTypeNotFoundForDuplicate$
      .pipe(takeUntil(this.closed$))
      .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'NoDuplicateType'));

    this.processingService.processingWorksharingNoAccess$
      .pipe(takeUntil(this.closed$))
      .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'NoAccess'));

    this.processingService.processingNoActiveDocument$
      .pipe(takeUntil(this.closed$))
      .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'NoActiveDocument'));

    this.processingService.processingExtendTrimError$
      .pipe(takeUntil(this.closed$))
      .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'ExtendTrimError'));

    this.processingService.processingConduitRunsBendAngleError$
      .pipe(takeUntil(this.closed$))
      .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'ConduitRunsBendAngleError'));

    this.processingService.processingConduitRunsAngleError$
      .pipe(takeUntil(this.closed$))
      .subscribe(([maxAngle, bendAngle]) => {
        this.maxAngle = maxAngle;
        this.bendAngle = bendAngle;
        if(maxAngle !== 0 && bendAngle !== 0){
          this.setPopupDialogTitleAndBody(true, 'ConduitRunsAngleError')
        } else {
          this.setPopupDialogTitleAndBody(false, 'ConduitRunsAngleError')
        }
       
      });

      this.dockableMessagesService.codeCheckingExceedingMaximumAngleSubject$
      .pipe(takeUntil(this.closed$))
      .subscribe(([isExceeded,[ maxAngle, bendAngle]]) => {
        this.isMaximumAngleExceeded= isExceeded;
        this.maxAngle = maxAngle;
        this.bendAngle = bendAngle;
        if(maxAngle !== 0 && bendAngle !== 0){
          this.setPopupDialogTitleAndBody(true, 'CodeCheckingExceedingMaximumAngle')
        } else {
          this.setPopupDialogTitleAndBody(false, 'CodeCheckingExceedingMaximumAngle')
        }
       
      });

    this.dockableMessagesService.selectionMismatchCodeChecking$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'SelectionMismatchCableTray'));

    this.dockableMessagesService.invalidSelection$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'InvalidSelection'));
    
    this.dockableMessagesService.structureSelectionMissing$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'StructureSelectionMissing'));

    this.dockableMessagesService.selectionMismatchConduits$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'SelectionMismatchConduits'));

    this.dockableMessagesService.specificationMissing$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'SpecificationMissing'));

    this.dockableMessagesService.selectionMismatchEquipment$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'SelectionMismatchEquipment'));

    this.dockableMessagesService.familyNotExists$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'FamilyNotExists'));

    this.dockableMessagesService.conduitSelectionNominalSize$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'ConduitSelectionNominalSize'));

    this.dockableMessagesService.systemSelectionRequired$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'SystemSelectionRequired'));

    this.dockableMessagesService.fittingsOrStraightsSelectionRequired$
    .pipe(takeUntil(this.closed$))
    .subscribe((value) => this.setPopupDialogTitleAndBody(value, 'FittingsOrStraightsSelectionRequired'));


    this.worksharingService.worksharingInProgress$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      this.isWorksharingSyncInProgress = value;
      if (value) {
        this.progressBarBody = GlobalConstants.WorksharingProgressBody;
        this.progressBarTitle = GlobalConstants.WorksharingProgressTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.processingService.initializeProcessing$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      this.isProcessingInProgress = value;
      if (value) {
        this.progressBarBody = GlobalConstants.ProcessingStartBody;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.processingService.processingCableTrayFittings$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      if (value !== 0) {
        this.progressBarBody =
          GlobalConstants.ProcessingTitle + ' ' + value + ' ' + GlobalConstants.ProcessingCableTrayFittings;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.dockableMessagesService.processingApplSystemDataSubject$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      if (value !== 0) {
        this.progressBarBody =  value + ' ' + GlobalConstants.ProcessingElements;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.dockableMessagesService.updatingNominalSizeStatusSubject$.pipe(takeUntil(this.closed$)).subscribe(([count,totalCount]) => {
      if (totalCount !== 0) {
        this.progressBarBody =  GlobalConstants.UpdatingNominalSizeStatusBody + ' ' + count + ' / ' + totalCount ;
        this.progressBarTitle = GlobalConstants.UpdatingNominalSizeStatusBody;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.processingService.processingCableTrays$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      if (value !== 0) {
        this.progressBarBody =
          GlobalConstants.ProcessingTitle + ' ' + value + ' ' + GlobalConstants.ProcessingCableTrays;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.processingService.processingConduitFittings$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      if (value !== 0) {
        this.progressBarBody =
          GlobalConstants.ProcessingTitle + ' ' + value + ' ' + GlobalConstants.ProcessingConduitFittings;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.processingService.processingConduits$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      if (value !== 0) {
        this.progressBarBody =
          GlobalConstants.ProcessingTitle + ' ' + value + ' ' + GlobalConstants.ProcessingConduits;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });

    this.processingService.processingFieldFabConduits$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      if (value !== 0) {
        this.progressBarBody =
          GlobalConstants.ProcessingTitle + ' ' + value + ' ' + GlobalConstants.ProcessingFieldFabConduits;
        this.progressBarTitle = GlobalConstants.ProcessingTitle;
      } else {
        this.progressBarBody = '';
        this.progressBarTitle = '';
      }
      this.cd.detectChanges();
    });
  }

  private setPopupDialogTitleAndBody(
    value: boolean,
      type: 'NoAccess' | 'NoActiveDocument' | 'NoDuplicateType' | 'SyncNecessary' | 'ExtendTrimError' | 'ConduitRunsBendAngleError' | 'ConduitRunsAngleError'|
          'SelectionMismatchCableTray' | 'InvalidSelection' | 'StructureSelectionMissing' | 'SelectionMismatchConduits' | 'FittingsOrStraightsSelectionRequired' | 
          'SystemSelectionRequired' |'ConduitSelectionNominalSize' | 'FamilyNotExists' | 'SelectionMismatchEquipment' | 'SpecificationMissing' | 'CodeCheckingExceedingMaximumAngle'
  ): void {
    let titleKey = '';
    let bodyKey = '';

    if (value) {
      switch (type) {
        case 'NoAccess':
          titleKey = 'ProcessingWorksharingNoAccessTitle';
          bodyKey = 'ProcessingWorksharingNoAccessBody';
          this.isProcessingNoAccess = true;
          break;
        case 'NoActiveDocument':
          titleKey = 'ProcessingNoActiveDocumentTitle';
          bodyKey = 'ProcessingNoActiveDocumentBody';
          this.isProcessingNoActiveDocument = true;
          break;
        case 'NoDuplicateType':
          titleKey = 'DuplicationDefaultTypeNotFoundTitle';
          bodyKey = 'DuplicationDefaultTypeNotFoundBody';
          this.isDuplicateTypeNotFound = true;
          break;
        case 'SyncNecessary':
          titleKey = 'WorksharingSyncNecessaryTitle';
          bodyKey = 'WorksharingSyncNecessaryBody';
          this.isWorksharingSyncNecessary = true;
          break;
        case 'ExtendTrimError':
          titleKey = 'ProcessingExtendTrimErrorTitle';
          bodyKey = 'ProcessingExtendTrimErrorBody';
          this.isProcessingExtendTrimError = true;
          break;
        case 'ConduitRunsBendAngleError':
          titleKey = 'ProcessingConduitRunsBendAngleErrorTitle';
          bodyKey = 'ProcessingConduitRunsBendAngleErrorBody';
          this.isProcessingConduitRunsBendAngleError = true;
          break;
        case 'ConduitRunsAngleError':
          this.popupDialogTitle = GlobalConstants.ProcessingConduitRunsBendAngleErrorTitle;
          this.popupDialogBody = GlobalConstants.ProcessingConduitRunsAngleErrorBody + this.maxAngle + 
            GlobalConstants.ProcessingConduitRunsAngleErrorBodyCurrentRun + this.bendAngle + '.';
          this.cd.detectChanges();
          this.isProcessingConduitRunsAngleError = true;
          return;
        case 'CodeCheckingExceedingMaximumAngle':
          this.popupDialogTitle = GlobalConstants.ProcessingConduitRunsBendAngleErrorTitle;

           if(this.isMaximumAngleExceeded)
            {
               this.popupDialogBody = GlobalConstants.ProcessingConduitRunsAngleErrorBody + this.maxAngle + 
                GlobalConstants.ProcessingConduitRunsAngleErrorBodyCurrentRun + this.bendAngle + '.';
            }
            else
            {
                this.popupDialogBody = GlobalConstants.ProcessingConduitRunsAngleNotExceededBody + this.maxAngle + 
                GlobalConstants.ProcessingConduitRunsAngleErrorBodyCurrentRun + this.bendAngle + '.';
            }
         
          this.cd.detectChanges();
          this.isCodeCheckingExceedingMaximumAngle = true;
          return;
        case 'SelectionMismatchCableTray':
            titleKey = 'SelectionMismatchCableTrayTitle';
            bodyKey = 'SelectionMismatchCableTrayBody';
            this.isSelectionMismatchCableTray = true;
            break;
        case 'InvalidSelection':
            titleKey = 'InvalidSelectionTitle';
            bodyKey = 'InvalidSelectionBody';
            this.isInvalidSelection = true;
            break;
        case 'StructureSelectionMissing':
            titleKey = 'StructureSelectionMissingTitle';
            bodyKey = 'StructureSelectionMissingBody';
            this.isStructureSelectionMissing = true;
            break;
        case 'SelectionMismatchConduits':
            titleKey = 'SelectionMismatchConduitsTitle';
            bodyKey = 'SelectionMismatchConduitsBody';
            this.isSelectionMismatchConduits = true; 
            break;
        case 'FittingsOrStraightsSelectionRequired':
            titleKey = 'FittingsOrStraightsSelectionRequiredTitle';
            bodyKey = 'FittingsOrStraightsSelectionRequiredBody';
            this.isFittingsOrStraightsSelectionRequired = true; 
            break;
        case 'SystemSelectionRequired':
            titleKey = 'SystemSelectionRequiredTitle';
            bodyKey = 'SystemSelectionRequiredBody';
            this.isSystemSelectionRequired = true;
            break;
        case 'ConduitSelectionNominalSize':
            titleKey = 'ConduitSelectionNominalSizeTitle';
            bodyKey = 'ConduitSelectionNominalSizeBody';
            this.isConduitSelectionNominalSize = true; 
            break;
        case 'FamilyNotExists':
              titleKey = 'FamilyNotExistsTitle';
              bodyKey = 'FamilyNotExistsBody';
              this.isFamilyNotExists = true; 
              break;
        case 'SelectionMismatchEquipment':
              titleKey = 'SelectionMismatchEquipmentTitle';
              bodyKey = 'FamilyNotExistsBody';
              this.isSelectionMismatchEquipment = true;
              break;
        case 'SpecificationMissing':
              titleKey = 'SpecificationMissingTitle';
              bodyKey = 'SpecificationMissingBody';
              this.isSpecificationMissing = true;   
              break;  
      }
    } else {
      this.isProcessingNoAccess = false;
      this.isProcessingNoActiveDocument = false;
      this.isDuplicateTypeNotFound = false;
      this.isWorksharingSyncNecessary = false;
      this.isProcessingExtendTrimError = false;
      this.isProcessingConduitRunsBendAngleError = false;
      this.isProcessingConduitRunsAngleError = false;
      this.isSelectionMismatchCableTray = false;
      this.isSpecificationMissing = false;
      this.isSelectionMismatchEquipment = false;
      this.isFamilyNotExists = false;
      this.isConduitSelectionNominalSize = false;
      this.isSystemSelectionRequired = false;
      this.isFittingsOrStraightsSelectionRequired = false;
      this.isStructureSelectionMissing = false;
      this.isInvalidSelection = false;
      this.isSelectionMismatchConduits = false;
      this.isCodeCheckingExceedingMaximumAngle = false;
    }

    this.popupDialogTitle = value ? GlobalConstants[titleKey] : '';
    this.popupDialogBody = value ? GlobalConstants[bodyKey] : '';
    this.cd.detectChanges();
  }
}
