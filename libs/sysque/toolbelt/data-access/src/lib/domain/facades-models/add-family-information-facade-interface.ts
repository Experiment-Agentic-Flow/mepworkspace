/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { FieldFabConduitSizeRangeVM, IFamilyInformationItem, Parameters } from "libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types";
import { AddFamilyInformationReturnCodes, FamilyInformationItem, connectorDescription } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";
import { Observable } from "rxjs";

export interface IAddFamilyInformationFacade {
  registerControllers(): void;
  convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[];
  convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string;
  convertConduitStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[];
  convertConduitSysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string;
  convertFieldFabStringToSysqueSizeRangeVM(data: FieldFabConduitSizeRangeVM): SysqueSizeRangeItemsVM[];
  convertSysqueSizeRangeItemsVMToFieldFab(data: SysqueSizeRangeItemsVM[]): FieldFabConduitSizeRangeVM;
  convertFeetToMm(feet: number): number;
  convertMmToFeet(mm: number): number;
  getFamilyInformationItem(): IFamilyInformationItem;
  getFamilyInformationResponse(): FamilyInformationItem;
  updateItem(item: IFamilyInformationItem): void;
  getJunctionBoxFamilyInformationSaveResponse(): Observable<AddFamilyInformationReturnCodes>;
  getCableTrayConnectors(): connectorDescription[];
  getConduitConnectors(): connectorDescription[];
  getJunctionBoxConnectors(): connectorDescription[];
  saveFamilyInformationInXml(item: IFamilyInformationItem): Observable<AddFamilyInformationReturnCodes>;
  saveJunctionBoxFamilyInformationInXml(item: IFamilyInformationItem): void;
  windowResize(height: number): void;
  sendClosePopupAction(): void;
  getUpdatedProjectParameters(): Parameters;
  onClickedToOpenProjectData(): void;
  updateLocalStorage(key: string, value: any): void;
  getEditFamilyInformationItem(): IFamilyInformationItem;
  getPdfLocationPath(): Observable<string>;
  openPdfFile(path: string): Observable<AddFamilyInformationReturnCodes>;

}

export const ADD_FAMILY_INFORMATION_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationFacade>(
  'ADD_FAMILY_INFORMATION_FACADE_TOKEN'
);
