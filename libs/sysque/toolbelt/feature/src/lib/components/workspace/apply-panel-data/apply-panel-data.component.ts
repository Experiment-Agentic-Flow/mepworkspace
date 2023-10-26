/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { PanelDataService } from 'libs/sysque/toolbelt/utils/src/lib/panel-data.service';
import { selectProjectList } from '../../../+state/panel-data-selector';
import { ApplyPanelDataState } from '../../../+state/panel-data-reducer';
import { InitializeProjectData } from '../../../+state/panel-data-actions';




@Component({
  selector: 'hcworkspace-apply-panel-data',
  templateUrl: './apply-panel-data.component.html',
  styleUrls: ['./apply-panel-data.component.scss'],
})
export class ApplyPanelDataComponent {

  @Input() data: any;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  projectkey: string = 'project';
  panelkey: string = 'panel';
  projdata: any[];
  paneldata: any[];
  circuitdata: any[];
  panelservice: PanelDataService;
  project: any;
  panel: string;
  isSuccess: boolean = false;
  isWarning: boolean = false;
  isError: boolean = false;
  project$: any;

  constructor(paneldataservice: PanelDataService,private panelstore : Store<ApplyPanelDataState>) {
    this.panelservice = paneldataservice;
    this.panelstore.dispatch(InitializeProjectData());
   this.project$= this.panelstore.select(selectProjectList)
   }

  closeWindow() {
    this.visible = false;
    this.close;
  }

  onProjectValueChanged(event) {
    this.project = event.value;
    this.panel = "";
    this.paneldata = [];
    this.circuitdata = [];
    this.height = 500;
    this.getPanelData(this.project);
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value;
    this.getCircuitData(this.project, this.panel);
  }

  getPanelData(projectName: string) {
    this.loadpaneldata();
    this.paneldata = this.paneldata.filter(x => x.project == projectName);
  }

  getCircuitData(projectName: string, panelName: string) {
    this.loadcircuitdata();
    this.circuitdata = this.circuitdata.filter(x => x.project == projectName
      && x.panel == panelName);
  }

  loadpaneldata() {
    return this.panelservice.getpaneldata().subscribe(panelList => this.paneldata = panelList)

  }

  loadcircuitdata() {
    return this.panelservice.getcircuitdata().subscribe(circuitList => this.circuitdata = circuitList)
  }
  
  savedata() {
    this.height = 550;
  }
}

