/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { IPanelDataFacade,PANEL_DATA_FACADE_TOKEN} from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { Observable, Subscription } from 'rxjs';
import { PanelCircuitDataReturnCodes } from '../../../models/panel-circuit-data-return-codes';
import { CircuitList } from '../../../models/paneldata-info';
import { SelectedPanelDataItem } from '../../../models/selected-panel-data-item';
import { GlobalConstants } from '../../../constants/global-constants';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ApplyPanelDataReceiveController } from '../../../receive-controllers/apply-paneldata-receive-controller';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { LocalStorageService } from '../../../../../../utils/src/lib/local-storage/local-storage.service';
import { DxSelectBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'sysque-apply-panel-data',
  templateUrl: './apply-panel-data.component.html',
  styleUrls: ['./apply-panel-data.component.scss'],
})
export class ApplyPanelDataComponent implements OnInit {
  @Input() data: any;
  @Input() visible: boolean = false;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  projectList: string[];
  panelList: string[];
  circuitList: CircuitList[];
  project: string = '';
  panel: string;
  isWarning: boolean = false;
  project$: Observable<string[]>;
  panel$: Observable<string[]>;
  circuit$: Observable<CircuitList[]>;
  validSelection$: Observable<any>;
  validSelectionSubscription: Subscription;
  projectSubscription: Subscription;
  panelSubscription: Subscription;
  circuitSubscription: Subscription;
  isValid: boolean = false;
  isApplyButtonDisabled: boolean = true;
  checkCircuits: string[] = [];
  projectIndex: number = 0;
  panelIndex: number = 0;
  isShowWindow: boolean = false;
  selectedItem: SelectedPanelDataItem;
  selectedCircuits: CircuitList[] = [];
  warningMessage: string;
  alertType: string;
  showDismissBtn: boolean = true;
  isDropDownOpened: boolean = false;
  @ViewChild('panelSelectBoxRef', { static: false }) selectBox: DxSelectBoxComponent;
  constructor(
    @Inject(PANEL_DATA_FACADE_TOKEN) private panelDataFacade: IPanelDataFacade,
    private readonly receiveMessageHandler: ReceiveMessageHandler,
    private localStorageService: LocalStorageService
  ) {
    this.receiveMessageHandler.registerController(new ApplyPanelDataReceiveController(this.localStorageService));
  }

