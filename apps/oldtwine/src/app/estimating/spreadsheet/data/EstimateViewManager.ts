import { DataType } from 'wijmo/wijmo';
import { Estimate } from './Estimate'
import { EstimateItem, EstimateItemGroupRow, CostTypeAndFieldName } from './EstimateItem'
import { EstimatingEntity, TwineRec } from './EstRec'
import { WbsItem, WbsItemGroupRow } from './WbsItem'
import { WbsType } from './WbsType'
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { Formula } from './Formula'
import { FormulaPass } from './FormulaPass'
import { FormulaVariable } from './FormulaVariable'
import { FormulaVariableChoice } from './FormulaVariableChoice'
import { FormulaVariableValue } from './FormulaVariableValue'
//import { UnitOfMeasure } from './UnitOfMeasure'
//import { UnitOfType } from './UnitOfType'
import { WbsLink } from './WbsLink'
import { PassTable } from './PassTable'
import { PassTableRow } from './PassTableRow'

import { ViewUtils, ViewRecManager, ViewRec, ViewRecParent, BasicViewRec, FieldValueRec } from '../view/ViewUtils'
import { ViewInfo } from '../view/ViewInfo'
import { FieldUtils, FieldsLoader, FieldInfo, TemplateFieldInfo } from './FieldInfo'
import { ViewState } from '../view/ViewState'
import { MessageService } from '../../../../common/messaging/MessageService';
import { Row } from '../view/ViewTable'
import { UpdateToEstimate } from '../services/UpdateToEstimate';
import { AddItemToEstimate } from '../services/AddItemToEstimate';
import { TwineException } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException";
import { RepositoryById } from "./RepositoryById";


export class EstimateViewManager implements ViewRecManager {
    constructor(
        public estimate: Estimate,
        public updateToEstimate: UpdateToEstimate,
        public viewState: ViewState,
        public viewRecParent: ViewRecParent | undefined,
        public viewRecTypeId: string) {
    }

    fieldWasChanged(entity: EstimatingEntity, fieldName: string, changeMethod: string): boolean {
        let changedByUser = "Dan"; // TODO: get this from somewhere
        let resolved = FieldUtils.resolveRecordAndPropertyPath(entity, fieldName);

        if (resolved) {
            entity = resolved.record;
            fieldName = resolved.fieldName;
        }

        this.updateToEstimate.updateItem(entity, [fieldName], changedByUser, changeMethod);
        return true;
    }


    refreshRows(viewRecTypeId: string): Promise<Array<Row>> {
        let recTypeId = viewRecTypeId;
        let addPlaceholderItems: boolean = false;
        let estimate: Estimate | undefined;
        let viewRecs: ViewRec[] = [];
        let rep: RepositoryById<ViewRec> | undefined;

        if (this.viewRecParent == undefined)
            throw "Missing viewRecParent on EstimateViewManager";

        if (this.viewRecParent instanceof EstimatingEntity)
            estimate = (this.viewRecParent as EstimatingEntity).estimate;
        else if (this.viewRecParent instanceof Estimate)
            estimate = (this.viewRecParent as Estimate);

        //if (this.viewRecTypeId == WbsItem.typeId) {
        //    let wbsType = this.viewRecParent as WbsType;
        //    if (wbsType.estimate != undefined) {
        //        estimate = wbsType.estimate;
        //        viewRecs = wbsType.wbsItems.getAll();
        //        ///*
        //        //                    if (addPlaceholderItems && estimate && wbsType.parentWbsType && viewRecs != undefined) {
        //        //                        let estimate2 = estimate as Estimate;
        //        //                        let parents = wbsType.parentWbsType.getWbsItemsAsArray();
        //        //                        parents.forEach((parentWbsItem) => {
        //        //                            let addRec = new WbsItemToAddPlaceholder(estimate2.id,
        //        //                                estimate2.getNextNewRecordId(),
        //        //                                parentWbsItem.id);
        //        //                            addRec.parentWbsItem = parentWbsItem;
        //        //                            addRec.estimate = estimate2;
        //        //                            addRec.wbsType = wbsType;
        //        //                            addRec.wbsTypeId = wbsType.id;
        //        //                            viewRecs.push(addRec);
        //        //                        });
        //        //                    }
        //        //*/
        //    }
        //} else if (this.viewRecTypeId == EstRecType.PassTableRow) {
        //    let passTable = this.viewRecParent as PassTable;
        //    if (passTable.estimateItem.estimate != undefined) {
        //        estimate = passTable.estimateItem.estimate;
        //        viewRecs = passTable.passTableRows.getAll();
        //    }
        //} else {
        //    estimate = this.viewRecParent as Estimate;
        //    let rep = estimate.getRepositoryByRecTypeId(viewRecTypeId);
        //    if (rep)
        //        viewRecs = rep.getAll();
        //}

        viewRecs = this.viewRecParent.getAllChildren(viewRecTypeId);

        if (estimate != undefined && viewRecs) {
            // Have to store the estimate as const so the lambda below knows it has a value.
            const estimateHack = estimate;
            return this.viewState.setViewRecs(
                viewRecTypeId,
                viewRecs,
                (id: number, recTypeId: string, optTemplateRec?: EstimatingEntity) => estimateHack.gridGroupRowFactory(id,
                    recTypeId,
                    optTemplateRec));
        }

        return this.viewState.setViewRecs(
            recTypeId,
            [],
            (id: number, recTypeId: string, optTemplateRec?: EstimatingEntity) => new BasicViewRec(0, recTypeId, id));

        //return new Promise<Array<Row>>((resolve, reject) => { reject(Error("No estimate or records for setViewRecs()")); });
    }

