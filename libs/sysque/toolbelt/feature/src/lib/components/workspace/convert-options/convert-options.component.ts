import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { ConvertOptions } from '../../../models/convert-options-info';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { DotNetRequestMessageService, ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { SystemServiceService } from '../../../../../../utils/src/lib/sysque-backend/system-service.service';
import { ConvertSystemInfo } from '../../../models/convertsystemInfo';
import { PlaceCouplingReturnCodes } from '../../../models/placecoupling-return-codes';
import { PlaceCouplingReceiveController } from '../../../receive-controllers/placecoupling-request-controller';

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
  isRetain: boolean = false;
  isIgnore: boolean = false;
  alertType: string;
  showOrNotShow = false;
  showClose = false;
  btnContent: string = "";
  systemName: string = "";
  convertSystemInfo: ConvertSystemInfo;

  itemList: any[] = ["Service Type Name and Color", "Conduit ID, Conduit Number, and Conduit Filter",
    "Values of shared project parameters"]
  warningMessage: string;
  constructor(public messageHandler: DotNetRequestMessageService, public systemService: SystemServiceService,
    private readonly receiveMessageHandler: ReceiveMessageHandler) {
    this.convertSystemInfo = new ConvertSystemInfo();
    this.receiveMessageHandler.registerController(new PlaceCouplingReceiveController());
  }
  ngOnInit(): void {
    this.getButtonContent();
    this.showAlert("", "");
    debugger;
    this.systemName = this.systemService.getSystemChange();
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
    if (event.key === 'ConvertSystemResponse') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      console.log(response);
      if (response == PlaceCouplingReturnCodes.Success) {
       alert(' Conduit ID successfully applied.');
      }
      else if (response == PlaceCouplingReturnCodes.NoFittingSupport) {
        alert(' Some Fittings do not support Convert System functionality.');
      }
      else if (response == PlaceCouplingReturnCodes.NoSelection) {
        alert(' Please Select at least one FabConduit.');
      }
    }
  }

  closeWindow() {
    debugger;
    this.visible = false;
    //const response = this.messageHandler.sendRequest('CloseBtnClick');
    this.close.emit();

  }
  savedata(event) {
    debugger;
    this.convertSystemInfo = new ConvertSystemInfo();
    this.visible = false;
    this.convertSystemInfo.SystemName = this.systemName;
    this.convertSystemInfo.IsIgnoreChecked = this.isIgnore;
    this.convertSystemInfo.IsRetainChecked = this.isRetain
    const response = this.messageHandler.sendRequest('ApplyBtnClick', [this.convertSystemInfo]);
    console.log(response);
    if (response != null) {

    }
  }
  showAlert(message: string, alertType: string) {
    this.warningMessage = "<div><strong>Caution</strong><br/><div><span>To avoid loss of custom data parameters values, verify the custom project data is also in the destination system prior to conversion</span>";
    this.alertType = AlertType.WarningNextLine;
    this.showOrNotShow = true;
    this.showClose = false;
  }

  getButtonContent() {
    if (this.componentTitle == "Convert System") {
      this.btnContent = "Convert";
    }
    else {
      this.btnContent = "Place";
    }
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
    debugger;
    const response = this.messageHandler.sendRequest('InitializeData', [this.systemName]);
    console.log(response);
    if (response != null) {
      this.convertSystemInfo.SystemName = response.systemName;
      this.convertSystemInfo.IsIgnoreChecked = response.isIgnoreChecked;
      this.convertSystemInfo.IsRetainChecked = response.isRetainChecked;
      this.convertSystemInfo.ShowLabel = response.showLabel;
      
    }
    if(!this.convertSystemInfo.ShowLabel)
    {
      this.itemList= this.itemList.filter(x=>x!="Conduit ID, Conduit Number, and Conduit Filter");
      //const response = this.messageHandler.sendRequest('ChangeDialogDimensions', [this.height]);
      this.height=this.height-20;
     
    }
  }
}
