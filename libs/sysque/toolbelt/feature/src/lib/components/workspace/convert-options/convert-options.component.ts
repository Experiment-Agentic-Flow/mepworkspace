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

@Component({
  selector: 'hcworkspace-convert-options',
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
  systemState: SystemState = new SystemState();
  alertVisible: boolean = false;
  componentAlertTitle: string = '';
  msgcontent: string = '';

  itemList: any[] = [
    'Service Type Name and Color',
    'Conduit ID, Conduit Number, and Conduit Filter',
    'Values of shared project parameters',
  ];
  warningMessage: string;
  constructor(
    public messageHandler: DotNetRequestMessageService,
    public localStorageService: LocalStorageService,
    private readonly receiveMessageHandler: ReceiveMessageHandler,
    private router: Router,
    private service: BackendService
  ) {
    this.convertSystemInfo = new ConvertSystemInfo();
    this.receiveMessageHandler.registerController(new PlaceCouplingReceiveController(localStorageService));
  }
  ngOnInit(): void {
    this.service.onShowWindow();
    this.getButtonContent();
    this.systemState = this.localStorageService.getStorage(GlobalConstants.SYSTEM_STATE);
    this.systemName = this.systemState?.selectedSystem ?? '';
    this.initializeData();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  public handleStorageEvent(event: StorageEvent): void {
    debugger;
    // if (event.key === 'PlaceCouplingResponse' || event.key === 'ConvertSystemResponse') {
    //   if (JSON.parse(event.newValue) === '') {
    //     console.log("event value is",event.newValue);
    //     return;
    //   } else {
    //     console.log("event new value is",event.newValue);
    //     this.showAlertForConvertSystem(event);
    //   }
    //   this.componentAlertTitle = this.localStorageService.getStorage('convertOptionTitle');
    //   console.log("aaaaabbbb");
    //   console.log(this.componentAlertTitle);
    //   console.log(this.msgcontent);
    //   console.log("aaaaa");
    //   this.localStorageService.updateStorage('msgTitle', this.componentAlertTitle);
    //   this.localStorageService.updateStorage('msgContent', this.msgcontent);
    //  }
  }

  showAlertForConvertSystem(event: StorageEvent) {
    const response: keyof typeof ConvertOptionReturnCodes = JSON.parse(event.newValue);
    switch (response) {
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

  closeWindow() {
    this.visible = false;
    const response = this.messageHandler.sendRequest('CloseBtnClick');
    this.ngOnDestroy();
    this.close.emit();
  }
  savedata(event) {
    this.convertSystemInfo = new ConvertSystemInfo();
    this.convertSystemInfo.SystemName = this.systemName;
    this.convertSystemInfo.IsIgnoreChecked = this.isIgnore;
    this.convertSystemInfo.IsRetainChecked = this.isRetain;
    this.messageHandler.sendRequest('ApplyBtnClick', [this.convertSystemInfo]);
    this.closeWindow();
  }
  showAlert() {
    this.warningMessage =
      '<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>';
    this.alertType = AlertType.WarningNextLine;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  getButtonContent(): void {
    if (this.componentTitle === 'Convert System') {
      this.btnContent = 'Convert';
      this.componentTitle = 'Convert System';
    } else {
      this.btnContent = 'Place';
      this.componentTitle = 'Place Couplings';
    }
    this.localStorageService.updateStorage('convertOptionTitle', this.componentTitle);
  }

  onRetainValueChanged(event: any) {
    this.isRetain = event.detail;
    const response = this.messageHandler.sendRequest('UpdateRetainValue', [this.isRetain]);
  }
  onIgonreValueChanged(event: any) {
    this.isIgnore = event.detail;
    const response = this.messageHandler.sendRequest('UpdateIsIgnoreValue', [this.isIgnore]);
  }

  initializeData() {
    this.localStorageService.updateStorage('ConvertSystemResponse', '');
    this.localStorageService.updateStorage('PlaceCouplingResponse', '');
    this.localStorageService.updateStorage('msgTitle', '');
    this.localStorageService.updateStorage('msgContent', '');
    const response = this.messageHandler.sendRequest('InitializeData', [this.systemState]);
    if (response != null) {
      this.convertSystemInfo.SystemName = response.systemName;
      this.convertSystemInfo.IsIgnoreChecked = response.isIgnoreChecked;
      this.convertSystemInfo.IsRetainChecked = response.isRetainChecked;
      this.convertSystemInfo.ShowLabel = response.showLabel;
    }
    if (!this.convertSystemInfo.ShowLabel) {
      this.itemList = this.itemList.filter((x) => x != 'Conduit ID, Conduit Number, and Conduit Filter');
      this.messageHandler.sendRequest('ChangeDialogDimensions', [this.height+10]);
      this.height = this.height - 45;
    }
  }
}