    setViewInfo(viewInfo: ViewInfo): boolean {
        let typeChanged = viewInfo.viewRecTypeId !== this.viewRecTypeId;

        if (this.viewRecTypeId != viewInfo.viewRecTypeId) {
            let estimate: Estimate | undefined;
            let wbsType: WbsType | undefined;
            let passTable: PassTable | undefined;
            if (this.viewRecParent instanceof WbsType) {
                wbsType = this.viewRecParent as WbsType;
                estimate = wbsType.estimate as Estimate;
            } else if (this.viewRecParent instanceof PassTable) {
                passTable = this.viewRecParent as PassTable;
                estimate = passTable.estimateItem.estimate as Estimate;
            } else {
                estimate = this.viewRecParent as Estimate;
            }

            if (viewInfo.viewRecTypeId == WbsItem.typeId) {
                if (viewInfo.viewRecSubTypeCode && estimate != undefined) {
                    let findWbsType = estimate.getWbsTypeByCode(viewInfo.viewRecSubTypeCode);
                    if (findWbsType != null)
                        wbsType = findWbsType;
                }

                if (wbsType == undefined && estimate != undefined) {
                    wbsType = estimate.getKeyWbsType();
                }

                if (wbsType != undefined)
                    this.viewRecParent = wbsType;
            } else if (viewInfo.viewRecTypeId == PassTableRow.typeId) {
                if (estimate != undefined && estimate.currentEstimateItem != undefined)
                    this.viewRecParent = estimate.currentEstimateItem.passTable;
            } else {
                if (estimate != undefined)
                    this.viewRecParent = estimate;
            }
        } else if (this.viewRecTypeId == WbsItem.typeId) {
            let wbsType = this.viewRecParent as WbsType;
            let estimate = wbsType.estimate;
            if (viewInfo.viewRecSubTypeCode && estimate != undefined) {
                let findWbsType = estimate.getWbsTypeByCode(viewInfo.viewRecSubTypeCode);
                if (findWbsType != null)
                    wbsType = findWbsType;
            }

            this.viewRecParent = wbsType;

            typeChanged = true;
        }

        return typeChanged;
    }

