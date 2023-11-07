/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Store } from '@ngrx/store';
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
  project: any;
  panel: string;
  isSuccess: boolean = false;
  isWarning: boolean = false;
  isError: boolean = false;
  project$: any;
  panel$: any;
  circuit$: any;

  constructor(private panelStore: Store<ApplyPanelDataState>) {}
  ngOnInit(): void {
    this.panelStore.dispatch(InitializeProjectData());
    this.project$ = this.panelStore.select(selectProjectList);
  }

  closeWindow() {
    this.visible = false;
    this.close;
  }

  onProjectValueChanged(event) {
    this.project = event.value;
    this.isSuccess = false;
    this.panel = '';
    this.height = 445;
    this.getPanelData();
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value;
    this.getCircuitData();
  }

  getPanelData() {
    this.panelStore.dispatch(InitializePanelData());
    this.panel$ = this.panelStore.select(selectPanelList(this.project));
  }

  getCircuitData() {
    this.panelStore.dispatch(InitializeCircuitData());
    this.circuit$ = this.panelStore.select(selectCircuitList(this.project, this.panel));
  }

  saveData() {
    this.isSuccess = true;
    this.height = 490;
  }
}
