import { ChangeDetectorRef, Component, EventEmitter, Input, Output  } from '@angular/core';
import { ImportScheduleInfo } from '../../../models/import-schedule-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
@Component({
  selector: 'sysque-import-schedule',
  templateUrl: './import-schedule.component.html',
  styleUrls: ['./import-schedule.component.scss']
})
export class ImportScheduleComponent {
  @Input() data: ImportScheduleInfo
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  selectedFileName: string;
  scheduleName: string = '';
  isImportButtonDisabled: boolean = true;
  isScheduleNameValid: boolean = true;
  warningMessage: string;
  alertType: string;
  alertHeight = 338;
  nonAlertHeight = 282;

  constructor(private cd: ChangeDetectorRef, private messageHandler: DotNetRequestMessageService) { }

  onBrowseClick() {
    const fileName = this.messageHandler.sendRequest('OnBrowseClick');
    const fileExtension = fileName.split('.').pop();
    const allowedExtensions = ['.xls', '.xlsx'];

    if (!allowedExtensions.includes(`.${fileExtension}`)) {
      // Clear the selected file name
      this.selectedFileName = '';
      // Disable the Import button
      this.validateImportButton();
      // Show a toast notification with an error message
      this.showAlert('<b>Alert</b>&nbsp Please select a valid Excel file', AlertType.Warning);
    } else {
      this.selectedFileName = fileName;
      this.validateImportButton();
      this.hideAlert();
    }
  }

  onUserInputChanged() {
    this.validateImportButton();
  }

  validateImportButton() {
    this.isScheduleNameValid = /^[a-zA-Z]/.test(this.scheduleName); 
    this.isImportButtonDisabled = !this.selectedFileName || !this.isScheduleNameValid;
    if(!this.isScheduleNameValid) {
      this.showAlert('<b>Hint</b>&nbsp Name must start with alphabetic character', AlertType.Info);
    } 
    if(this.scheduleName.trim() === '' || this.isScheduleNameValid){
      this.hideAlert();
    }
  }

  showAlert(message: string, alertType: string) {
    this.messageHandler.sendRequest('ChangeHeight', [this.alertHeight + 32]);
    this.height = this.alertHeight;
    this.warningMessage = message;
    this.alertType = alertType;
    this.cd.detectChanges();
  }

  hideAlert() {
    this.messageHandler.sendRequest('ChangeHeight', [this.nonAlertHeight + 32]);
    this.warningMessage = '';
    this.height = this.nonAlertHeight;
    this.cd.detectChanges();
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  importSchedule(){
    console.log("Before request");    
    const response = this.messageHandler.sendRequest('OnImportClick', [this.scheduleName]);
    console.log(response);
    console.log("After request");
    if (response.result === null) {
      console.log('ImportSchedule has failed');      
    } else {
      console.log('ImportSchedule worked');
    }
  }
}