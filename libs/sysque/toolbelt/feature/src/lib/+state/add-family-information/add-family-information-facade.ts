/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IAddFamilyInformationFacade } from "libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { Injectable } from "@angular/core";
import { convertCableTrayStringToSysqueSizeRangeVM, convertCableTraySysqueSizeRangeVMToString, convertConduitStringToSysqueSizeRangeVM, convertConduitSysqueSizeRangeVMToString, getCableTrayConnectors, getConduitConnectors } from "../../../../../utils/src/lib/family-information.utils";
import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { FamilyInformationService } from "../../../../../utils/src/lib/sysque-backend/family-information.service";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { GlobalConstants } from "../../constants/global-constants";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { AddFamilyInformationReturnCodes, FamilyInformationItem, connectorDescription } from "../../models/family-information-model";
import { Store } from "@ngrx/store";
import { ChangeFamilyInformationDialogDimensions, SaveFamilyInformationInXml, SendClosePopupAction } from "./add-family-information-actions";
import { Observable } from "rxjs";
import { selectSaveResponse } from "./add-family-information-selector";
import { AddFamilyInformationState } from "./add-family-information-reducer";

@Injectable({ providedIn: 'root' })
export class AddFamilyInformationFacade implements IAddFamilyInformationFacade {

    constructor(
        private localStorageService: LocalStorageService,
        private familyInformationService: FamilyInformationService,
        private store: Store<AddFamilyInformationState>
    ) { }

    public showWindow(): void {
        this.familyInformationService.onShowWindow();
    }

    public convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[] {
        return convertCableTrayStringToSysqueSizeRangeVM(data);
    }

    public convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string {
        return convertCableTraySysqueSizeRangeVMToString(data);
    }

    public convertConduitStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[] {
        return convertConduitStringToSysqueSizeRangeVM(data);
    }

    public convertConduitSysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string {
        return convertConduitSysqueSizeRangeVMToString(data);
    }

    public getFamilyInformationItem(): Item {
        return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_ITEM) as Item;
    }

    public getFamilyInformationResponse(): FamilyInformationItem {
        return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE) as FamilyInformationItem;
    }

    public getCableTrayConnectors(): connectorDescription[] {
        return getCableTrayConnectors();
    }

    public getConduitConnectors(): connectorDescription[] {
        return getConduitConnectors();
    }

    public saveFamilyInformationInXml(item: Item): Observable<AddFamilyInformationReturnCodes> {
        this.store.dispatch(SaveFamilyInformationInXml({ item: item }));
        return this.store.select(selectSaveResponse);
    }

    public windowResize(height: number): void {
        this.store.dispatch(ChangeFamilyInformationDialogDimensions({ height: height }));
    }

    public sendClosePopupAction(): void {
        this.store.dispatch(SendClosePopupAction());
    }

}