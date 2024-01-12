/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { IPanelDataFacade, PANEL_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { Observable, Subscription } from 'rxjs';
import { PanelCircuitDataReturnCodes } from '../../../models/panelcircuitdata-return-codes';
import { CircuitList, PanelList, ProjectList } from '../../../models/paneldata-info';

@Component({
  selector: 'hcworkspace-apply-panel-data',
  templateUrl: './apply-panel-data.component.html',
  styleUrls: ['./apply-panel-data.component.scss'],
})
export class ApplyPanelDataComponent implements OnInit {
  @Input() data: any;
  @Input() visible: boolean;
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
  project: string;
  panel: string;
  isSuccess: boolean = false;
  isWarning: boolean = false;
  isError: boolean = false;
  project$: any;
  panel$: any;
  circuit$: any;
  validSelection$: Observable<any>;
  validSelectionSubscription: Subscription;
  isValid: boolean = false;
  isApplyButtonDisabled: boolean = true;
  circuitCheck: string[] = [];
  projectIndex: number = 0;
  panelIndex: number = -1;
  constructor(@Inject(PANEL_DATA_FACADE_TOKEN) private panelDataFacade: IPanelDataFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }
 
  
 

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.project$ = this.panelDataFacade.initializeProjectData();
  
    this.validateApplySelection();
    if (this.isValid) {
      this.project$ = this.panelDataFacade.initializeProjectData();
      this.project$.subscribe((response: ProjectList[]) => {
        this.projectList = response;
      });
      if (
        this.projectList.length > 0 &&
        this.projectList[0].projectName != '' &&
        this.projectList[0].projectName != '--Select--'
      ) {
        this.project = this.projectList[0].projectName;
      }

      if (this.project != undefined && this.project != null) {
        this.projectList.splice(
          this.projectList.findIndex((project) => project.projectName === this.project.toString()),
          1
        );
        this.projectIndex = this.projectList.findIndex((project) => project.projectName === this.project.toString());
      }
      this.getPanelData(true);
    }
  }
  

  onValueChanged(event: any, itemChecked: any) {
    if (event.detail && !this.circuitCheck.includes(itemChecked.circuitName)) {
      this.circuitCheck.push(itemChecked.circuitName);
      this.isApplyButtonDisabled = false;
    } else if (!event.detail) {
      this.circuitCheck.splice(this.circuitCheck.indexOf(itemChecked.circuitName), 1);
    }
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  windowResize(alertHeight: number) {
     this.panelDataFacade.windowResize(alertHeight);
     this.height = alertHeight;
  }

  onProjectValueChanged(event: any) {
    this.project = event.value.projectName;
    this.panel = '';
    this.circuit$ = [];
    this.circuitCheck = [];
    this.isWarning = false;
    this.getPanelData(false);
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value.panelName;
    this.circuitCheck = [];
    this.isWarning = false;
    this.getCircuitData();
    this.windowResize(440);
  }

  getPanelData(initialize: boolean) {
    this.panel = '';
    this.circuit$ = [];
    this.panel$ = this.panelDataFacade.getPanelData(this.project, initialize);
    this.panel$.subscribe((response) => {
      this.panelList = response;
    });

    if (
      this.panelList.length > 0 &&
      this.panelList[0].panelName != '' &&
      this.panelList[0].panelName != '--Select--' &&
      initialize
    ) {
      this.panel = this.panelList[0].panelName;
      if (this.panel != undefined && this.panel != null) {
        this.panelList.splice(
          this.panelList.findIndex((panel) => panel.panelName === this.panel.toString()),
          1
        );
        this.panelIndex = this.panelList.findIndex((panel) => panel.panelName === this.panel.toString());
      }
      console.log(this.panelIndex);
      console.log(this.panelList);
      this.getCircuitData();
    }
  }

  getCircuitData() {
    this.circuit$ = [];
    this.isWarning = false;
    if (this.project != '' && this.panel != '' && this.project != '--Select--' && this.panel != '--Select--') {
      this.circuit$ = this.panelDataFacade.getCircuitData(this.project, this.panel);
      this.circuit$.subscribe((response: CircuitList[]) => {
        this.circuitList = response;
      });
    }
    if(this.circuitList.filter((x) => x.isSelected).length > 0) {
    this.circuitCheck.push(...this.circuitList.filter((x) => x.isSelected).map((y) => y.circuitName.toString()));
    this.isApplyButtonDisabled = false;
    }
  }

  saveData() {
    if(this.circuitCheck.length == 0) {
      this.isWarning = true;
      this.windowResize(490);
    }
    console.log(this.circuitCheck);
  }

  validateApplySelection() {
    this.validSelection$ = this.panelDataFacade.validateSelection();
    this.validSelectionSubscription = this.validSelection$.subscribe((response) => {
      if (response == PanelCircuitDataReturnCodes.ValidSelection) {
        this.visible = true;
        this.isValid = true;
      } else if (response == PanelCircuitDataReturnCodes.SelectionMismatch) {
        this.isValid = false;
        this.visible = false;
      } else if (response == PanelCircuitDataReturnCodes.NoSelection) {
        this.visible = false;
        this.isValid = false;
      }
    });
  }
}
