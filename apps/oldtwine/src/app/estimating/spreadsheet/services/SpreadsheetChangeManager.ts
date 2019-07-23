import { Injectable } from '@angular/core'

import { EstimatingEntity } from '../data/EstRec'
import { EstimateItem } from '../data/EstimateItem'
import { CostItem } from '../data/CostItem'
import { CostType } from '../data/CostType'
import { WbsItem } from '../data/WbsItem'
import { WbsType } from '../data/WbsType'
import { Formula } from "../data/Formula";
import { FormulaVariable } from "../data/FormulaVariable";
import { FormulaVariableValue } from "../data/FormulaVariableValue";
import { FormulaPass } from "../data/FormulaPass";
import { Estimate } from '../data/Estimate'
import { ViewState } from '../view/ViewState'
import { ViewRec } from '../view/ViewUtils'
import { MessageService } from '../../../../common/messaging/MessageService'
import { SpreadsheetHubProxy } from './SpreadsheetHubProxy'
import { SpreadsheetMessages } from '../Messages'
import { TwineException } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException'
import { EstimateLoader } from '../services/EstimateLoader';
import { WindowProvider } from "../../../../common/utilities/WindowProvider";

import { EstimateDto } from '../../dto/Estimate'
import { EstimateItemDto } from '../../dto/EstimateItem'
import { EstimateCostDto } from '../../dto/EstimateCost'
import { EstimateCostTypeDto } from '../../dto/EstimateCostType'
import { EstimateWbsDto } from '../../dto/EstimateWbs'
import { EstimateWbsTypeDto } from '../../dto/EstimateWbsType'
import { EstimateVariableDto } from '../../dto/EstimateVariable'
import { EstimateVariableValueDto } from '../../dto/EstimateVariableValue'
import { EstimateFormulaDto } from '../../dto/EstimateFormula'
import { EstimateFormulaPassDto } from '../../dto/EstimateFormulaPass'
import { EstimateWbsToItemLinkDto } from '../../dto/EstimateWbsToItemLink'

/**
 * Manages updating the spreadsheet with values changed by other users
 * and over the message service.
 */
@Injectable({ providedIn: "root" })
export class SpreadsheetChangeManager {
    private _estimate: Estimate;

    private _recordsAddedTimer: number | undefined;
    private _recordsAddedMilliPause: number;
    private _recordsAdded: ViewRec[];

    constructor(
        private _windowProvider: WindowProvider,
        private _viewState: ViewState,
        private _messageService: MessageService,
        private _estimateLoader: EstimateLoader,
        private _spreadsheetHubProxy: SpreadsheetHubProxy) {

        this._recordsAddedTimer = undefined;
        this._recordsAddedMilliPause = 200;
        this._recordsAdded = [];

        this._estimateLoader.estimate$.subscribe(estimate => {
            this._estimate = estimate;
        });

        this._spreadsheetHubProxy.client.onItemAdded(
            (itemDto: EstimateItemDto) => {
                let estimate = this._estimate;
                if (this.isDtoValid(itemDto, estimate) && itemDto.id != undefined) {
                    let existing = estimate.estimateItems.getById(itemDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // create the record and add it to the estimate
                        let estimateItem = EstimateItem.promoteJSONRec(itemDto, estimate);
                        estimate.estimateItems.add(estimateItem);
                        estimate.connectEstimateItemToParents(estimateItem);

                        // we presume (hope) that WBS assignments will follow on for this item.  But for now, we have to attach
                        // the item to each wbsType's unassigned item and any following wbs assignments will override those changes
                        //let wbsTypes = estimate.wbsTypes.getAll();
                        estimate.wbsTypes.forEach(wbsType => {
                            let unassignedWbsItem = wbsType.unassignedWbsItem;
                            if (unassignedWbsItem && unassignedWbsItem.wbsType && unassignedWbsItem.wbsType.code)
                                estimateItem.wbsItems[unassignedWbsItem.wbsType.code] = unassignedWbsItem;
                        });

                        // further actions after add are now handled
                        this.recordAdded(estimateItem);
                    }
                }
            });

        this._spreadsheetHubProxy.client.onCostAdded(
            (costDto: EstimateCostDto) => {
                let estimate = this._estimate;
                if (this.isDtoValid(costDto, estimate) && costDto.id != undefined && costDto.itemId != undefined && costDto.costTypeId != undefined) {
                    let existing = estimate.costItems.getById(costDto.id);
                    // save this only if it is not there already (we may have been the one who added it)

                    if (existing == undefined) {
                        let estimateItem = estimate.estimateItems.getById(costDto.itemId);
                        let costType = estimate.costTypes.getById(costDto.costTypeId);

                        // Check if there is a pending added costItem that is attached
                        // to the estimate item with the costItems's costType code.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        if (estimateItem != undefined && costType != undefined) {
                            if (estimateItem.costItems != undefined) {
                                let costItem = estimateItem.costItems[costType.code];
                                if (costItem != undefined && costItem.id < 0)
                                    existing = costItem;
                            }
                        }

                        if (existing == undefined) {
                            // create the record and add it to the estimate
                            let costItem = CostItem.promoteJSONRec(costDto, this._estimate);

                            if (costType)
                                costType.costItems.add(costItem);

                            let estimateItem = estimate.estimateItems.getById(costItem.itemId);
                            if (estimateItem)
                                estimate.connectCostItemToEstimateItem(costItem, estimateItem);

                            // further actions after add are now handled
                            this.recordAdded(costItem);
                        }
                    }
                }

            });

