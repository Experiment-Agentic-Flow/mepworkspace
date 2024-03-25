/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HangerSpecification } from '../../../../data-access/src/lib/domain/hanger-specification';
import { SystemInfo } from '../../../../data-access/src/lib/domain/system-info';
import { TabDescription } from '../../../../data-access/src/lib/domain/tab-description';
import { systemSpecification } from '../../../../data-access/src/lib/domain/data/system-spec';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';
import { Observable, of } from 'rxjs';
import { ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ConfigurationLocationReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/configuration-location-return-codes';
import { PanelDetails } from 'libs/sysque/toolbelt/feature/src/lib/models/panel-detail';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
@Injectable({
  providedIn: 'root',
})
export class DataInitializerService {
  constructor(private messageHandler: DotNetRequestMessageService) {}

  InitializeToolbeltAccordionGroupsFromJson(): Observable<ToolGroup[]> {
    const result: ToolGroup[] = toolGroupsData;
    return of(result);
  }

  InitializeSystemInfo(): Observable<SystemInfo[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetSystems);
    return of(result as SystemInfo[]);
  }

  InitializeHangerSpecificationFromJson(): Observable<HangerSpecification[]> {
    const result: HangerSpecification[] = systemSpecification['hangerSpecifications'] as HangerSpecification[];
    return of(result);
  }

  InitializeCategoryList(systemName: string): Observable<TabDescription[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetCategories, [systemName]);
    return of(result as TabDescription[]);
  }

  UpdateSystemInfo(): Observable<SystemInfo[]> {
    const systemsInfo = this.messageHandler.sendRequest(GlobalConstants.OnApplyClick);
    return of(systemsInfo as SystemInfo[]);
  }

  GetFolderPath(): Observable<[string, ConfigurationLocationReturnCodes]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.OnFolderPickerClick);
    return of([result.result.item1, result.result.item2] as [string, ConfigurationLocationReturnCodes]);
  }

  InitializeFittingsList(systemName: string, category: string): Observable<Item[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [systemName, category]);
    return of(result as Item[]);
  }

  InitializeRootPath(): Observable<string> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetRootPath);
    return of(result);
  }
  getHangerAndClearanceValues(systemName: any) {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetHangerAndClearanceValues, [systemName]);
    return of(result as boolean[]);
  }

  getCircuitList(projectName: string, panelName: string) {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetCircuitList, [projectName, panelName]);
    return of(result as string[]);
  }
  InitializeProjectList(systemName: string): Observable<string[]> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetProjectList);
    return of(result as string[]);
  }

  InitializeWireList(projectName: string, categoryName: string) {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetWireSpecList, [projectName,categoryName]);
    return of(result as string[]);
  }

  getProcessStatus() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetProcessStatus);
    return of({ value: result });
  }

  CheckPanelSystem(systemName: string) {
    const result = this.messageHandler.sendRequest(GlobalConstants.CheckPanelSystem, [systemName]);
    return of({ value: result });
  }

  getDockPanelList() {
    const result = this.messageHandler.sendRequest(GlobalConstants.GetPanelList);
    return of(result as PanelDetails[]);
  }

  updateHangerNeeded(systemName: string, isChecked: boolean) {
    const result = this.messageHandler.sendRequest(GlobalConstants.UpdateIsHangerNeeded, [systemName, isChecked]);
    return of({ value: result });
  }
  
  updateClearance(systemName: string, isChecked: boolean) {
    const result = this.messageHandler.sendRequest(GlobalConstants.UpdateIsClearance, [systemName, isChecked]);
    return of({ value: result });
  }

  updateOnlyFitting(categoryName: string, isChecked: boolean) {
    const result = this.messageHandler.sendRequest(GlobalConstants.UpdateIsOnlyFitting, [categoryName, isChecked]);
    return of({ value: result });
  }
}
