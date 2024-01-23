/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CircuitList, PanelList, ProjectList } from '../../../../feature/src/lib/models/paneldata-info';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { PanelCircuitDataReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/panelcircuitdata-return-codes';
import { SelectedPanelDataItems } from 'libs/sysque/toolbelt/feature/src/lib/models/selected-panelData-items';

@Injectable({
  providedIn: 'root',
})
export class PanelDataService {
  
  panelDataList: any;
  projName: any;
  projectList: ProjectList[] = [];
  panelList: PanelList[] = [];

  constructor(private messageHandler: DotNetRequestMessageService) { }
  
  ApplyPanelData(item: SelectedPanelDataItems): Observable<PanelCircuitDataReturnCodes> {
    const result = this.messageHandler.sendRequest('ApplyPanelData', [item]);
    return of(result as PanelCircuitDataReturnCodes);
  }
  OnCloseWindow(): Observable<boolean> {
    debugger;
    const result = this.messageHandler.sendRequest('OnCloseWindow');
    return of(result as boolean);
  }
  changeDialogDimensions(height: number) {
    this.messageHandler.sendRequest('ChangeDialogDimensions', [height]);
    return of('OK');
  }


  validatePanelCircuitData(): Observable<PanelCircuitDataReturnCodes> {
    const result = this.messageHandler.sendRequest('ValidateSelection');
    return of(result as PanelCircuitDataReturnCodes);
  }

  result: ProjectList[] = [];
  getProjectData(): Observable<ProjectList[]> {
    this.result = this.messageHandler.sendRequest('InitializePanelCircuitData', [true]);
    this.result.forEach((i) => {
      this.projectList.push({ projectName: i.projectName, id: i.id });
    });
    return of(this.projectList);
  }

  getPanelData(projectName: string, initialize: boolean): Observable<PanelList[]> {
    let panelResult: PanelList[] = [];
    this.panelList = [];
    panelResult = this.messageHandler.sendRequest('GetPanelData', [projectName, initialize]);
    if (panelResult != null && panelResult != undefined && panelResult.length > 0) {
      panelResult.forEach((i) => {
        this.panelList.push({ panelName: i.panelName, id: i.id });
      });
    }
    return of(this.panelList);
  }

  getCircuitData(projectName: string, panelName: string): Observable<CircuitList[]> {
    let circuitResult: CircuitList[] = [];
    let circuitList: CircuitList[] = [];
    circuitResult = this.messageHandler.sendRequest('GetCircuitData', [projectName, panelName]);
    if (
      Array.isArray(circuitResult) &&
      circuitResult != null &&
      circuitResult != undefined &&
      circuitResult.length > 0
    ) {
      circuitResult.forEach((i) => {
        circuitList.push({ circuitName: i.circuitName, isSelected: i.isSelected });
      });
    }
    return of(circuitList);
  }
}
