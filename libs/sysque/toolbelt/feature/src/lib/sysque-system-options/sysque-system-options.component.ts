import { Component, OnInit, EventEmitter, Input, Output } from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';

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
  @Input() data: SystemOptions;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  systemName: string = '';
  isCreateButtonDisabled: boolean = true;
  warningMessage: string;
  warningType: string;
  alertHeight = 385;
  nonAlertHeight = 331;
  showOrNotShow = false;

  constructor() { }

  ngOnInit() { }

  onUserInputChanged() {
    this.validateCreateButton();
  }

  validateCreateButton() {   
    this.isCreateButtonDisabled = !/^[a-zA-Z]/.test(this.systemName);    
    if(this.isCreateButtonDisabled) {    
      this.showAlert();
    }
    else{
      this.hideAlert();
    }
  }

  showAlert() {   
    this.showOrNotShow = true;
    this.warningType = 'primary';
    this.warningMessage = 'Name must start with alphabetic character.';
    this.height = this.alertHeight;
  }

  hideAlert() {
    this.showOrNotShow = false;
    this.warningType = '';
    this.warningMessage = '';
    this.height = this.nonAlertHeight;
  }

  createSystem() {
    //TODO: Need to implement the logic for create system 
    this.closeWindow()
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  categories = SystemCategories.getSystemCategories();
}