        this._spreadsheetHubProxy.client.onCostTypeAdded(
            (costTypeDto: EstimateCostTypeDto) => {
                let estimate = this._estimate;
                if (this.isDtoValid(costTypeDto, estimate) && costTypeDto.id != undefined) {
                    let existing = estimate.costTypes.getById(costTypeDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        existing = estimate.costTypes.firstOrDefault(costType => costType.id < 0 && costType.code == costTypeDto.code && costType.name == costTypeDto.name);

                        if (existing == undefined) {
                            // create the record and add it to the estimate
                            let costType = CostType.promoteJSONRec(costTypeDto, estimate);
                            if (costType)
                                estimate.costTypes.add(costType);

                            // further actions after add are now handled
                            this.recordAdded(costType);
                        }
                    }
                }
            });

        this._spreadsheetHubProxy.client.onWbsAdded(
            (wbsDto: EstimateWbsDto) => {
                let estimate = this._estimate;
                if (this.isDtoValid(wbsDto, estimate) &&
                    wbsDto.id != undefined &&
                    wbsDto.wbsTypeId != undefined) {
                    let existing = estimate.wbsItems.getById(wbsDto.id);
                    // save this only if it is not there already (we may have been the one who added it)

                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        let wbsType = estimate.wbsTypes.getById(wbsDto.wbsTypeId);
                        if (wbsType != undefined) {
                            existing = wbsType.wbsItems.firstOrDefault(wbsItem => wbsItem.id < 0 && wbsItem.code == wbsDto.code && wbsItem.name == wbsDto.name);
                        }

                        if (existing == undefined) {
                            // create the record and add it to the estimate
                            let wbsItem = WbsItem.promoteJSONRec(wbsDto, estimate);
                            if (wbsType)
                                wbsType.wbsItems.add(wbsItem);

                            estimate.wbsItems.add(wbsItem);

                            // further actions after add are now handled
                            this.recordAdded(wbsItem);
                        }
                    }
                }
            });

        this._spreadsheetHubProxy.client.onWbsTypeAdded(
            (wbsTypeDto: EstimateWbsTypeDto) => {
                let estimate = this._estimate;
                if (this.isDtoValid(wbsTypeDto, estimate) && wbsTypeDto.id != undefined) {
                    let existing = estimate.wbsTypes.getById(wbsTypeDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        existing = estimate.wbsTypes.firstOrDefault(wbsType => wbsType.id < 0 && wbsType.code == wbsTypeDto.code && wbsType.name == wbsTypeDto.name);

                        if (existing == undefined) {
                            // create the record and add it to the estimate
                            let wbsType = WbsType.promoteJSONRec(wbsTypeDto, estimate);
                            if (wbsType.parentWbsTypeId) {
                                wbsType.parentWbsType = estimate.wbsTypes.getById(wbsType.parentWbsTypeId);
                            }

                            // further actions after add are now handled
                            this.recordAdded(wbsType);
                        }
                    }
                }
            });

        this._spreadsheetHubProxy.client.onWbsLinkAdded(
            (wbsLinkDto: EstimateWbsToItemLinkDto) => {
                let estimate = this._estimate;
                if (this.isDtoValid(wbsLinkDto, estimate) &&
                    wbsLinkDto.wbsId != undefined &&
                    wbsLinkDto.itemId != undefined) {
                    let wbsItem = estimate.wbsItems.getById(wbsLinkDto.wbsId);
                    let estimateItem = estimate.estimateItems.getById(wbsLinkDto.itemId);

                    if (wbsItem != undefined && estimateItem != undefined) {
                        if (!estimateItem.wbsItems.add)
                            estimateItem.wbsItems.add(wbsItem);
                    }
                }
            });

        this._spreadsheetHubProxy.client.onFormulaAdded(
            (formulaDto: EstimateFormulaDto) => {
                let estimate = this._estimate;
                //console.log("Received SignalR add for entity with type 'Formula' and id of '" + (formulaDto && formulaDto.id ? formulaDto.id.toString() : "null") + "' at " + this.dateText());

                if (this.isDtoValid(formulaDto, estimate) && formulaDto.id != undefined) {
                    let existing = estimate.formulas.getById(formulaDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        existing = estimate.formulas.firstOrDefault(formula => formula.id < 0 && formula.name == formulaDto.name);

                        if (existing == undefined) {
                            // create the record and add it to the estimate
                            let formula = Formula.promoteJSONRec(formulaDto, estimate);
                            estimate.formulas.add(formula);

                            // further actions after add are now handled
                            this.recordAdded(formula);
                        }

                    }
                }
            });

        this._spreadsheetHubProxy.client.onVariableAdded(
            (formulaVariableDto: EstimateVariableDto) => {
                let estimate = this._estimate;
                //console.log("Received SignalR add for entity with type 'FormulaVariable' and id of '" + formulaVariableDto.id + "' at " + this.dateText());

                if (this.isDtoValid(formulaVariableDto, estimate) && formulaVariableDto.id != undefined) {
                    let existing = estimate.formulaVariables.getById(formulaVariableDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        existing = estimate.formulaVariables.firstOrDefault(formulaVariable =>
                            formulaVariable.id < 0 &&
                            formulaVariable.formulaId == formulaVariableDto.formulaId &&
                            formulaVariable.name == formulaVariableDto.name);

                        if (existing == undefined) {
                            // create the record and add it to the estimate
                            let formulaVariable = FormulaVariable.promoteJSONRec(formulaVariableDto, estimate);
                            if (formulaVariable.formulaId) {
                                formulaVariable.formula = estimate.formulas.getById(formulaVariable.formulaId);
                            }

                            // further actions after add are now handled
                            this.recordAdded(formulaVariable);
                        }
                    }
                }
            });

        this._spreadsheetHubProxy.client.onVariableValueAdded(
            (formulaVariableValueDto: EstimateVariableValueDto) => {
                let estimate = this._estimate;
                //console.log("Received SignalR add for entity with type 'VariableValue' and id of '" + formulaVariableValueDto.id + "' at " + this.dateText());

                if (this.isDtoValid(formulaVariableValueDto, estimate) && formulaVariableValueDto.id != undefined) {
                    let existing = estimate.formulaVariableValues.getById(formulaVariableValueDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        existing = estimate.formulaVariableValues.firstOrDefault(formulaVariableValue =>
                            formulaVariableValue.id < 0 &&
                            formulaVariableValue.variableId == formulaVariableValueDto.variableId &&
                            formulaVariableValue.passId == formulaVariableValueDto.passId);

                        if (existing == undefined) {
                            let formulaVariableValue = FormulaVariableValue.promoteJSONRec(formulaVariableValueDto, estimate);
                            if (formulaVariableValue.passId) {
                                formulaVariableValue.formulaPass = estimate.formulaPasses.getById(formulaVariableValue.passId);

                                // TODO: better way to do this?
                                // if we have a pass table active...
                                if (formulaVariableValue.formulaPass != undefined &&
                                    formulaVariableValue.formulaPass.estimateItem != undefined &&
                                    formulaVariableValue.formulaPass.estimateItem.passTable != undefined) {
                                    let passes = formulaVariableValue.formulaPass.estimateItem.formulaPasses.getAll();

                                    if (passes.any(pass => pass.id == formulaVariableValue.passId))
                                        formulaVariableValue.formulaPass.estimateItem.passTable.formulaVariableValueAdded(formulaVariableValue);
								}
                            }
						}
                    }
                }
            });

        this._spreadsheetHubProxy.client.onFormulaPassAdded(
            (formulaPassDto: EstimateFormulaPassDto) => {
                let estimate = this._estimate;
                //console.log("Received SignalR add for entity with type 'FormulaPass' and id of '" + formulaPassDto.id + "' at " + this.dateText());

                if (this.isDtoValid(formulaPassDto, estimate) && formulaPassDto.id != undefined) {
                    let existing = estimate.formulaPasses.getById(formulaPassDto.id);
                    // save this only if it is not there already (we may have been the one who added it)
                    if (existing == undefined) {
                        // OK, it appears to not be existing, but let's do some extra testing to see
                        // if we have a pending item that matches this one.
                        // If that is the case, we consider that an "existing" item that matches
                        // the one we are about to add.  So we can skip adding this.
                        existing = estimate.formulaPasses.firstOrDefault (formulaPass =>
                                formulaPass.id < 0 &&
                                //TODO: need this, muct change db: formulaPass.passIndex == formulaPassDto.passIndex &&
                                formulaPass.itemId == formulaPassDto.itemId);

                        if (existing == undefined) {
                            let formulaPass = FormulaPass.promoteJSONRec(formulaPassDto, estimate);
                            if (formulaPass.itemId) {
                                formulaPass.estimateItem = estimate.estimateItems.getById(formulaPass.itemId);
                            }

                            if (formulaPass)
                                this.recordAdded(formulaPass);
                        }
                    }
                }
            });

        this._spreadsheetHubProxy.client.onEstimateUpdated(
            (estimateId: number, changes: EstimateDto) => {
                let estimate = this._estimate;
                if (estimate != undefined && estimate.id == estimateId) {
                    // Go through each value in the dto and apply the change.
                    Object.keys(changes).forEach(key => {
                        estimate.setFieldValue(key, changes[key]);
                    });
                }
            });

        this._spreadsheetHubProxy.client.onEstimateDeleted(
            (estimateId: number) => {
                // Estimate is deleted.
                // TODO: Navigate back to estimates or project page?
            });

        this._spreadsheetHubProxy.client.onItemDeleted(
            (itemId: number) => {
                let estimate = this._estimate;
                if (estimate) {
                    const estimateItem = estimate.estimateItems.getById(itemId);

                    if (estimateItem != undefined) {
                        estimate.deleteEstimateItem(estimateItem);
                    }
                }
            });

        this._spreadsheetHubProxy.client.onCostDeleted(
            (costId: number) => {
                let estimate = this._estimate;
                if (estimate) {
                    const costItem = estimate.costItems.getById(costId);

                    if (costItem != undefined)
                        estimate.deleteCostItem(costItem);
                }
            });

        this._spreadsheetHubProxy.client.onWbsDeleted(
            (wbsId: number) => {
                let estimate = this._estimate;
                if (estimate) {
                    const wbsItem = estimate.wbsItems.getById(wbsId);

                    if (wbsItem != undefined) {
                        estimate.deleteWbsItem(wbsItem);
                    }
                }
            });

        // NOTE: this is diff from the other deletes because the link records don't
        // don't have IDs and they don't actually live on the client - just
        // the references records are all we have
        this._spreadsheetHubProxy.client.onWbsLinkDeleted(
            (wbsId: number, itemId: number) => {
                let estimate = this._estimate;
                if (wbsId && itemId) {
                    let wbsItem = estimate.wbsItems.getById(wbsId);
                    let estimateItem = estimate.estimateItems.getById(itemId);

                    if (wbsItem != undefined && estimateItem != undefined) {
                        estimateItem.wbsItems.removeById(wbsItem.id);

                        // TODO: maybe at some point add code to show the record into the UI if it is potentially visible
                    }
                }
            });

        // TODO: Now that these events are more specific, perhaps there is a cleaner,
        // more event specific way to handle changes?  For now, I just wired up the
        // existing onChangeValue method to continue as is.
        this._spreadsheetHubProxy.client.onItemUpdated(
            (itemId: number, values: EstimateItemDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.estimateItems.getById(itemId), values);
            });

        this._spreadsheetHubProxy.client.onCostUpdated(
            (costId: number, values: EstimateCostDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.costItems.getById(costId), values);
            });

        this._spreadsheetHubProxy.client.onCostTypeUpdated(
            (costTypeId: number, values: EstimateCostTypeDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.costTypes.getById(costTypeId), values);
            });

        this._spreadsheetHubProxy.client.onWbsUpdated(
            (wbsItemId: number, values: EstimateWbsDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.wbsItems.getById(wbsItemId), values);
            });

        this._spreadsheetHubProxy.client.onWbsTypeUpdated(
            (wbsTypeId: number, values: EstimateWbsTypeDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.wbsTypes.getById(wbsTypeId), values);
            });

        // NOTE, there is no onWbsLinkUpdated
        //this._spreadsheetHubProxy.client.onWbsLinkUpdated(
        //    );

        this._spreadsheetHubProxy.client.onFormulaUpdated(
            (formulaVariableId: number, values: EstimateFormulaDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.formulas.getById(formulaVariableId), values);
            });

        this._spreadsheetHubProxy.client.onVariableValueUpdated(
            (formulaVariableValueId: number, values: EstimateVariableValueDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.formulaVariableValues.getById(formulaVariableValueId), values);
            });

        this._spreadsheetHubProxy.client.onVariableUpdated(
            (formulaVariableId: number, values: EstimateVariableDto) => {
                let estimate = this._estimate;
                if (this._estimate != undefined)
                    this.onChangeValue(estimate.formulaVariables.getById(formulaVariableId), values);
            });

        this._spreadsheetHubProxy.client.onFormulaPassUpdated(
            (formulaPassId: number, values: EstimateFormulaPassDto) => {
                let estimate = this._estimate;
                if (estimate != undefined)
                    this.onChangeValue(estimate.formulaPasses.getById(formulaPassId), values);
            });

        this._messageService.addHandler(
            SpreadsheetMessages.changeValue,
            message => {
                // TODO: Changes should go through entity specific API endpoint (item, cost, etc).
                //console.log("Changing value");
                //this._spreadsheetHubProxy.server.changeValue(
                //    message.content.recordType,
                //    message.content.itemId,
                //    message.content.field,
                //    message.content.value);
            });
    }

    private dateText(includeMilliSeconds: boolean = false): string {
        let dateText = new Date().toISOString().replace("T", " ");
        const trimTo = includeMilliSeconds ? "." : "Z";
        dateText = dateText.substr(0, dateText.indexOf(trimTo));

        return dateText;
    }

    //private onChangeValue(recordType: number, entityId: number, changes: any) {
    //    const entity = this._estimate ? this._estimate.getEstRecByTypeAndId(recordType, entityId) : null;
    private onChangeValue(entity: EstimatingEntity | undefined, changes: any) {
        // Stop here if we couldn't find a matching record.
        if (entity == undefined) {
            console.log("SignalR update failed, could not find id");

            const error = "SpreadsheetChangeManager.changeValue no such record or field";
            // TODO: not sure if we should throw an exception
            TwineException.logException(error);
            return;
        }

        console.log("Received SignalR update for entity with type '" + entity.typeDisplayName + "' and id of '" + entity.id + "' at " + this.dateText() + " Changes: " + changes);

        let entityId = entity.id;

        // No need for the hasOwnProperty check here.  DTOs only have their own properties.
// ReSharper disable once MissingHasOwnPropertyInForeach
        for (let key in changes) {
            // Changes from outside go directly into fields, without causing recalcs and such.  We presume anything
            // sent to us is a valid change and that if a recalc would normally be invoked, those changes are coming
            // along behind this change.
            // TODO: verify that this is true!  If not, this code needs to act more like the code on cellEditEnded
            entity.setFieldValue(key, changes[key]);
            this._viewState.notifyFieldChanged(entity, key);
        };
    }

    private isDtoValid(dto: Object, estimate: Estimate): boolean {
        const nameof = <T>(name: keyof T) => name;

        if (dto != undefined && estimate != undefined && estimate.id == dto[nameof<EstimatingEntity>("estimateId")])
            return true;

        return false;
    }

    private recordsAddedTimerExpired(): void {
        this._recordsAddedTimer = 0;

        // check to see if any of the changes apply to the current view, and if so tell the view to rebuild
        if (this._recordsAdded) {
            let currentViewUpdated = this._recordsAdded.any(vr => vr.getRecType() == this._viewState.viewRecTypeId);
            if (currentViewUpdated)
                this._viewState.reloadRows();

            this._recordsAdded.clear();
        }
    }

    //
    private recordAdded(added: ViewRec): void {
        if (added && this._recordsAdded) {
            if (this._recordsAdded)
                this._recordsAdded.push(added);
        }

        // Wait a bit before we react to changes made.
        // If there is a timer already, cancel and restart - another change came in
        if (this._recordsAddedTimer != undefined)
            clearTimeout(this._recordsAddedTimer);

        this._recordsAddedTimer = this._windowProvider.window.setTimeout(() => this.recordsAddedTimerExpired(), this._recordsAddedMilliPause);
        }
    }
