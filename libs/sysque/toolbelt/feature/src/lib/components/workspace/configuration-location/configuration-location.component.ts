/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ConfigurationLocationReturnCodes } from '../../../models/configuration-location-return-codes';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CONFIGURATION_LOCATION_FACADE_TOKEN, IConfigurationLocationFacade } from '../../../../../../data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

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

  constructor(@Inject(CONFIGURATION_LOCATION_FACADE_TOKEN)private configurationLocationFacade: IConfigurationLocationFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) {
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.folderChange = this.configurationLocationFacade.getFolderPath();
    this.folderName = this.folderChange && this.folderChange.trim() !== '' ? this.folderChange : this.defaultLocation;
  }

  closeWindow() {
    const response = this.configurationLocationFacade.closeWindow();
    if (response) {
      this.visible = false;
      this.close.emit();
    }
  }

  onFileSelected() {
    const response = this.configurationLocationFacade.folderSelection();
    response.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      this.responseCode = response.statusCode;
      if (this.responseCode == ConfigurationLocationReturnCodes.XmlFileNotFound) {
        this.showAlert("<b>Failure</b>&nbsp Specified path doesn't contain configuration files. Please select another path.", AlertType.WarningNextLine);
      }
      else if (this.responseCode == ConfigurationLocationReturnCodes.DirectoryNotFound) {
        this.showAlert("<b>Failure</b>&nbsp Directory does not exist.", AlertType.Warning);
      }
      else if (this.responseCode == ConfigurationLocationReturnCodes.DirectoryNoPermission) {
        this.showAlert("<b>Failure</b>&nbsp Directory requires administrative privileges", AlertType.Warning);
      }
      else if (this.responseCode == ConfigurationLocationReturnCodes.Success && response.folderPath != '') {
        this.folderChange = response.folderPath;
        this.folderName = this.folderChange;
        this.isDisabledPath = false;
        this.isDisabledButton = false;
      }
    });
  }

  onDismissClick() {
    this.configurationLocationFacade.windowResize(this.nonAlertHeight);
    this.height = this.nonAlertHeight;
    this.showOrNotShow = false;
    this.warningMessage = '';
  }

  onRevertClick() {
    this.configurationLocationFacade.setFolderPath("");
    if(this.folderChange.trim() == ''){
      this.folderName = this.defaultLocation;
    }
    this.isDisabledButton = true;
    this.isDisabledPath = true;
  }

  onApplyClick() {
    this.defaultLocation = this.folderChange;
    this.configurationLocationFacade.setFolderPath(this.folderChange);
    this.configurationLocationFacade.updateSystemInfo();
    this.folderName = this.folderChange && this.folderChange.trim() !== '' ? this.folderChange : this.defaultLocation;
    this.closeWindow();
  }

  showAlert(messageAlert: string, alertType: string) {
    this.configurationLocationFacade.windowResize(this.alertHeight);
    this.showOrNotShow = true;
    this.height = this.alertHeight;
    this.warningMessage = messageAlert
    this.alertType = alertType;
  }
}
