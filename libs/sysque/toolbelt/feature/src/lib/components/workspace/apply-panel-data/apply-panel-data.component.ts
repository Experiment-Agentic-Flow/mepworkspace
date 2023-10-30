/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { PanelDataService } from 'libs/sysque/toolbelt/utils/src/lib/panel-data.service';
import { selectCircuitList, selectPanelList, selectProjectList } from '../../../+state/panel-data-selector';
import { ApplyPanelDataState } from '../../../+state/panel-data-reducer';
import { InitializeCircuitData, InitializePanelData, InitializeProjectData } from '../../../+state/panel-data-actions';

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
  projectkey: string = 'project';
  panelkey: string = 'panel';
  panelservice: PanelDataService;
  project: any;
  panel: string;
  isSuccess: boolean = false;
  isWarning: boolean = false;
  isError: boolean = false;
  project$: any;
  panel$: any;
  circuit$: any;

  constructor(private panelstore: Store<ApplyPanelDataState>) {
   
  }
  ngOnInit(): void {
    this.panelstore.dispatch(InitializeProjectData());
    this.project$ = this.panelstore.select(selectProjectList);
  }

  closeWindow() {
    this.visible = false;
    this.close;
  }

  onProjectValueChanged(event) {
    this.project = event.value;
    this.panel = '';
    this.height = 500;
    this.getPanelData();
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value;
    this.getCircuitData();
  }

  getPanelData() {
    this.panelstore.dispatch(InitializePanelData());
    this.panel$ = this.panelstore.select(selectPanelList(this.project));
  }

  getCircuitData() {
    this.panelstore.dispatch(InitializeCircuitData());
    this.circuit$ = this.panelstore.select(selectCircuitList(this.project, this.panel));
  }

  savedata() {
    this.height = 550;
  }
}
