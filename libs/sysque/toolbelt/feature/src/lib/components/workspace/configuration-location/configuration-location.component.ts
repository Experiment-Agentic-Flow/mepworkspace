/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ConfigurationLocationReturnCodes } from '../../../models/configuration-location-return-codes';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {
  CONFIGURATION_LOCATION_FACADE_TOKEN,
  IConfigurationLocationFacade
} from '../../../../../../data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { GlobalConstants } from '../../../constants/global-constants';
import { Item } from '../../../../../../data-access/src/lib/domain/item';
import { SystemInfo } from '../../../../../../data-access/src/lib/domain/system-info';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';

@Component({
  selector: 'sysque-configuration-location',
  templateUrl: './configuration-location.component.html',
  styleUrls: ['./configuration-location.component.scss'],
})
export class ConfigurationLocationComponent implements OnInit, OnDestroy {
  @Input() fittingList$: Observable<Item[]>;
  @Output() close = new EventEmitter();
  public data: ConfigurationLocationInfo = {
    pathLabel : '',
    applyName : '',
    revertName : ''
  }
  public componentTitle = '';
  revertButtonClicked: boolean = false;
  systemInfo$: Observable<SystemInfo[]>;
  stateSystemInfo$: Observable<SystemInfo[]>;
  dockedState = new SysqueElectricalState();
  fittingList: Item[];
  isDisabledButton: boolean = false;
  isApplyDisabledButton: boolean = false;
  isDisabledPath: boolean = true;
  responseCode: number;
  warningMessage: string;
  defaultLocation: string = 'C:\\ProgramData\\BuildingData\\Support';
  alertType: string;
  alertName: string;
  alertHeight = 330;
  nonAlertHeight = 282;
  showOrNotShow: boolean = false;
  folderChange: string = '';
  folderName: string = '';
  private unsubscribe$ = new Subject<void>();

  constructor(
    @Inject(CONFIGURATION_LOCATION_FACADE_TOKEN) private configurationLocationFacade: IConfigurationLocationFacade,
    private acrylicSurfaceService: AcrylicSurfaceService
  ) {}

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit(): void {
    this.data.pathLabel = GlobalConstants.PathLabel;
    this.data.applyName = GlobalConstants.ApplyButton;
    this.data.revertName = GlobalConstants.RevertButton;
    this.componentTitle = GlobalConstants.ConfigurationLocationDialogName;
    this.folderChange = this.configurationLocationFacade.getFolderPath();
    this.folderName = this.folderChange && this.folderChange.trim() !== '' ? this.folderChange : this.defaultLocation;
  }

  closeWindow() {
    const response = this.configurationLocationFacade.closeWindow();
    if (response) {
      this.close.emit();
      this.acrylicSurfaceService.hide();
    }
  }

  onFileSelected() {
    const response = this.configurationLocationFacade.folderSelection();
    response.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      this.responseCode = response.statusCode;
      this.alertName = 'Failure';
      switch (this.responseCode) {
        case ConfigurationLocationReturnCodes.XmlFileNotFound: {
          this.showAlert(
            "Specified path doesn't contain configuration files. Please select another path.",
            AlertType.Warning
          );
          break;
        }
        case ConfigurationLocationReturnCodes.DirectoryNotFound: {
          this.showAlert('Directory does not exist.', AlertType.Warning);
          break;
        }
        case ConfigurationLocationReturnCodes.DirectoryNoPermission: {
          this.showAlert('Directory requires administrative privileges', AlertType.Warning);
          break;
        }
        case ConfigurationLocationReturnCodes.Success: {
          if (response.folderPath != '') {
            this.folderChange = response.folderPath;
            this.folderName = this.folderChange;
            this.isDisabledPath = false;
            if (this.folderChange === this.defaultLocation) {
              this.isDisabledButton = true;
            }
          }
          break;
        }
      }
    });
  }

  onDismissClick() {
    this.configurationLocationFacade.windowResize(this.nonAlertHeight);
    this.showOrNotShow = false;
    this.warningMessage = '';
  }

  onRevertClick() {
    this.revertButtonClicked = true;
    this.folderName = this.defaultLocation;
    this.folderChange = this.defaultLocation;
    this.isDisabledButton = true;
    this.isDisabledPath = true;
  }

  onApplyClick() {
    if (this.revertButtonClicked) {
      this.configurationLocationFacade.setFolderPath(this.defaultLocation);
      this.revertButtonClicked = false;
    } else {
      this.configurationLocationFacade.setFolderPath(this.folderChange);
    }
    this.updateDockState();
    this.folderName = this.folderChange && this.folderChange.trim() !== '' ? this.folderChange : this.defaultLocation;
    this.closeWindow();
  }

  updateDockState() {
    this.dockedState.selectedSystem = '';
    this.configurationLocationFacade.updateSystemInfo();
    const newSystems = this.configurationLocationFacade.getLocalStorage(GlobalConstants.SYSTEM_INFO);
    this.dockedState.systemList = newSystems;
    this.configurationLocationFacade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }

  showAlert(messageAlert: string, alertType: string) {
    this.isApplyDisabledButton = false;
    this.configurationLocationFacade.windowResize(this.alertHeight);
    this.showOrNotShow = true;
    this.warningMessage = messageAlert;
    this.alertType = alertType;
  }
}
