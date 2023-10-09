import { Component, OnInit, EventEmitter, Input, Output } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { SystemOptions } from '../models/system-options';

@Component({
  selector: 'sysque-system-options',
  templateUrl: './sysque-system-options.component.html',
  styleUrls: ['./sysque-system-options.component.scss'],
})

export class SysqueSystemOptionsComponent implements OnInit {
  @Input() visible: boolean;
  @Input() button: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean; 
  @Input() data : SystemOptions;  
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  systemName: string = '';
  isCreatretButtonDisabled: boolean = true;
  warningMessage: string;
  alertHeight = 350;
  nonAlertHeight = 298;

  constructor(public messageHandler: DotNetRequestMessageService) 
  {  }

  ngOnInit() { }

  /*onUserInputChanged(e:any) {
    if(e.fullName=== "text"){
      this.userInput = e.value;
      this.validateCreateButton();
    }  
  }*/  
  
  onUserInputChanged() {
    this.validateCreateButton();
  }

  validateCreateButton() {    
    this.isCreatretButtonDisabled = !/^[a-zA-Z]/.test(this.systemName);
  }

  showAlert() {
    this.warningMessage = 'Alert Please enter a valid system name.';
    this.height = this.alertHeight;
  }

  hideAlert() {
    this.warningMessage = '';
    this.height = this.nonAlertHeight;
  }

  createSystem(){
    this.showAlert();
    const requestResponse = this.messageHandler.sendRequest('OnSysqueSystemOptionsCommand', [this.systemName]);    
    this.hideAlert();
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  sysItems = 
  [
    {text:"Conduit",
     value: 1},
    {text:"FieldFabConduit",
     value: 2},
     {text:"Ladder Cable Tray",
     value: 3},
     {text:"Channel Cable Tray",
     value: 4},
     {text:"Wire Mesh Cable Tray",
     value: 5},
     {text:"Busway",
     value: 6},
     {text:"Wireway",
     value: 7}
    ];
  }
