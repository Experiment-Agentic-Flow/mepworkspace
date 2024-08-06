/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { ConfigurationLocationInfo } from '../../../models/configuration-location-model';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ConfigurationLocationApplyReturnCodes, ConfigurationLocationReturnCodes } from '../../../models/configuration-location-return-codes';
import { EMPTY, Subject } from 'rxjs';
import { skip, switchMap, take, takeUntil } from 'rxjs/operators';
import {
  CONFIGURATION_LOCATION_FACADE_TOKEN,
  IConfigurationLocationFacade,
} from '../../../../../../data-access/src/lib/domain/facades-models/change-configuration-location-facade';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';
import { GlobalConstants } from '../../../constants/global-constants';
import { SystemInfo } from '../../../../../../data-access/src/lib/domain/system-info';
import { SysQueStateService } from '../../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';

@Component({
  selector: 'sysque-configuration-location',
  templateUrl: './configuration-location.component.html',
  styleUrls: ['./configuration-location.component.scss'],
})
export class ConfigurationLocationComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  public data: ConfigurationLocationInfo = {
    pathLabel: '',
    applyName: '',
    revertName: '',
    linkProject: '',
  };
  public componentTitle = '';
  public linkProject = false;
  public warningMessage: string;
  public alertType: string;
  public alertName: string;
  public alertHeight = 350;
  public nonAlertHeight = 300;
  public showOrNotShow: boolean = false;
  public folderName: string = '';
  public dockedState = new SysqueElectricalState();

  private unsubscribe$ = new Subject<void>();
  private readonly closed$ = new Subject<void>();
  private shouldShowMessageLinkedProject = false;

  constructor(
    @Inject(CONFIGURATION_LOCATION_FACADE_TOKEN) private configurationLocationFacade: IConfigurationLocationFacade, 
    private sysqueStateService: SysQueStateService, private acrylicSurfaceService: AcrylicSurfaceService
  ) {}

  public ngOnInit(): void {
    this.data.pathLabel = GlobalConstants.PathLabel;
    this.data.applyName = GlobalConstants.ApplyButton;
    this.data.revertName = GlobalConstants.RevertButton;
    this.componentTitle = GlobalConstants.ConfigurationLocationDialogName;
    this.data.linkProject = GlobalConstants.LinkProject;
    const result = this.configurationLocationFacade.getFolderPath();
    result.pipe(take(1)).subscribe((response) => {
      this.folderName = response.path;
      this.linkProject = response.isLinkedProject;
    });

    // Set initial state for sysqueStateService
    this.sysqueStateService.setElectricalState(this.configurationLocationFacade.getDockedState());
    this.sysqueStateService.electricalState$.pipe(takeUntil(this.closed$)).subscribe((state) => {
      this.dockedState = state;
    });
  }

  public ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.closed$.next();
    this.closed$.complete();
  }

  public linkConfigurationToProject(isChecked: boolean) {
    this.linkProject = isChecked;
    if (this.linkProject === true) {
      this.configurationLocationFacade.setTetheredConfiguration(this.folderName);
    }
  }

  closeWindow() {
    if(this.shouldShowMessageLinkedProject){
      this.configurationLocationFacade.updateLocalStorage(GlobalConstants.SHOW_LINKED_PROJECT_MESSAGE, true);
    }
    const response = this.configurationLocationFacade.closeWindow();
    if (response) {
      this.close.emit();
      this.acrylicSurfaceService.hide();
    }
  }

  public onFileSelected() {
    this.configurationLocationFacade
      .getNewFolderPath()
      .pipe(skip(1), take(1))
      .subscribe((response) => {
        this.alertName = 'Failure';
        switch (response[1]) {
          case ConfigurationLocationReturnCodes.DirectoryNotFound: {
            this.showAlert('Directory does not exist.', AlertType.Warning);
            break;
          }
          case ConfigurationLocationReturnCodes.DirectoryNoPermission: {
            this.showAlert('Directory requires administrative privileges', AlertType.Warning);
            break;
          }
          case ConfigurationLocationReturnCodes.Success: {
            if (response[0] != '') {
              this.folderName = response[0];
            }
            break;
          }
        }
      });
    this.configurationLocationFacade.folderSelection();
  }

  public onDismissClick() {
    this.configurationLocationFacade.windowResize(this.nonAlertHeight);
    this.showOrNotShow = false;
    this.warningMessage = '';
  }

  public onRevertClick() {
    this.linkProject = false;
    this.configurationLocationFacade.revertConfigurationLocation().pipe(take(1)).subscribe(lastSavedConfigurationPath => {
      this.folderName = lastSavedConfigurationPath;
    })
  }

  public onApplyClick() {
    this.configurationLocationFacade.verifyDirectory(this.folderName).pipe(
      take(1),
      switchMap(verifiedPath => {
        this.alertName = 'Failure';
        switch (verifiedPath) { 
          case ConfigurationLocationReturnCodes.DirectoryNotFound:
            this.showAlert('Directory does not exist.', AlertType.Warning);
            return EMPTY; 
          case ConfigurationLocationReturnCodes.DirectoryNoPermission:
            this.showAlert('Directory requires administrative privileges', AlertType.Warning);
            return EMPTY;
          case ConfigurationLocationReturnCodes.Success:
            return this.configurationLocationFacade.applyNewConfigurationLocation(this.folderName, this.linkProject).pipe(take(1));
          default:
            return EMPTY; 
        }
      })
    ).subscribe(response => {
      if (response.item1 === ConfigurationLocationApplyReturnCodes.SuccessLinkedProject) {
        this.shouldShowMessageLinkedProject = true;
      }
      this.updateDockState(response.item2);
      this.closeWindow();
    });
  }

  public showAlert(messageAlert: string, alertType: string) {
    this.configurationLocationFacade.windowResize(this.alertHeight);
    this.showOrNotShow = true;
    this.warningMessage = messageAlert;
    this.alertType = alertType;
  }

  private updateDockState(systemInfo: SystemInfo[]) {
    this.dockedState.selectedSystem = '';
    this.dockedState.systemList = systemInfo;
    this.dockedState.categoryList = [];
    this.dockedState.selectedCategory = '';
    this.dockedState.projectAndPanelName = [];
    this.dockedState.showAddFittingBtn = false;
    this.dockedState.projectName = '';
    this.configurationLocationFacade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, this.dockedState);
  }
}
