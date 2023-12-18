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
  componentAlertTitle: string = 'FabConduit Type Required.';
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
    if (event.key === 'PlaceCouplingResponse') {
      if (event.newValue === '') {
        return;
      } else {
        this.showAlertForPlaceCoupling(event);
      }
    }

    if (event.key === 'ConvertSystemResponse') {
      if (event.newValue === '') {
        return;
      } else {
        this.showAlertForConvertSystem(event);
      }

      this.localStorageService.updateStorage('msgTitle', this.componentAlertTitle);
      this.localStorageService.updateStorage('msgContent', this.msgcontent);
    }
    //this.router.navigate(['/sysque-msg-popup']);
    console.log('savedata22');
  }

  showAlertForConvertSystem(event: StorageEvent) {
    const response = JSON.parse(event.newValue);
    console.log(this.alertVisible);

    switch (response) {
      case ConvertOptionReturnCodes.Success:
        this.alertVisible = true;
        this.msgcontent = 'Conduit ID successfully applied.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoFittingSupport:
        this.alertVisible = true;
        this.msgcontent = 'Some Fittings do not support Convert System functionality.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoSelection:
        this.alertVisible = true;
        this.msgcontent = 'Please Select at least one FabConduit.';
        console.log(this.msgcontent + '3');

        break;
      default:
        break;
    }
  }
  showAlertForPlaceCoupling(event: StorageEvent) {
    const response = JSON.parse(event.newValue);
    console.log(this.alertVisible);

    switch (response) {
      case ConvertOptionReturnCodes.Success:
        this.alertVisible = true;
        this.msgcontent = 'Conduit ID successfully applied.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoFittingSupport:
        this.alertVisible = true;
        this.msgcontent = 'Some Fittings do not support Convert System functionality.';
        console.log(this.msgcontent + '1');
        break;
      case ConvertOptionReturnCodes.NoSelection:
        this.alertVisible = true;
        this.msgcontent = 'Please Select at least one FabConduit.';
        console.log(this.msgcontent + '3');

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
  savedata(event) {
    this.convertSystemInfo = new ConvertSystemInfo();
    debugger;
    this.convertSystemInfo.SystemName = this.systemName;
    this.convertSystemInfo.IsIgnoreChecked = this.isIgnore;
    this.convertSystemInfo.IsRetainChecked = this.isRetain;
    this.messageHandler.sendRequest('ApplyBtnClick', [this.convertSystemInfo]);

    this.closeWindow();
    console.log('savedata123');
   
   
    this.alertVisible = true;
    this.dummyVisible = true;

    // this.router.navigate(['/sysque-msg-popup']);
    // console.log(this.router.url);
  }
  showAlert(message: string, alertType: string) {
    this.warningMessage =
      '<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>';
    this.alertType = AlertType.WarningNextLine;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  getButtonContent() {
    if (this.componentTitle == 'Convert System') {
      this.btnContent = 'Convert';
    } else {
      this.btnContent = 'Place';
    }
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
    localStorage.setItem('ConvertSystemResponse', '');
    localStorage.setItem('PlaceCouplingResponse', '');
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