  ngOnInit(): void {
    this.panelDataFacade.localStorageUpdate(GlobalConstants.PANEL_DATA_RESPONSE, '');
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_TITLE, '');
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_CONTENT, '');
    this.validateApplySelection();
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.isValid) {
      this.initializeProjectData();
      this.handleProjectList();
      this.panelDataFacade.showWindow();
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
      this.project = this.projectList[0];
      this.removeProjectFromList();
      this.getPanelData(true);
    } else {
      this.resetPanelData();
    }
  }

  private isProjectNameValid(): boolean {
    const projectName = this.projectList[0];
    return this.projectList.length > 0 && projectName && projectName !== '' && projectName !== '--Select--';
  }

  private removeProjectFromList(): void {
    const projectIndex = this.projectList.findIndex((project) => project === this.project);
    this.projectList.splice(projectIndex, 2);
    this.projectIndex = this.projectList.findIndex((project) => project === this.project);
  }

  private resetPanelData(): void {
    this.projectList.splice(0, 1);
    this.projectIndex = -1;
    this.panelList = [];
    this.panelIndex = -1;
  }

  handleStorageEvent(event: StorageEvent): void {
    if (event.key === GlobalConstants.PANEL_DATA_RESPONSE) {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response == PanelCircuitDataReturnCodes.NoSelection) {
        this.showSysqueAlert(GlobalConstants.SelectFittingToApply, AlertType.Warning);
      } else if (response == PanelCircuitDataReturnCodes.Success) {
        this.showDismissBtn = false;
        this.showSysqueAlert(GlobalConstants.SelectApplyPanelSuccessfully, AlertType.Success);
        this.isApplyButtonDisabled = true;
        setTimeout(() => {
          this.closeWindow();
        }, 2000);
      }
    }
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
    if (!this.checkCircuits.includes(circuitName)) {
      this.checkCircuits.push(circuitName);
      this.isApplyButtonDisabled = false;
    }
  }

  removeCircuit(circuitName: string): void {
    const circuitIndex = this.checkCircuits.indexOf(circuitName);
    if (circuitIndex !== -1) {
      this.checkCircuits.splice(circuitIndex, 1);
    }
    if (this.checkCircuits.length === 0) {
      this.isApplyButtonDisabled = true;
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
    this.project = event.value;
    this.getPanelData(false);
    this.panel = '';
    this.panelIndex = -1;
    this.checkCircuits = [];
    this.isWarning = false;
    this.isApplyButtonDisabled = true;
    this.resetDropDown();
  }

  resetDropDown(): void {
    if (this.selectBox.instance.option('isDirty')) {
      this.selectBox.instance.option('isDirty', false);
      if (!this.panel) {
        this.selectBox.instance.reset();
      }
      this.selectBox.instance.close();
    }
    if (this.isDropDownOpened) {
      this.selectBox.instance.close();
    }
  }
  onProjectOpened(): void {
    this.resetDropDown();
  }

  onPanelOpened(): void {
    this.isDropDownOpened = true;
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value;
    this.checkCircuits = [];
    this.isApplyButtonDisabled = true;
    this.isWarning = false;
    if (this.panel != undefined || this.panel != null) {
      this.getCircuitData();
      this.windowResize(450);
    }
    this.selectBox.instance.option('isDirty', true);
  }

  getPanelData(initialize: boolean): void {
    this.panel = '';
    this.fetchPanelData(this.project, initialize);

    if (this.isPanelNameValid() && initialize) {
      this.setActivePanel();
      this.removeActivePanelFromList();
      this.getCircuitData();
    } else {
      this.panelList.splice(0, 1);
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
    const panelName = this.panelList[0];
    return panelName && panelName !== '';
  }

  private setActivePanel(): void {
    this.panel = this.panelList[0];
  }

  private removeActivePanelFromList(): void {
    const panelIndex = this.panelList.findIndex((panel) => panel === this.panel);
    this.panelList.splice(panelIndex, 2);
    this.panelIndex = this.panelList.findIndex((panel) => panel === this.panel);
  }

  getCircuitData(): void {
    this.isWarning = false;
    if (this.isProjectAndPanelValid()) {
      this.fetchCircuitData();
      this.updateCircuitCheckAndButtonStatus();
    }
  }

  private isProjectAndPanelValid(): boolean {
    return this.project !== '' && this.panel !== '';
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
      this.checkCircuits.push(...selectedCircuits.map((y) => y.circuitName.toString()));
      this.isApplyButtonDisabled = false;
    }
  }

  saveData(): void {
    this.populateSelectedCircuits();
    this.prepareSelectedItem();
    this.applyPanelData();
  }

  private populateSelectedCircuits(): void {
    this.checkCircuits.forEach((circuit) => {
      circuit = circuit.trim();
      this.selectedCircuits.push({ circuitName: circuit, isSelected: true });
    });
  }

  private prepareSelectedItem(): void {
    this.selectedItem = {
      selectedProjectName: this.project,
      selectedPanelName: this.panel,
      selectedCircuitLists: this.selectedCircuits,
      selectedSystemName: '',
      selectedCategory: '',
      selectedWireFillSpec: '',
    };
  }

  private applyPanelData(): void {
    if (this.selectedCircuits.length > 0) {
      this.panelDataFacade.applyPanelData(this.selectedItem);
    }
  }

  validateApplySelection(): void {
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

  showAlert(response: string): void {
    let componentAlertTitle = '';
    let msgContent = '';
    switch (JSON.parse(response)) {
      case PanelCircuitDataReturnCodes.NoSelection:
        componentAlertTitle = GlobalConstants.SelectApplyPanelSelectionRequired;
        msgContent = GlobalConstants.SelectApplyPanelSelectionStructure;
        break;
      case PanelCircuitDataReturnCodes.SelectionMismatch:
        componentAlertTitle = GlobalConstants.SelectApplyPanelSelectionMismatch;
        msgContent = GlobalConstants.SelectApplyPanelSelectConduit;
        break;
      default:
        break;
    }
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_TITLE, componentAlertTitle);
    this.panelDataFacade.localStorageUpdate(GlobalConstants.MSG_CONTENT, msgContent);
  }
}
