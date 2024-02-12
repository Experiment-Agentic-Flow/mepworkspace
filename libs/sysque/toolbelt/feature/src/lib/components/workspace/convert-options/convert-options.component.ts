import { Component, EventEmitter, Input, Output, OnInit, ViewChild } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { DotNetRequestMessageService, ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ConvertSystemInfo } from '../../../models/convertsystemInfo';
import { ConvertOptionReturnCodes } from '../../../models/placecoupling-return-codes';
import { PlaceCouplingReceiveController } from '../../../receive-controllers/placecoupling-request-controller';

import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../../../constants/global-constants';
import { SystemState } from '../../../models/system-state';
import { Router } from '@angular/router';
import { BackendService } from '../../../../../../utils/src/lib/sysque-backend/backend.service';
import { BaseReceiveController } from '../../../receive-controllers/base-receive-controller';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { CheckBoxConfig } from '@hcworkspace/sysque/shared/ui';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { PanelDetails } from '../../../models/panel-detail';
import { ConvertOptionState } from '../../../models/convert-option-state';

@Component({
  selector: 'sysque-convert-options',
  templateUrl: './convert-options.component.html',
  styleUrls: ['./convert-options.component.scss'],
})
export class ConvertOptionsComponent implements OnInit {
  @Input() data: ConvertOptions;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string = '';
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  isRetain: boolean = false;
  isIgnore: boolean = false;
  alertType: string;
  showOrNotShow = false;
  showClose = false;
  btnContent: string = '';
  systemName: string = '';
  convertSystemInfo: ConvertSystemInfo;
  dockedState = new SysqueElectricalState();
  convertOptionState = new ConvertOptionState();
  alertVisible: boolean = false;
  componentAlertTitle: string = '';
  msgcontent: string = '';

