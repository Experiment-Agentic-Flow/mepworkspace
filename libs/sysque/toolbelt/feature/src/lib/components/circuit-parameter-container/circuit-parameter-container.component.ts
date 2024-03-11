//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SpecificationSettingsInfo } from '../../models/specification-settings';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { ISpecificationSettingsFacade, SPECIFICATION_SETTINGS_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/specification-settings-facade-interface';
import { SpecificationStates } from '../../models/specification-states';
import { GlobalConstants } from '../../constants/global-constants';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { ProjectRecords } from '../../models/project-records';

@Component({
  selector: 'sysque-circuit-parameter-container',
  templateUrl: './circuit-parameter-container.component.html',
  styleUrls: ['./circuit-parameter-container.component.scss'],
})

export class CircuitParameterContainerComponent implements OnInit {

  @Input() data: SpecificationSettingsInfo;
  @Input() visible: boolean;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  alertType: string;
  warningMessage: string;
  isDiscardButtonDisabled: boolean = false;
  isApplyButtonDisabled: boolean = false;
  menuState: Map<SpecificationStates, boolean> = new Map<SpecificationStates, boolean>();
  showCircuitFilter = false;
  showConduitFilter = false;
  showContainmentFilter = false;
  showPanelCircuitFilter = false;
  projects: string[] = [];

  constructor(@Inject(SPECIFICATION_SETTINGS_FACADE_TOKEN) private specFacade: ISpecificationSettingsFacade) {
    this.menuState.set(SpecificationStates.Circuits, true);
    this.menuState.set(SpecificationStates.Conduits, false);
    this.menuState.set(SpecificationStates.Containments, false);
    this.menuState.set(SpecificationStates.PanelAndCircuits, false);
    this.onClick(0);
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.storageEventListener.bind(this));
    this.specFacade.showWindow();
    this.showAlert('This is a warning message', AlertType.Warning);
    this.getProjectList();
  }

  showAlert(message: string, alertType: string) {
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.warningMessage = '';
  }

  closeWindow() {
    this.specFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }

  onClick(targetKey: number) {
    if (targetKey && [0, 1, 2, 3].includes(targetKey)) {
      this.menuState.forEach((value, key) => {
        if (key === targetKey) {
          this.menuState.set(key, true);
        } else {
          this.menuState.set(key, false);
        }
      });
    }

    switch (targetKey) {
      case 0:
        this.showCircuitFilter = true;
        this.showConduitFilter = this.showContainmentFilter = this.showPanelCircuitFilter = false;
        break;
      case 1:
        this.showConduitFilter = true;
        this.showContainmentFilter = this.showPanelCircuitFilter = this.showCircuitFilter = false;
        break;
      case 2:
        this.showContainmentFilter = true;
        this.showPanelCircuitFilter = this.showCircuitFilter = this.showConduitFilter = false;
        break;
      case 3:
        this.showPanelCircuitFilter = true;
        this.showCircuitFilter = this.showConduitFilter = this.showContainmentFilter = false;
        break;
    }
  }

  getProjectList() {
    this.projects = [];
    this.specFacade.getProjectsList().subscribe((projectList: ProjectRecords[]) => {
      console.log('projectList', projectList);
      projectList.forEach((project) => {
        this.projects.push(project.project_Name);
      });
    });
  }

  onAddProject() {
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig, GlobalConstants.ADD_NEW_PROJECT_DIALOG);
    this.specFacade.onAddProjectClick(sysquePopupConfig.width, sysquePopupConfig.height);
  }

  storageEventListener(event: StorageEvent){
    if(event && event.key === GlobalConstants.PROJECT_CREATION_SUCCESS){
      this.getProjectList();
      this.specFacade.updateProjectList();
    }
  }
}

// This is just for UI purpose
export class Customer {
  ID: number;

  CompanyName: string;

  Address: string;

  City: string;

  State: string;

  Zipcode: number;

  Phone: string;

  Fax: string;
}

