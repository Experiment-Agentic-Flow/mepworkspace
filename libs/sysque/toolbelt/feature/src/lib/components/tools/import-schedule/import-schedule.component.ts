/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ImportScheduleInfo } from '../../../models/import-schedule-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ImportScheduleReturnCodes } from '../../../models/import-schedule-return-codes';
import { Observable, Subscription } from 'rxjs';
import { IImportScheduleFacade, IMPORT_SCHEDULE_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/import-schedule-facade';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

@Component({
  selector: 'sysque-import-schedule',
  templateUrl: './import-schedule.component.html',
  styleUrls: ['./import-schedule.component.scss'],
})
export class ImportScheduleComponent implements OnInit, OnDestroy {
  @Input() data: ImportScheduleInfo;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  validFileName: string;
  scheduleName: string = '';
  isImportButtonDisabled: boolean = true;
  isScheduleNameValid: boolean = true;
  warningMessage: string;
  alertType: string;
  alertHeight = 338;
  nonAlertHeight = 282;

  selectedFileName: string;
  selectedFileName$: Observable<string>;
  selectedFileNameSub: Subscription;

  constructor(@Inject(IMPORT_SCHEDULE_FACADE_TOKEN) private importScheduleFacade: IImportScheduleFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) {
  }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.selectedFileNameSub) {
      this.selectedFileNameSub.unsubscribe();
    }
  }

  onBrowseClick() {
    this.selectedFileName$ = this.importScheduleFacade.browseImportSchedule();
    this.selectedFileNameSub = this.selectedFileName$.subscribe((response) => {
      if(response === ImportScheduleReturnCodes[ImportScheduleReturnCodes.NoFileSelected]){
        return;
      }

      this.selectedFileName = response;
      const fileExtension = this.selectedFileName.split('.').pop();
      const allowedExtensions = ['.xls', '.xlsx'];

      if (!allowedExtensions.includes(`.${fileExtension}`)) {
        // Clear the selected file name
        this.validFileName = '';
        // Disable the Import button
        this.isImportButtonDisabled = true;
        // Show a toast notification with an error message
        this.showAlert('<b>Alert</b>&nbsp Please select a valid Excel file', AlertType.Warning);
      } else {
        this.validFileName = this.selectedFileName;
        this.validateImportButton();
      }
    });
  }

  onUserInputChanged() {
    this.validateImportButton();
  }

  validateImportButton() {
    this.isScheduleNameValid = /^[a-zA-Z]/.test(this.scheduleName);
    this.isImportButtonDisabled = !this.validFileName || !this.isScheduleNameValid;
    if (!this.isScheduleNameValid) {
      this.showAlert('<b>Hint</b>&nbsp Name must start with alphabetic character', AlertType.Info);
    }
    if (this.scheduleName.trim() === '' || this.isScheduleNameValid) {
      this.hideAlert();
    }
  }

  showAlert(message: string, alertType: string) {
    this.importScheduleFacade.windowResize(this.alertHeight);
    this.height = this.alertHeight;
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.importScheduleFacade.windowResize(this.nonAlertHeight);
    this.warningMessage = '';
    this.height = this.nonAlertHeight;
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  importSchedule() {
    this.importScheduleFacade.importSchedule(this.scheduleName);
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'importScheduleResult') {
      if (event.newValue === '') {
        return;
      }
      const result = JSON.parse(event.newValue);
      if (result == ImportScheduleReturnCodes.Success) {
        this.showAlert('<b>Success</b>&nbsp <b>"' + this.scheduleName + '"</b> was imported successfully', AlertType.Success);
      } else if (result == ImportScheduleReturnCodes.ExcelNotFound) {
        this.showAlert('<b>Failure</b>&nbsp Microsoft Excel application not found', AlertType.Error);
      } else if (result == ImportScheduleReturnCodes.DataNotFound) {
        this.showAlert('<b>Alert</b>&nbsp File does not contain importable data', AlertType.Warning);
      } else if (result == ImportScheduleReturnCodes.DuplicateName) {
        this.showAlert('<b>Alert</b>&nbsp <b>"' + this.scheduleName + '"</b> is already in use, please input a unique unused name', AlertType.WarningNextLine);
      } else if (result == ImportScheduleReturnCodes.GeneralError) {
        this.showAlert('<b>Alert</b>&nbsp Something went wrong, please try again', AlertType.Warning);
      }
    }
  }
}
