/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { HangerSpecification } from '../../../../data-access/src/lib/domain/hanger-specification';
import { SystemInfo } from '../../../../data-access/src/lib/domain/system-info';
import { TabDescription } from '../../../../data-access/src/lib/domain/tab-description';
import { systemSpecification } from '../../../../data-access/src/lib/domain/data/system-spec';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';
import { Observable, from, of } from 'rxjs';
import { BooleanObject, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ConfigurationLocationPathPickerObject } from 'libs/sysque/toolbelt/feature/src/lib/models/configuration-location-return-codes';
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
    return from<Promise<SystemInfo[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetSystems));
  }

  InitializeHangerSpecificationFromJson(): Observable<HangerSpecification[]> {
    const result: HangerSpecification[] = systemSpecification['hangerSpecifications'] as HangerSpecification[];
    return of(result);
  }

  InitializeCategoryList(systemName: string): Observable<TabDescription[]> {
    return from<Promise<TabDescription[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetCategories, [systemName]));
  }

  UpdateSystemInfo(): Observable<SystemInfo[]> {
    return from<Promise<SystemInfo[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetNewSystems));
  }

  GetFolderPath(): Observable<ConfigurationLocationPathPickerObject> {
    return from<Promise<ConfigurationLocationPathPickerObject>>(this.messageHandler.sendRequestAsync(GlobalConstants.OnFolderPickerClick));
  }

  InitializeFittingsList(systemName: string, category: string): Observable<Item[]> {
    return from<Promise<Item[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetFittingsBySystemNameAndCategory, [
      systemName,
      category,
    ]));
  }

  InitializeRootPath(): Observable<string> {
    return from<Promise<string>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetRootPath));
  }

  getCircuitList(projectName: string, panelName: string): Observable<string[]> {
    return from<Promise<string[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetCircuitList, [projectName, panelName]));
  }

  InitializeProjectList(): Observable<string[]> {
    return from<Promise<string[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetProjectList));
  }

  InitializeWireList(projectName: string, categoryName: string): Observable<string[]> {
    return from<Promise<string[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetWireSpecList, [projectName, categoryName]));
  }

  getProcessStatus(): Observable<BooleanObject> {
    return from<Promise<BooleanObject>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetProcessStatus));
  }

  CheckPanelSystem(systemName: string): Observable<BooleanObject> {
    return from<Promise<BooleanObject>>(this.messageHandler.sendRequestAsync(GlobalConstants.CheckPanelSystem, [systemName]));
  }

  getDockPanelList(): Observable<PanelDetails[]> {
    return from<Promise<PanelDetails[]>>(this.messageHandler.sendRequestAsync(GlobalConstants.GetPanelList));
  }

  updateHangerNeeded(systemName: string, isChecked: boolean) {
    return from<Promise<any>>(this.messageHandler.sendRequestAsync(GlobalConstants.UpdateIsHangerNeeded, [systemName, isChecked]));
  }

  updateClearance(systemName: string, isChecked: boolean) {
    return from<Promise<any>>(this.messageHandler.sendRequestAsync(GlobalConstants.UpdateIsClearance, [systemName, isChecked]));
  }

  public onProcessFittingsOnly(categoryName: string, isChecked: boolean): Observable<void> {
    return from<Promise<void>>(this.messageHandler.sendRequestAsync(GlobalConstants.ProcessFittingsOnly, [isChecked, categoryName]));
  }
}
