/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import {
  IPanelDataFacade,
  PANEL_DATA_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { Observable, Subscription } from 'rxjs';
import { PanelCircuitDataReturnCodes } from '../../../models/panelcircuitdata-return-codes';
import { CircuitList, PanelList, ProjectList } from '../../../models/paneldata-info';
import { LocalStorageService } from 'libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SelectedPanelDataItems } from '../../../models/selected-panelData-items';
import { select } from '@ngrx/store';
import { GlobalConstants } from '../../../constants/global-constants';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';

@Component({
  selector: 'sysque-apply-panel-data',
  templateUrl: './apply-panel-data.component.html',
  styleUrls: ['./apply-panel-data.component.scss'],
})
export class ApplyPanelDataComponent implements OnInit {
  @Input() data: any;
  @Input() visible: boolean=false;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  projectList: ProjectList[];
  panelList: PanelList[];
  circuitList: CircuitList[];
  project: string = '';
  panel: string;
  isSuccess: boolean = false;
  isWarning: boolean = false;
  isError: boolean = false;
  project$: Observable<ProjectList[]>;
  panel$: Observable<PanelList[]>;
  circuit$: Observable<CircuitList[]>;
  validSelection$: Observable<any>;
  validSelectionSubscription: Subscription;
  projectSubscription: Subscription;
  panelSubscription: Subscription;
  circuitSubscription: Subscription;
  isValid: boolean = false;
  isApplyButtonDisabled: boolean = true;
  circuitCheck: string[] = [];
  projectIndex: number = 0;
  panelIndex: number = 0;
  componentAlertTitle: string = '';
  msgcontent: string = '';
  isShoiwWindow: boolean = false;
  selectedItem: SelectedPanelDataItems;
  selectedCircuit: CircuitList[] = [];
  warningMessage: string;
  alertType: string;
  showDismissBtn: boolean = true;

  constructor(
    @Inject(PANEL_DATA_FACADE_TOKEN) private panelDataFacade: IPanelDataFacade,
    @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade
  ) {}

  ngOnInit(): void {
    this.panelDataFacade.localStorageUpdate(GlobalConstants.PANEL_DATA_RESPONSE, '');
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_TITLE, '');
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_CONTENT, '');
    this.validateApplySelection();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.isValid) {
      this.initializeProjectData();
      this.handleProjectList();
      this.handleShowWindow();
    }
  }
  private initializeProjectData(): void {
    this.project$ = this.panelDataFacade.initializeProjectData();
    this.projectSubscription = this.project$.subscribe((response) => {
      this.projectList = response;
    });
  }

  private handleProjectList(): void {
    if (this.isProjectNameValid()) {
      this.project = this.projectList[0].project_Name;
      this.removeProjectFromList();
      this.getPanelData(true);
    } else {
      this.resetPanelData();
    }
  }

  private isProjectNameValid(): boolean {
    const projectName = this.projectList[0]?.project_Name;
    return this.projectList.length > 0 && projectName && projectName !== '' && projectName !== '--Select--';
  }

  private removeProjectFromList(): void {
    const projectIndex = this.projectList.findIndex((project) => project.project_Name === this.project);
    this.projectList.splice(projectIndex, 1);
    this.projectIndex = this.projectList.findIndex((project) => project.project_Name === this.project);
  }

  private resetPanelData(): void {
    this.projectIndex = 0;
    this.panelList = [];
    this.panelIndex = 0;
  }

  private handleShowWindow(): void {
    if (!this.isShoiwWindow) {
      this.isShoiwWindow = this.toolbeltFacade.showWindow();
    }
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === GlobalConstants.PANEL_DATA_RESPONSE) {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == PanelCircuitDataReturnCodes.Error) {
        this.showSysqueAlert(
          'Connection to the internet is not detected and is required.Please Connect to the internet and Try Again.',
          AlertType.Error
        );
      } else if (response == PanelCircuitDataReturnCodes.NoSelection) {
        this.showSysqueAlert('Please Select Fittings to Apply Panel/Circuit Data.', AlertType.Warning);
      }
      else if (response == PanelCircuitDataReturnCodes.Success) {
        this.showSuccessAlert();
      }
    }
  }
   showSuccessAlert() {
    this.showDismissBtn = false;
    this.showSysqueAlert('Panel/Circuit Data successfully applied.', AlertType.Success);
    setTimeout(() => {
      this.closeWindow();
    }, 4000);
  }

  ngOnDestroy(): void {
    if (this.validSelectionSubscription) {
      this.validSelectionSubscription.unsubscribe();
    }
    if (this.projectSubscription) {
      this.projectSubscription.unsubscribe();
    }
    if (this.panelSubscription) {
      this.panelSubscription.unsubscribe();
    }
    if (this.circuitSubscription) {
      this.circuitSubscription.unsubscribe();
    }
  }

  onValueChanged(event: any, circuitItemChecked: any) {
    const circuitName = circuitItemChecked.circuitName;
    if (event.detail) {
      this.addCircuitIfNotPresent(circuitName);
    } else {
      this.removeCircuit(circuitName);
    }
  }

  showSysqueAlert(message: string, alertType: string) {
    this.windowResize(500);
    this.warningMessage = message;
    this.alertType = alertType;
  }

  onDismissClick() {
    this.windowResize(450);
    this.warningMessage = '';
  }

  addCircuitIfNotPresent(circuitName: string) {
    if (!this.circuitCheck.includes(circuitName)) {
      this.circuitCheck.push(circuitName);
      this.isApplyButtonDisabled = false;
    }
  }

  removeCircuit(circuitName: string) {
    const circuitIndex = this.circuitCheck.indexOf(circuitName);
    if (circuitIndex !== -1) {
      this.circuitCheck.splice(circuitIndex, 1);
    }
  }

  closeWindow() {
    this.visible = false;
    this.panelDataFacade.closeWindow();
    this.close.emit();
  }

  windowResize(alertHeight: number) {
    this.panelDataFacade.windowResize(alertHeight);
    this.height = alertHeight;
  }

  onProjectValueChanged(event: any) {
    this.project = event.value.projectName;
    this.panel = '';
    this.panelIndex = 0;
    this.circuitCheck = [];
    this.isWarning = false;
    this.getPanelData(false);
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value.panelName;
    this.circuitCheck = [];
    this.isWarning = false;
    if (this.panel != '--Select--' || this.panel == undefined || this.panel == null) {
      this.getCircuitData();
      this.windowResize(450);
    }
  }

  getPanelData(initialize: boolean) {
    this.panel = '';
    this.fetchPanelData(this.project, initialize);

    if (this.isPanelNameValid() && initialize) {
      this.setActivePanel();
      this.removeActivePanelFromList();
      this.getCircuitData();
    } else {
      this.circuitList = [];
    }
  }

  private fetchPanelData(project: string, initialize: boolean) {
    this.panel$ = this.panelDataFacade.getPanelData(project, initialize);
    this.panelSubscription = this.panel$.subscribe((response) => {
      this.panelList = response;
    });
  }

  private isPanelNameValid(): boolean {
    const panelName = this.panelList[0]?.panelName;
    return panelName && panelName !== '' && panelName !== '--Select--';
  }

  private setActivePanel(): void {
    this.panel = this.panelList[0].panelName;
  }

  private removeActivePanelFromList(): void {
    const panelIndex = this.panelList.findIndex((panel) => panel.panelName === this.panel);
    this.panelList.splice(panelIndex, 1);
    this.panelIndex = this.panelList.findIndex((panel) => panel.panelName === this.panel);
  }

  getCircuitData() {
    this.isWarning = false;
    if (this.isProjectAndPanelValid()) {
      this.fetchCircuitData();
      this.updateCircuitCheckAndButtonStatus();
    }
  }

  private isProjectAndPanelValid(): boolean {
    return this.project !== '' && this.panel !== '' && this.project !== '--Select--' && this.panel !== '--Select--';
  }

  async fetchCircuitData() {
    this.circuit$ = this.panelDataFacade.getCircuitData(this.project, this.panel);
    this.circuitSubscription = this.circuit$.subscribe((response) => {
      this.circuitList = response;
    });
  }

  updateCircuitCheckAndButtonStatus() {
    const selectedCircuits = this.circuitList.filter((x) => x.isSelected);
    if (selectedCircuits.length > 0) {
      this.circuitCheck.push(...selectedCircuits.map((y) => y.circuitName.toString()));
      this.isApplyButtonDisabled = false;
    }
  }

  saveData() {
    this.handleWarning();
    this.populateSelectedCircuits();
    this.prepareSelectedItem();
    this.applyPanelData();
  }

  private handleWarning() {
    if (this.circuitCheck.length === 0) {
      this.isWarning = true;
      this.showSysqueAlert('Please Select Fittings to Apply Panel/Circuit Data.', AlertType.Warning);
    } else {
      this.isWarning = false;
      this.windowResize(450);
    }
  }

  private populateSelectedCircuits() {
    this.circuitCheck.forEach((circuit) => {
      circuit = circuit.trim();
      this.selectedCircuit.push({ circuitName: circuit, isSelected: true });
    });
  }

  private prepareSelectedItem() {
    this.selectedItem = {
      selectedProjectName: this.project,
      selectedPanelName: this.panel,
      selectedCircuitLists: this.selectedCircuit,
    };
  }

  private applyPanelData() {
    if(this.selectedCircuit.length > 0)
    {
    this.panelDataFacade.applyPanelData(this.selectedItem);
    }
  }

  validateApplySelection() {
    this.validSelection$ = this.panelDataFacade.validateSelection();
    this.validSelectionSubscription = this.validSelection$.subscribe((response: string) => {
      if (response == PanelCircuitDataReturnCodes.ValidSelection.toString()) {
        this.visible = true;
        this.isValid = true;
      } else if (response == PanelCircuitDataReturnCodes.SelectionMismatch.toString()) {
        this.isValid = false;
        this.visible = false;
        this.showAlert(response);
      } else if (response == PanelCircuitDataReturnCodes.NoSelection.toString()) {
        this.visible = false;
        this.isValid = false;
        this.showAlert(response);
      }
    });
  }

  showAlert(response: string) {
    switch (JSON.parse(response)) {
      case PanelCircuitDataReturnCodes.NoSelection:
        this.componentAlertTitle = 'Structure Selection Required...';
        this.msgcontent = 'Please Select Some Structure.';
        break;
      case PanelCircuitDataReturnCodes.SelectionMismatch:
        this.componentAlertTitle = 'Selection Mismatch...';
        this.msgcontent = 'Please Select Conduits..and Try Again.';
        break;
      default:
        break;
    }
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_TITLE, this.componentAlertTitle);
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_CONTENT, this.msgcontent);
  }
}
