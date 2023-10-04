import { Component, OnInit, EventEmitter, Input, Output  } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { ImportScheduleInfo } from '../../models/import-schedule-model';

@Component({
  selector: 'sysque-import-schedule',
  templateUrl: './import-schedule.component.html',
  styleUrls: ['./import-schedule.component.scss']
})
export class ImportScheduleComponent implements OnInit {
  @Input() data: ImportScheduleInfo
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  selectedFileName: string;
  scheduleName: string = '';
  isImportButtonDisabled: boolean = true;
  warningMessage: string;
  alertHeight = 350;
  nonAlertHeight = 298;

  constructor(private messageHandler: DotNetRequestMessageService) 
  {
    this.applicationTitle = '';
    this.componentTitle = 'Import Schedule';
    this.width = 493;
    this.height = this.nonAlertHeight;
    this.visible = true;
    this.dragEnabled = true;
    this.hideOnOutsideClick = false;
    this.showCloseButton = true;
  }

  ngOnInit() {}

  onFileSelected(event: any) {
    const allowedExtensions = ['.xls', '.xlsx'];
    const file = event.value[0];
    const fileExtension = file.name.split('.').pop();

    if (!allowedExtensions.includes(`.${fileExtension}`)) {
      // Clear the selected file name
      this.selectedFileName = '';
      // Disable the Import button
      this.validateImportButton();
      // Show a toast notification with an error message
      this.showAlert();
    } else {
      this.selectedFileName = file.name;
      this.validateImportButton();
      this.hideAlert();
    }
  }

  onUserInputChanged() {
    this.validateImportButton();
  }

  validateImportButton() {
    this.isImportButtonDisabled = !this.selectedFileName || !/^[a-zA-Z]/.test(this.scheduleName);
  }

  showAlert() {
    this.warningMessage = 'Alert Please select a valid Excel file';
    this.height = this.alertHeight;
  }

  hideAlert() {
    this.warningMessage = '';
    this.height = this.nonAlertHeight;
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  importSchedule(){
    console.log('importSchedule');
    // const requestResponse = this.messageHandler.sendRequest('OnImportScheduleCommand', [this.selectedFileName, this.scheduleName]);
  }
}