/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { Store } from '@ngrx/store';
import { ApplyIdReceiveController } from '../../receive-controllers/apply-id-receive-controller';
import { IAppShellFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import {
  InitializeHangerSpecifications,
  InitializeRootPath,
  InitializeSystemInfo,
  InitializeToolbeltAccordionGroups,
  ShowSysquePopupAction,
  setAddFittingModeAction,
} from '../toolbelt.actions';
import { Observable, forkJoin } from 'rxjs';
import { showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { ToolGroup } from '../../models/tool-item-group';
import { selectAddFittingMode, selectSysquePopup, selectSystemInfo, selectToolBeltItems } from '../tool-belt.selector';
import { selectShowAddFittingResultPanel } from '../curate-search/curate-search-selector';
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';

@Injectable({
  providedIn: 'root',
})
export class AppShellFacade implements IAppShellFacade {
  constructor(
    public store: Store,
    public localStorageService: LocalStorageService,
    public readonly receiveMessageHandler: ReceiveMessageHandler,
    public backendService: BackendService
  ) {
    this.receiveMessageHandler.registerController(new ApplyIdReceiveController());
  }

  dispatchShowSysquePopupAction(action: any) {
    this.store.dispatch(ShowSysquePopupAction(action));
  }

  selectSysquePopup() {
    return this.store.select(selectSysquePopup);
  }

  selectShowAddFittingResultPanel(): Observable<boolean> {
    return this.store.select(selectShowAddFittingResultPanel);
  }

  selectAddFittingMode(): Observable<boolean> {
    return this.store.select(selectAddFittingMode);
  }
  selectSystemInfo(): Observable<SystemInfo[]> {
    return this.store.select(selectSystemInfo);
  }
  selectToolBeltItems(): Observable<ToolGroup[]> {
    return this.store.select(selectToolBeltItems);
  }

  getStorage(key: string): string {
    return this.localStorageService.getStorage(key);
  }

  onDoneAction(): void {
    this.store.dispatch(setAddFittingModeAction({ mode: false }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: false }));
  }

  updateStorage(key: string, value: string): void {
    this.localStorageService.updateStorage(key, value);
  }

  initializeData(): void {
    forkJoin([
      this.InitializeToolbeltAccordionGroups(),
      this.InitializeSystemInfo(),
      this.InitializeHangerSpecifications(),
      this.InitializeRootPath(),
    ]);
  }

  InitializeToolbeltAccordionGroups() {
    this.store.dispatch(InitializeToolbeltAccordionGroups());
  }
  InitializeSystemInfo() {
    this.store.dispatch(InitializeSystemInfo());
  }
  InitializeHangerSpecifications() {
    this.store.dispatch(InitializeHangerSpecifications());
  }
  InitializeRootPath() {
    this.store.dispatch(InitializeRootPath());
  }

  checkIfMissingCustomFamilies(): boolean {
    return this.backendService.checkIfMissingCustomFamilies();
  }

  downloadCustomContentFamilies(): void{
    this.backendService.downloadCustomContentFamilies();
  }

  downloadMissingFamilies(): boolean{
    return this.backendService.downloadMissingFamilies();
  }

  checkIfMissingFamilies(): DownloadFamiliesReturnCodes{
    return this.backendService.checkIfMissingFamilies();
  }
}