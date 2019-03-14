
import { Injectable } from "@angular/core";
import { Location } from "@angular/common";
import { HubConnectionOptions, HubUser, MultiUserHubProxy } from "@trimble/signalr";
import { GridMultiUserManager, GridMultiUserHubClient, GridMultiUserHubServer } from "../../../../common/multiuser/specialized/GridMultiUserManager";
import { WindowProvider } from "../../../../common/utilities/WindowProvider";

import { EstimateDto } from "../../dto/Estimate";
import { EstimateItemDto } from "../../dto/EstimateItem";
import { EstimateCostDto } from "../../dto/EstimateCost";
import { EstimateCostTypeDto } from "../../dto/EstimateCostType";
import { EstimateWbsDto } from "../../dto/EstimateWbs";
import { EstimateWbsTypeDto } from "../../dto/EstimateWbsType";
import { EstimateFormulaDto } from "../../dto/EstimateFormula";
import { EstimateVariableDto } from "../../dto/EstimateVariable";
import { EstimateVariableValueDto } from "../../dto/EstimateVariableValue";
import { EstimateFormulaPassDto } from "../../dto/EstimateFormulaPass";
import { EstimateWbsToItemLinkDto } from "../../dto/EstimateWbsToItemLink";

export class SpreadsheetHubUser extends HubUser {
    organizationId: string;
    projectId: number;
    estimateId: number;
}

export class SpreadsheetHubConfiguration {
    organizationId: string;
    projectId: number;
    estimateId: number;
}

export class CellIdentifier {
    row: string;
    column: string;
}

@Injectable({ providedIn: "root" })
export class SpreadsheetHubProxy extends MultiUserHubProxy<
    SpreadsheetHubUser,
    SpreadsheetHubConfiguration,
    SpreadsheetHubClient,
    SpreadsheetHubServer> {

    constructor(
        windowProvider: WindowProvider,
        location: Location) {
        super(
            new SpreadsheetHubClient(),
            new SpreadsheetHubServer(),
            new HubConnectionOptions(
                location.prepareExternalUrl("signalr/estimating/spreadsheet"),
                windowProvider));
    }
}

// NOTE: Keep this in sync with Trimble.Platform.Estimating.SignalR.ISpreadsheetHubClient.
// TODO: Look into using Typewriter transform files.
export class SpreadsheetHubClient extends GridMultiUserHubClient<SpreadsheetHubUser> {
    onBeginEdit(callback: (user: SpreadsheetHubUser, cell: CellIdentifier) => void): void { }
    onEndEdit(callback: (user: SpreadsheetHubUser, cell: CellIdentifier) => void): void {}

    onEstimateUpdated(callback: (estimateId: number, changes: EstimateDto) => void): void { }
    onEstimateDeleted(callback: (estimateId: number) => void): void { }
    onItemAdded(callback: (item: EstimateItemDto) => void): void { }
    onItemUpdated(callback: (itemId: number, changes: EstimateItemDto) => void): void { }
    onItemDeleted(callback: (itemId: number) => void): void { }
    onCostAdded(callback: (cost: EstimateCostDto) => void): void { }
    onCostUpdated(callback: (costId: number, changes: EstimateCostDto) => void): void { }
    onCostDeleted(callback: (costId: number) => void): void { }
    onCostTypeAdded(callback: (costType: EstimateCostTypeDto) => void): void { }
    onCostTypeUpdated(callback: (costTypeId: number, changes: EstimateCostTypeDto) => void): void { }
    onCostTypeDeleted(callback: (costTypeId: number) => void): void { }
    onWbsAdded(callback: (wbs: EstimateWbsDto) => void): void { }
    onWbsUpdated(callback: (wbsId: number, changes: EstimateWbsDto) => void): void { }
    onWbsDeleted(callback: (wbsId: number) => void): void { }
    onWbsTypeAdded(callback: (wbsType: EstimateCostDto) => void): void { }
    onWbsTypeUpdated(callback: (wbsTypeId: number, changes: EstimateWbsTypeDto) => void): void { }
    onWbsTypeDeleted(callback: (wbsTypeId: number) => void): void { }
    onWbsLinkAdded(callback: (item: EstimateWbsToItemLinkDto) => void): void { }
    //onWbsLinkUpdated(callback: (linkIdUnused: number, changes: EstimateWbsToItemLinkDto) => void): void { }
    onWbsLinkDeleted(callback: (wbsId: number, itemId: number) => void): void { }
    onFormulaAdded(callback: (formula: EstimateFormulaDto) => void): void { }
    onFormulaUpdated(callback: (formulaId: number, changes: EstimateFormulaDto) => void): void { }
    onFormulaDeleted(callback: (formulaId: number) => void): void { }
    onVariableAdded(callback: (formulaVariable: EstimateVariableDto) => void): void { }
    onVariableUpdated(callback: (formulaVariableId: number, changes: EstimateVariableDto) => void): void { }
    onVariableDeleted(callback: (formulaVariableId: number) => void): void { }
    onVariableValueAdded(callback: (formulaVariableValue: EstimateVariableValueDto) => void): void { }
    onVariableValueUpdated(callback: (formulaVariableValueId: number, changes: EstimateVariableValueDto) => void): void { }
    onVariableValueDeleted(callback: (formulaVariableValueId: number) => void): void { }
    onFormulaPassAdded(callback: (formulaPass: EstimateFormulaPassDto) => void): void { }
    onFormulaPassUpdated(callback: (formulaPassId: number, changes: EstimateFormulaPassDto) => void): void { }
    onFormulaPassDeleted(callback: (formulaPassId: number) => void): void { }
}

// NOTE: Keep this in sync with Trimble.Platform.Estimating.SignalR.ISpreadsheetHubServer.
// TODO: Look into using Typewriter transform files.
export class SpreadsheetHubServer extends GridMultiUserHubServer<SpreadsheetHubConfiguration, SpreadsheetHubUser> {
    beginEdit(recordType: number, cell: CellIdentifier): void {}
    endEdit(recordType: number, cell: CellIdentifier): void {}
}

@Injectable({ providedIn: "root" })
export class SpreadsheetUserManager
    extends GridMultiUserManager<
        SpreadsheetHubUser,
        SpreadsheetHubConfiguration,
        SpreadsheetHubClient,
        SpreadsheetHubServer,
        SpreadsheetHubProxy> {

    constructor(
        hubProxy: SpreadsheetHubProxy) {
        super(hubProxy);
    }
}