    createBlankItem(typeId: string): ViewRec | undefined {
        let estimate: Estimate | undefined;
        let wbsTypeForWbsItem: WbsType | undefined = undefined;
        let entityToAdd: EstimatingEntity | undefined = undefined;

        if (typeId === EstimateItem.typeId) {
            estimate = this.viewRecParent as Estimate;
            let estimateItem = new EstimateItem(estimate, estimate.getNextNewRecordId());
            estimate.wbsTypes.forEach(wbsType => {
                let unassignedWbsItem = wbsType.unassignedWbsItem;
                if (unassignedWbsItem && unassignedWbsItem.wbsType && unassignedWbsItem.wbsType.code)
                    estimateItem.wbsItems[unassignedWbsItem.wbsType.code] = unassignedWbsItem;
            });

            estimate.estimateItems.add(estimateItem);

            entityToAdd = estimateItem;

        } else if (typeId === WbsItem.typeId) {
            wbsTypeForWbsItem = this.viewRecParent as WbsType;
            if (wbsTypeForWbsItem && wbsTypeForWbsItem.estimate) {
                estimate = wbsTypeForWbsItem.estimate;
                let wbsItem = new WbsItem(estimate, estimate.getNextNewRecordId(), "", wbsTypeForWbsItem);// TODO: nomenclature

                wbsTypeForWbsItem.wbsItems.add(wbsItem);
                estimate.wbsItems.add(wbsItem);
                entityToAdd = wbsItem;
            }
        } else if (typeId === WbsType.typeId) {
            estimate = this.viewRecParent as Estimate;
            let wbsType = new WbsType(estimate, estimate.getNextNewRecordId(), "", "", 0);  // TODO: nomenclature

            estimate.wbsTypes.add(wbsType);
            entityToAdd = wbsType;

        } else if (typeId === CostType.typeId) {
            estimate = this.viewRecParent as Estimate;
            let costType = new CostType(estimate, estimate.getNextNewRecordId(), "", "", 0);  // TODO: nomenclature

            estimate.costTypes.add(costType);
            entityToAdd = costType;
        } else if (typeId === Formula.typeId) {
            estimate = this.viewRecParent as Estimate;
            let formula = new Formula(estimate, estimate.getNextNewRecordId());  // TODO: nomenclature
            formula.name = "blank"; // TODO: fix
            estimate.formulas.add(formula);
            entityToAdd = formula;
        } else if (typeId === FormulaVariable.typeId) {
            estimate = this.viewRecParent as Estimate;
            let formulaVariable = new FormulaVariable(estimate, estimate.getNextNewRecordId());  // TODO: nomenclature
            formulaVariable.name = "blank"; // TODO: fix

            // hack - attach to first legit formula
            let formula = estimate.formulas.firstOrDefault(f => f.id > 0);
            if (formula) {
                formula.formulaVariables.add(formulaVariable);
                entityToAdd = formulaVariable;
            }

        } else if (typeId === FormulaVariableChoice.typeId) {
            estimate = this.viewRecParent as Estimate;
            let formulaVariableChoice = new FormulaVariableChoice(estimate, estimate.getNextNewRecordId());  // TODO: nomenclature
            formulaVariableChoice.name = "blank"; // TODO: fix

            // hack - attach to first legit formulaVariable
            let formulaVariable = estimate.formulaVariables.firstOrDefault(fv => fv.id > 0);
            if (formulaVariable) {
                formulaVariable.formulaVariableChoices.add(formulaVariableChoice);
                entityToAdd = formulaVariableChoice;
            }
        } else if (typeId === CostItem.typeId) {
            // can't really add cost items this way
            TwineException.logException("can't really add cost items this way"); // TODO: improve
        }

        return entityToAdd;
    }

    //public resolveToRecsAndField(recType: number, id: number, fieldName, recTypeTo: number): { viewRecs: ViewRec[], fieldName: string } {
    public resolveToRecsAndField(entity: EstimatingEntity, fieldName, recTypeIdTo: string): { viewRecs: ViewRec[], fieldName: string } {
        let entities: EstimatingEntity[] = [];
        let estimate: Estimate;
        let typeId = entity.typeId;

        if (recTypeIdTo === typeId)
            entities.push(entity);
        else {
            if (this.viewRecParent instanceof CostType && entity instanceof CostItem && recTypeIdTo === EstimateItem.typeId) {
                let costType = this.viewRecParent as CostType;
                let costItem = entity as CostItem;
                fieldName = EstimateItem.composeCostItemFieldName(costItem, fieldName);
                if (costItem.costType && costItem.estimateItem) {
                    entities.push(costItem.estimateItem);
                }
            } else if (this.viewRecParent instanceof WbsType && entity instanceof WbsItem && recTypeIdTo === EstimateItem.typeId) {
                let wbsType = this.viewRecParent as WbsType;
                let wbsItem = entity as WbsItem;

                fieldName = EstimateItem.composeWbsItemFieldName(wbsItem, fieldName);
                if (this.viewState.viewTable && wbsItem.wbsType) {
                    // WbsItems do not hold a list of estimatitems that they are connectect to, only the other way, so
                    // we need to do a little work.  But that is OK because changes to a Wbs Name or Code or Qty are actually pretty rare
                    let rowCount = this.viewState.viewTable.getRowCount();
                    let code = wbsItem.wbsType.code;
                    for (let ix = 0; ix < rowCount; ++ix) {
                        let estimateItem = this.viewState.viewTable.getViewRecByIndex(ix) as EstimateItem;
                        if (estimateItem && estimateItem.wbsItems[code] == wbsItem) {
                            entities.push(estimateItem);
                        }
                    }
                }
            }
        }

        return { viewRecs: entities, fieldName: fieldName };
    }

}
