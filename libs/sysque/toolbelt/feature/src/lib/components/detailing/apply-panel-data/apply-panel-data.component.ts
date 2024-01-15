/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { IPanelDataFacade, PANEL_DATA_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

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

  constructor(@Inject(PANEL_DATA_FACADE_TOKEN) private panelDataFacade: IPanelDataFacade,
  @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.project$ = this.panelDataFacade.initializeProjectData();
  }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }

  onProjectValueChanged(event) {
    this.project = event.value;
    this.panel = '';
    this.getPanelData();
  }

  onPanelValueChanged(event: any) {
    this.panel = event.value;
    this.getCircuitData();
  }

  getPanelData() {
    this.panel$ = this.panelDataFacade.getPanelData(this.project);
  }

  getCircuitData() {
    this.circuit$ = this.panelDataFacade.getCircuitData(this.project, this.panel); 
  }

  saveData() {
    this.height = 490;
  }
}