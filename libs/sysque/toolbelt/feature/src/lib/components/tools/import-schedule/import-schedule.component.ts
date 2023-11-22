import { ChangeDetectorRef, Component, EventEmitter, Input, Output  } from '@angular/core';
import { ImportScheduleInfo } from '../../../models/import-schedule-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { ImportScheduleReturnCodes } from '../../../models/import-schedule-return-codes';
import { ImportScheduleReceiveController } from './import-schedule-receive-controller';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';

@Component({
  selector: 'sysque-import-schedule',
  templateUrl: './import-schedule.component.html',
  styleUrls: ['./import-schedule.component.scss']
})
export class ImportScheduleComponent {
  @Input() data: ImportScheduleInfo;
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

  constructor(private cd: ChangeDetectorRef, private messageHandler: DotNetRequestMessageService, private readonly receiveMessageService: ReceiveMessageHandler) 
  { 
    this.receiveMessageService.registerController(new ImportScheduleReceiveController());
  }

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
    this.messageHandler.sendRequest('ChangeHeight', [this.alertHeight]);
    this.height = this.alertHeight;
    this.warningMessage = message;
    this.alertType = alertType;
    this.cd.detectChanges();
  }

  hideAlert() {
    this.messageHandler.sendRequest('ChangeHeight', [this.nonAlertHeight]);
    this.warningMessage = '';
    this.height = this.nonAlertHeight;
    this.cd.detectChanges();
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  importSchedule(){ 
    const response = this.messageHandler.sendRequest('OnImportClick', [this.scheduleName]);
    if(response == ImportScheduleReturnCodes.Success){
      this.showAlert('<b>Success</b>&nbsp <b>"' + this.scheduleName + '"</b> was imported successfully', AlertType.Success);
    } else if(response == ImportScheduleReturnCodes.ExcelNotFound){
      this.showAlert('<b>Failure</b>&nbsp Microsoft Excel application not found', AlertType.Error);
    } else if(response == ImportScheduleReturnCodes.DataNotFound){
      this.showAlert('<b>Alert</b>&nbsp File does not contain importable data', AlertType.Warning);
    } else if(response == ImportScheduleReturnCodes.DuplicateName){
      this.showAlert('<b>Alert</b>&nbsp <b>"' + this.scheduleName + '"</b> is already in use, please input a unique unused name', AlertType.Warning);
    } else if(response == ImportScheduleReturnCodes.GeneralError){
      this.showAlert('<b>Alert</b>&nbsp Something went wrong, please try again', AlertType.Warning);
    }
  }
}