  itemList: any[] = [
    'Service Type Name and Color',
    'Conduit ID, Conduit Number, and Conduit Filter',
    'Values of shared project parameters',
  ];
  warningMessage: string;
  component: { selectedSystem: string; cableTrayNumberText: SysqueNumberBoxVM[]; checkBoxConfigs: { checked: boolean; label: string; }[]; isCableTrayClearance: true; isCableTrayClearanceNeeded: false; isHangerNeeded: true; onlyFittingProcess: false; projectAndPanelName: string[]; projectName: string; wirefillSpec: string; selectedCategory: string; };
  constructor(
    public messageHandler: DotNetRequestMessageService,
    public localStorageService: LocalStorageService,

    private readonly receiveMessageHandler: ReceiveMessageHandler,
    public service: BackendService
  ) {
    this.convertSystemInfo = new ConvertSystemInfo();
    this.receiveMessageHandler.registerController(new PlaceCouplingReceiveController(localStorageService));
  }
  ngOnInit(): void {
    this.getButtonContent();
    this.dockedState = this.localStorageService.getStorage(GlobalConstants.DOCKED_SYSTEM_STATE);
    this.systemName = this.dockedState?.selectedSystem ?? '';
    this.ValidateSelection();
    this.showAlert();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  public handleStorageEvent(event: StorageEvent): void {
    const isMatchedKey =event.key=== GlobalConstants.PLACECOUPLING_RESPONSE || event.key === GlobalConstants.CONVERTSYSTEM_RESPONSE
    const newEventValue=JSON.parse(event.newValue) === ''
    if(!isMatchedKey|| newEventValue)
    {
      return;
    }
    this.showAlertForConvertSystem(event)
      this.componentAlertTitle = this.localStorageService.getStorage(GlobalConstants.CONVERT_OPTION_TITLE);
      this.localStorageService.updateStorage(GlobalConstants.MSG_TITLE, this.componentAlertTitle);
      this.localStorageService.updateStorage(GlobalConstants.MSG_CONTENT, this.msgcontent);
    }
  
  showAlertForConvertSystem(event: StorageEvent) {
    const response:  ConvertOptionReturnCodes = JSON.parse(event.newValue);
    switch (response) {
    
      case ConvertOptionReturnCodes.Success:
        this.componentAlertTitle = '';
        this.msgcontent = '';
        break;
      case ConvertOptionReturnCodes.NoFittingSupport:
        this.msgcontent = 'Some Fittings do not support Convert System functionality.';
        break;
      case ConvertOptionReturnCodes.NoSelection:
        this.msgcontent = 'Please Select at least one FabConduit.';
        break;
      case ConvertOptionReturnCodes.ConduitTypeRequired:
        this.componentAlertTitle = 'FabConduit Type Required.';
        this.msgcontent = 'This Fab Conduit Type is not Available.';
        break;
      case ConvertOptionReturnCodes.NoSelectionCt:
        this.msgcontent = 'Please select at least one CableTray.';
        break;
     case ConvertOptionReturnCodes.CableTrayTypeRequired:
        this.componentAlertTitle = 'CableTray Type Required.';
        this.msgcontent = 'This CableTray Type is not Available.';
        break;
      case ConvertOptionReturnCodes.CableTraySizeMismatch:
        this.componentAlertTitle = GlobalConstants.ConvertSystem;
        this.msgcontent = 'CableTray Size not found for the Selected System.';
        break;
      default:
        break;
    }
  }

  closeWindow() {
    this.visible = false;
    const response = this.messageHandler.sendRequest(GlobalConstants.CloseBtnClick);
    this.ngOnDestroy();
    this.close.emit();
  }

  savedata(event) {
    this.convertSystemInfo = new ConvertSystemInfo();
    this.convertSystemInfo.SystemName = this.systemName;
    this.convertSystemInfo.IsIgnoreChecked = this.isIgnore;
    this.convertSystemInfo.IsRetainChecked = this.isRetain;
    this.messageHandler.sendRequest(GlobalConstants.ApplyBtnClick, [this.convertSystemInfo]);
    this.closeWindow();
  }

  showAlert() {
    this.warningMessage =
      '<span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>';
    this.alertType = AlertType.Warning;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  getButtonContent(): void {
    if (this.componentTitle === GlobalConstants.ConvertSystem) {
      this.btnContent = GlobalConstants.Convert;
      this.componentTitle = GlobalConstants.ConvertSystem;
    } else {
      this.btnContent = GlobalConstants.Place;
      this.componentTitle = GlobalConstants.PlaceCouplings;
    }
    this.localStorageService.updateStorage(GlobalConstants.CONVERT_OPTION_TITLE, this.componentTitle);
  }

  showSysQuseAlert() {
    this.warningMessage = 'Please Select at least One System.';
    this.alertType = AlertType.Warning;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  onRetainValueChanged(event: any) {
    this.isRetain = event.detail;
    const response = this.messageHandler.sendRequest(GlobalConstants.UpdateRetainValue, [this.isRetain]);
  }
  onIgonreValueChanged(event: any) {
    this.isIgnore = event.detail;
    const response = this.messageHandler.sendRequest(GlobalConstants.UpdateRetainValue, [this.isIgnore]);
  }

  ValidateSelection() {
    this.GetDockableVariables();    
    this.localStorageService.updateStorage(GlobalConstants.CONVERTSYSTEM_RESPONSE, '');
    this.localStorageService.updateStorage(GlobalConstants.PLACECOUPLING_RESPONSE, '');
    this.localStorageService.updateStorage(GlobalConstants.MSG_TITLE, '');
    this.localStorageService.updateStorage(GlobalConstants.MSG_CONTENT, '');
    const response = this.messageHandler.sendRequest(GlobalConstants.ValidateSelection, [this.convertOptionState]);
    if (response != null) {
      this.updateResponse(response );
    }
  }

   GetDockableVariables() {
    this.convertOptionState.selectedSystem = this.dockedState?.selectedSystem;
    this.convertOptionState.cableTrayNumberText = this.dockedState?.cableTrayNumberText as SysqueNumberBoxVM[];
    this.convertOptionState.checkBoxConfigs = this.dockedState?.checkBoxConfigs as CheckBoxConfig[];
    this.convertOptionState.isCableTrayClearance = this.dockedState?.isCableTrayClearance;
    this.convertOptionState.isCableTrayClearanceNeeded = this.dockedState?.isCableTrayClearanceNeeded;
    this.convertOptionState.isHangerNeeded = this.dockedState?.isHangerNeeded;
    this.convertOptionState.onlyFittingProcess = this.dockedState?.onlyFittingProcess;
    this.convertOptionState.projectAndPanelName = this.dockedState?.projectAndPanelName as string[];
    this.convertOptionState.projectName = this.dockedState?.projectName;
    this.convertOptionState.wirefillSpec = this.dockedState?.wirefillSpec;
    this.convertOptionState.selectedCategory=this.dockedState?.selectedCategory;
  }

  updateResponse(response) {
    switch (response) {
      case ConvertOptionReturnCodes.NoSelection:
        this.componentAlertTitle = this.localStorageService.getStorage(GlobalConstants.CONVERT_OPTION_TITLE);
      this.localStorageService.updateStorage(GlobalConstants.MSG_TITLE, this.componentAlertTitle);
      this.localStorageService.updateStorage(GlobalConstants.MSG_CONTENT, 'Please Select at least one System.');
      break;
      case ConvertOptionReturnCodes.IsWireMeshAndClearance:
        this.componentAlertTitle = this.localStorageService.getStorage(GlobalConstants.CONVERT_OPTION_TITLE);
      this.localStorageService.updateStorage(GlobalConstants.MSG_TITLE, this.componentAlertTitle);
      this.localStorageService.updateStorage(GlobalConstants.MSG_CONTENT, 'Selected structure does not support.');
      break;
      default:
        this.service.onShowWindow();
      this.initializeData();
    }   
  }

  initializeData() {
    const response = this.messageHandler.sendRequest(GlobalConstants.InitializeData);
    if (response != null) {
      this.convertSystemInfo.SystemName = response.systemName;
      this.convertSystemInfo.IsIgnoreChecked = response.isIgnoreChecked;
      this.convertSystemInfo.IsRetainChecked = response.isRetainChecked;
      this.convertSystemInfo.ShowLabel = response.showLabel;
    }
    if (!this.convertSystemInfo.ShowLabel) {
      this.itemList = this.itemList.filter((x) => x != 'Conduit ID, Conduit Number, and Conduit Filter');
      this.messageHandler.sendRequest(GlobalConstants.ChangeDialogDimensions, [this.height + 10]);
      this.height = this.height - 45;
    }
  }
}
