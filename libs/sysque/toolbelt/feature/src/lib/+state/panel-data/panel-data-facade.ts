/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IPanelDataFacade } from '../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { Store } from '@ngrx/store';
import {
  ApplyPanelDataState,
  ChangeApplyPanelDialogSize,
  InitializeCircuitData,
  InitializePanelData,
  InitializeProjectData,
  ValidatePanelCircuitData,
  selectCircuitList,
  selectPanelList,
  selectProjectList,
  selectValidElementSelection,
} from '../../..';
import { Observable } from 'rxjs';
import { SelectedPanelDataItems } from '../../models/selected-panelData-items';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ApplyPanelDataReceiveController } from '../../receive-controllers/apply-paneldata-receive-controller';

import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class PanelDataFacade implements IPanelDataFacade {
  constructor(
    private panelStore: Store<ApplyPanelDataState>,
    private paneldataservice: PanelDataService,
    private localStorageService: LocalStorageService,
    private readonly receiveMessageHandler: ReceiveMessageHandler
  ) {
    this.receiveMessageHandler.registerController(new ApplyPanelDataReceiveController());
  }
  applyPanelData(item: SelectedPanelDataItems): Observable<any> {
    return this.paneldataservice.ApplyPanelData(item);
  }

  localStorageUpdate(key: string, value: string): void {
    this.localStorageService.updateStorage(key, value);
  }
  localStorageGetItem(key: string): string {
    return this.localStorageService.getStorage(key);
  }
  windowResize(height: number): void {
    this.panelStore.dispatch(ChangeApplyPanelDialogSize({ height: height }));
  }
  closeWindow(): Observable<boolean> {
    return this.paneldataservice.OnCloseWindow();
  }

  validateSelection() {
    this.panelStore.dispatch(ValidatePanelCircuitData());
    return this.panelStore.select(selectValidElementSelection);
  }

  initializeProjectData() {
    this.panelStore.dispatch(InitializeProjectData());
    return this.panelStore.select(selectProjectList);
  }

  getPanelData(projectName: string, initialize: boolean) {
    this.panelStore.dispatch(InitializePanelData({ projectName: projectName, initialize: initialize }));
    return this.panelStore.select(selectPanelList());
  }

  getCircuitData(projectName: string, panelName: string) {
    this.panelStore.dispatch(InitializeCircuitData({ projectName: projectName, panelName: panelName }));
    return this.panelStore.select(selectCircuitList(projectName, panelName));
  }
}
