import { Component, OnInit, EventEmitter, Input, Output} from '@angular/core';
import { SystemOptions } from '../models/system-options';
import { SystemCategories } from '../models/system-categories';
import { AlertType } from '../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-system-options',
  templateUrl: './sysque-system-options.component.html',
  styleUrls: ['./sysque-system-options.component.scss'],
})

export class SysqueSystemOptionsComponent {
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
  alertMessage: string;
  alertType: string;
  alertHeight = 385;
  nonAlertHeight = 331;
  showOrNotShow = false;
  showClose = false;
  selectedCategory: string;

  onUserInputChanged() {
    this.validateCreateButton();
  }

  getSelectedVal(event: any) {
    this.selectedCategory = event.value.text;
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

  onDismissClick(event: any){
    if(event)
    {
      this.height = this.nonAlertHeight;
    }
  }

  showAlert() {   
    this.showOrNotShow = true;
    this.height = this.alertHeight;
    this.showAlertInput();
  }

  showAlertInput() {
    this.showClose = false;
    this.alertType = AlertType.Info;
    this.alertMessage =  "<strong>Hint</strong>" + "  " + "Name must start with alphabetic character";
  }

  showAlertSelection() {
    this.showAlert();    
    this.showClose = true;
    this.alertType = AlertType.Warning;
    this.alertMessage = "<strong>Failure</strong>" + "  " + "Please select System Type";
  }

  hideAlert() {
    this.showOrNotShow = false;
    this.showClose = false;
    this.alertType = '';
    this.alertMessage = '';
    this.height = this.nonAlertHeight;
  }

  createSystem() {    
    if (typeof this.selectedCategory=='undefined' && !this.selectedCategory){
      this.showAlertSelection()
    }
    else{
      //TODO: Need to implement the logic for create system 
      this.hideAlert();
      this.closeWindow();
    }
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  categories = SystemCategories.getSystemCategories();
}
