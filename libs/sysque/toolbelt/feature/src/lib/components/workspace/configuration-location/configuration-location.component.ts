/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ConfigurationLocationReturnCodes } from '../../../models/configuration-location-return-codes';
import { Store } from '@ngrx/store';
import { GetFolderPath, UpdateSystemInfo } from '../../../+state/toolbelt.actions';
import { FolderService } from '../../../../../../utils/src/lib/sysque-folder-location/folder.service';
import { selectFolderPath } from '../../../+state/tool-belt.selector';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CallsService } from '../../../../../../utils/src/lib/backend-calls/calls-backend-service';

@Component({
  selector: 'sysque-configuration-location',
  templateUrl: './configuration-location.component.html',
  styleUrls: ['./configuration-location.component.scss'],
})
export class ConfigurationLocationComponent implements OnInit, OnDestroy {
  @Input() data: ConfigurationLocationInfo
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  isDisabledButton: boolean = true;
  isDisabledPath: boolean = true;
  responseCode: number;
  warningMessage: string;
  defaultLocation: string = "C:\\ProgramData\\BuildingData\\Support";
  alertType: string;
  alertHeight = 350;
  nonAlertHeight = 282;
  showOrNotShow: boolean = false;
  folderChange: string = "";
  folderName: string = "";
  private unsubscribe$ = new Subject<void>();

  constructor(private store: Store, private folderService: FolderService, private backendCallsService: CallsService) {
   
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit(): void {
    this.folderChange = this.folderService.getFolderChange();
    this.folderName = this.folderChange && this.folderChange.trim() !== '' ? this.folderChange : this.defaultLocation;
  }

  // get folderName(): string {
  //   return this.folderChange && this.folderChange.trim() !== '' ? this.folderChange : this.defaultLocation;
  // }

  closeWindow() {
    const response = this.backendCallsService.OnCloseWindow('OnCloseWindow');
    if (response) {
      this.visible = false;
      this.close.emit();
    }
  }

  onFileSelected() {
    this.store.dispatch(GetFolderPath());
    const response = this.store.select(selectFolderPath);
    response.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      this.responseCode = response.statusCode;
      if (this.responseCode == ConfigurationLocationReturnCodes.XmlFileNotFound) {
        this.showAlert("<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.", AlertType.WarningNextLine);
      }
      else if (this.responseCode == ConfigurationLocationReturnCodes.DirectoryNotFound) {
        this.showAlert("<b>Failure</b>&nbsp Directory does not exist.", AlertType.Warning);
      }
      else if (this.responseCode == ConfigurationLocationReturnCodes.DirrectoryNoPermission) {
        this.showAlert("<b>Failure</b>&nbsp Directory requires administrative privileges", AlertType.Warning);
      }
      else if (this.responseCode == ConfigurationLocationReturnCodes.Success) {
        this.folderChange = response.folderPath;
        this.folderName = this.folderChange;
        this.folderService.setFolderChange(this.folderChange);
        this.defaultLocation = this.folderService.getFolderChange();
        this.isDisabledPath = false;
        this.isDisabledButton = false;
      }
    });
  }

  onDismissClick() {
    this.backendCallsService.OnWindowResize('ChangeDimensions', this.nonAlertHeight);
    this.height = this.nonAlertHeight;
    this.showOrNotShow = false;
    this.warningMessage = '';
  }

  onRevertClick() {
    this.folderService.setFolderChange("");
    this.folderName = this.defaultLocation;
  }

  onApplyClick() {
    this.store.dispatch(UpdateSystemInfo());
    this.folderName = this.folderChange;
    this.closeWindow();
  }

  showAlert(messageAlert: string, alertType: string) {
    this.backendCallsService.OnWindowResize('ChangeDimensions', this.alertHeight);
    this.showOrNotShow = true;
    this.height = this.alertHeight;
    this.warningMessage = messageAlert
    this.alertType = alertType;
  }
}
