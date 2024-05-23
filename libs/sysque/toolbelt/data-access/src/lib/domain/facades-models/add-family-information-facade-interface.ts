/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { IFamilyInformationItem, Parameters } from "libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types";
import { AddFamilyInformationReturnCodes, FamilyInformationItem, connectorDescription } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";
import { Observable } from "rxjs";

export interface IAddFamilyInformationFacade {  
  convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[];
    convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string;
    convertConduitStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[];
    convertConduitSysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string;
    getFamilyInformationItem(): IFamilyInformationItem;
    getFamilyInformationResponse(): FamilyInformationItem;
    getCableTrayConnectors(): connectorDescription[];
    getConduitConnectors(): connectorDescription[];
    getJunctionBoxConnectors(): connectorDescription[];
    saveFamilyInformationInXml(item: IFamilyInformationItem): Observable<AddFamilyInformationReturnCodes>;
    windowResize(height: number): void;
    sendClosePopupAction(): void;
    getUpdatedProjectParameters(): Parameters;
    onClickedToOpenProjectData(routePath: string, width: number, height: number): void;
    updateLocalStorage(key: string, value: any): void;
}

export const ADD_FAMILY_INFORMATION_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationFacade>(
  'ADD_FAMILY_INFORMATION_FACADE_TOKEN'
);
