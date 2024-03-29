/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IPanelDataFacade } from '../../../../../data-access/src/lib/domain/facades-models/panel-data-facade';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-items';
import { PanelDataService } from '../../../../../utils/src/lib/sysque-backend/panel-data.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { ApplyPanelDataState } from './panel-data-reducer';
import { ChangeApplyPanelDialogSize, InitializeCircuitData, InitializePanelData, InitializeProjectData, ValidatePanelCircuitData } from './panel-data-actions';
import { selectCircuitList, selectPanelList, selectProjectList, selectValidElementSelection } from './panel-data-selector';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { ApplyPanelDataReceiveController } from '../../receive-controllers/apply-paneldata-receive-controller';

@Injectable({
  providedIn: 'root',
})
export class PanelDataFacade implements IPanelDataFacade {
  constructor(
    private panelStore: Store<ApplyPanelDataState>,
    private panelDataService: PanelDataService,
    private readonly receiveMessageHandler: ReceiveMessageHandler,
    private localStorageService: LocalStorageService,
  ) {
    this.receiveMessageHandler.registerController(new ApplyPanelDataReceiveController(this.localStorageService));
   }

  applyPanelData(item: SelectedPanelDataItem): Observable<any> {
    return this.panelDataService.ApplyPanelData(item);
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
    return this.panelDataService.OnCloseWindow();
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

  showWindow() : void {
   this.panelDataService.onShowWindow();
  }
}
