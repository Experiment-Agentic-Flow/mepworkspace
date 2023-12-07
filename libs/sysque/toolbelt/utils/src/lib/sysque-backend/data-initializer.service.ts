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
    const result = this.messageHandler.sendRequest('GetSystems');
    return of(result as SystemInfo[]);
  }

  InitializeHangerSpecificationFromJson(): Observable<HangerSpecification[]> {
    const result: HangerSpecification[] = systemSpecification['hangerSpecifications'] as HangerSpecification[];
    return of(result);
  }

  InitializeCategoryList(systemName: string): Observable<TabDescription[]> {
    const result = this.messageHandler.sendRequest('GetCategories', [systemName]);
    return of(result as TabDescription[]);
  }

  UpdateSystemInfo(): Observable<SystemInfo[]> {
    const systemsInfo = this.messageHandler.sendRequest('OnApplyClick');
    return of(systemsInfo as SystemInfo[]);
  }

  GetFolderPath(): Observable<[string, ConfigurationLocationReturnCodes]> {
    const result = this.messageHandler.sendRequest('OnFolderPickerClick');
    return of([result.result.item1, result.result.item2] as [string, ConfigurationLocationReturnCodes]);
  }

  InitializeFittingsList(systemName: string, category: string): Observable<Item[]> {
    const result = this.messageHandler.sendRequest('GetFittingsBySystemNameAndCategory', [systemName, category]);
    return of(result as Item[]);
  }

  InitializeRootPath(): Observable<string> {
    const result = this.messageHandler.sendRequest('GetRootPath');
    return of(result);
  }
}
