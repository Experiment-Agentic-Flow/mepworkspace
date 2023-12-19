import { Component, EventEmitter, Input, Output, OnInit, ViewChild } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { DotNetRequestMessageService, ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { SystemServiceService } from '../../../../../../utils/src/lib/sysque-backend/system-service.service';
import { ConvertSystemInfo } from '../../../models/convertsystemInfo';
import { ConvertOptionReturnCodes } from '../../../models/placecoupling-return-codes';
import { PlaceCouplingReceiveController } from '../../../receive-controllers/placecoupling-request-controller';

import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../../../constants/global-constants';
import { SystemState } from '../../../models/system-state';
import { Router } from '@angular/router';
import { DxPopupComponent } from 'devextreme-angular';
import { SysqueMsgPopupComponent } from 'libs/sysque/shared/ui/src/lib/components/sysque-msg-popup/sysque-msg-popup.component';

@Component({
  selector: 'hcworkspace-convert-options',
  templateUrl: './convert-options.component.html',
  styleUrls: ['./convert-options.component.scss'],
})
export class ConvertOptionsComponent implements OnInit {
  @Input() data: ConvertOptions;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  @ViewChild(SysqueMsgPopupComponent) alertPopup: SysqueMsgPopupComponent | undefined;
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
  dummyVisible = false;

  itemList: any[] = [
    'Service Type Name and Color',
    'Conduit ID, Conduit Number, and Conduit Filter',
    'Values of shared project parameters',
  ];
  warningMessage: string;
  constructor(
    public messageHandler: DotNetRequestMessageService,
    private localStorageService: LocalStorageService,
    private readonly receiveMessageHandler: ReceiveMessageHandler,
    private router: Router
  ) {
    this.convertSystemInfo = new ConvertSystemInfo();
    this.receiveMessageHandler.registerController(new PlaceCouplingReceiveController(localStorageService));
  }
  ngOnInit(): void {
    this.getButtonContent();
    //this.showAlert("", "");

    this.systemState = this.localStorageService.getStorage(GlobalConstants.SYSTEM_STATE);
    this.systemName = this.systemState?.selectedSystem ?? '';
    this.initializeData();
    console.log(this.systemName);
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  public handleStorageEvent(event: StorageEvent): void {
    console.log('event', event);
    debugger;
    if (event.key === 'PlaceCouplingResponse' || event.key === 'ConvertSystemResponse') {
      if (event.newValue === '') {
        return;
      } else {
        
        this.showAlertForConvertSystem(event);
      }
      console.log('savedata22');

      //for separate popup
      // if (event.key === 'PlaceCouplingResponse') {
      //   this.componentAlertTitle = 'Place Couplings';
      // } else {
      //   this.componentAlertTitle = 'Convert System';
      // }
      // this.localStorageService.updateStorage('msgTitle', this.componentAlertTitle);
      // this.localStorageService.updateStorage('msgContent', this.msgcontent);-->

     //for appshell popup
      this.localStorageService.updateStorage('msgPopUp', {title:this.componentAlertTitle,content:this.msgcontent});
      this.dummyVisible = true;
    }

    // if (event.key === 'ConvertSystemResponse') {
    //   if (event.newValue === '') {
    //     return;
    //   } else {
    //     this.showAlertForConvertSystem(event);
    //   }
    // }
   
    console.log('savedata23');
  }

  showAlertForConvertSystem(event: StorageEvent) {
    const response :keyof typeof ConvertOptionReturnCodes = JSON.parse(event.newValue);
    console.log(this.alertVisible);

    switch (response) {
      case ConvertOptionReturnCodes.Success.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
        this.msgcontent = 'Conduit ID successfully applied.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoFittingSupport.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
        this.msgcontent = 'Some Fittings do not support Convert System functionality.';
        console.log(this.msgcontent + '2');
        break;
      case ConvertOptionReturnCodes.NoSelection.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
        this.msgcontent = 'Please Select at least one FabConduit.';
        console.log(this.msgcontent + '3');
        break;
      case ConvertOptionReturnCodes.ConduitTypeRequired.toString():
        this.componentAlertTitle = 'FabConduit Type Required.';
        this.msgcontent = 'This Fab Conduit Type is not Available.';
        console.log(this.msgcontent + '3');
        break;
      case ConvertOptionReturnCodes.Success.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
       this.msgcontent = 'Successfully applied.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoFittingSupport.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
        this.msgcontent = 'Some Fittings do not support Convert System functionality.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoSelectionCt.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
        this.msgcontent = 'Please select at least one CableTray.';
        console.log(this.msgcontent + '2');
        break;
      case ConvertOptionReturnCodes.IsWireMeshAndClearance.toString():
        this.componentAlertTitle = this.componentTitle === 'Convert System' ? 'Convert System' : 'Place Couplings';
        this.msgcontent = 'Selected structure does not support.';
        console.log(this.msgcontent + '3');
        break;
      case ConvertOptionReturnCodes.CableTrayTypeRequired.toString():
        this.componentAlertTitle = 'CableTray Type Required.';
        this.msgcontent = 'This CableTray Type is not Available.';
        console.log(this.msgcontent + '4');
        break;
      case ConvertOptionReturnCodes.CableTraySizeMismatch.toString():
        this.componentAlertTitle = 'Convert System';
        this.msgcontent = 'CableTray Size not found for the Selected System.';
        console.log(this.msgcontent + '5');

        break;
      default:
        break;
    }
    
  }
  

  closeWindow() {
    this.visible = false;
    const response = this.messageHandler.sendRequest('CloseBtnClick');
    this.close.emit();
  }
  async savedata(event) {
    this.convertSystemInfo = new ConvertSystemInfo();
    debugger;
    this.convertSystemInfo.SystemName = this.systemName;
    this.convertSystemInfo.IsIgnoreChecked = this.isIgnore;
    this.convertSystemInfo.IsRetainChecked = this.isRetain;
   await this.messageHandler.sendRequest('ApplyBtnClick', [this.convertSystemInfo]);
   
    this.closeWindow();
    console.log('savedata123');

  }
  showAlert(message: string, alertType: string) {
    this.warningMessage =
      '<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>';
    this.alertType = AlertType.WarningNextLine;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  getButtonContent() {
    this.btnContent = this.componentTitle === 'Convert System' ? 'Convert' : 'Place';
  }
  okAlertClick() {
    this.alertVisible = false;
  }
  onRetainValueChanged(event: any) {
    this.isRetain = event.detail;
    const response = this.messageHandler.sendRequest('UpdateRetainValue', [this.isRetain]);
    console.log(response);
  }
  onIgonreValueChanged(event: any) {
    this.isIgnore = event.detail;
    const response = this.messageHandler.sendRequest('UpdateIsIgnoreValue', [this.isIgnore]);
    console.log(response);
  }

  initializeData() {
    this.localStorageService.updateStorage('ConvertSystemResponse', '');
    this.localStorageService.updateStorage('PlaceCouplingResponse', '');
    this.localStorageService.updateStorage('msgTitle', '');
    this.localStorageService.updateStorage('msgContent', '');
    this.dummyVisible = false;
    const response = this.messageHandler.sendRequest('InitializeData', [this.systemName]);
    console.log(response);
    if (response != null) {
      this.convertSystemInfo.SystemName = response.systemName;
      this.convertSystemInfo.IsIgnoreChecked = response.isIgnoreChecked;
      this.convertSystemInfo.IsRetainChecked = response.isRetainChecked;
      this.convertSystemInfo.ShowLabel = response.showLabel;
    }
    if (!this.convertSystemInfo.ShowLabel) {
      this.itemList = this.itemList.filter((x) => x != 'Conduit ID, Conduit Number, and Conduit Filter');
      this.height = this.height - 20;
    }
  }
}
