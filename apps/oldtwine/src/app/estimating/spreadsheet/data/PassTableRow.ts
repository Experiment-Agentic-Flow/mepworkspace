import { EstimatingEntity, TwineRec } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { Formula } from './Formula';
import { FormulaVariableValue } from './FormulaVariableValue';
import { FormulaVariable } from './FormulaVariable';
import { FormulaPass } from './FormulaPass';
import { PassTable } from './PassTable';
import { FieldUtils, FieldsLoader, FieldInfo } from "./FieldInfo"

export class PassTableRow extends EstimatingEntity {
    static typeDisplayName = "PassTableRow"; // TODO: nomenclature
    static typeId = "PassTableRow"; // TODO: fix this temp stuff

    passTable: PassTable;
    name: string;
    unit: string;
    formulaVariable: FormulaVariable;
    estimateItem: EstimateItem;
    formulaVariableValues: FormulaVariableValue[];
	formulaVariableValuesTotal: FormulaVariableValue; // maybe
    formulaVariableValueNewPass: FormulaVariableValue;

    constructor(estimate: Estimate, passTable: PassTable, formulaVariable: FormulaVariable) {
        super(estimate, PassTableRow.typeId, formulaVariable.id);

        this.passTable = passTable;

        let estimateItem = passTable.estimateItem;

        if (estimateItem == undefined || estimateItem.estimate == undefined || formulaVariable == undefined)
            throw ("Must have estimateItem, estimateItem.estimate, formulaVariable");

        const nameof = <T>(name: keyof T) => name;
        let formulaVariableValuesName = nameof<PassTableRow>("formulaVariableValues");
        
        this.estimateItem = estimateItem;
        this.formulaVariable = formulaVariable;

        this.formulaVariableValues = [];
		this.formulaVariableValuesTotal = new FormulaVariableValue(estimateItem.estimate, 0);
        this.formulaVariableValuesTotal.value = 0;

        if (this.estimateItem != undefined) {
            //let passes = this.estimateItem.getFormulaPassesAsArray();
            let index = 0;
            this.estimateItem.formulaPasses.forEach(pass => {
                let formulaVariableValue = pass.formulaVariableValues.firstOrDefault(v => v.variableId == formulaVariable.id);
                if (formulaVariableValue != undefined) {
                    this.formulaVariableValues[index] = formulaVariableValue;
                    this.formulaVariableValuesTotal.value += formulaVariableValue.value;
                } else {
                    /* TODO maybe?
                    if (formulaVariable.defaultValue) {
                        formulaVariableValue = this.createFormulaVariableValue(pass, this.formulaVariable);
                        if (formulaVariableValue) {
                            formulaVariableValue.value = formulaVariable.defaultValue;
                            this.formulaVariableValues[index] = formulaVariableValue;
                            this.formulaVariableValuesTotal.value += formulaVariableValue.value;
                        }
                    }
                    */
                }

                ++index;
            });
        }

        this.name = formulaVariable.name;
        this.unit = formulaVariable.unit;
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        const nameof = <T>(name: keyof T) => name;

        let allowed = false;

        if (this.formulaVariable && this.formulaVariable.id > 0) {
            let valueNameArray = nameof<PassTableRow>("formulaVariableValues");
            let valueNameNew = nameof<PassTableRow>("formulaVariableValueNewPass");
            let valueNameEnd = nameof<FormulaVariableValue>("value");

            allowed = (fieldName.startsWith(valueNameArray) || fieldName.startsWith(valueNameNew)) && fieldName.endsWith(valueNameEnd);
        }

        return allowed;
    }

    // Break down a variableValue field name into parts.  If this is not a variableValue field, return undefined
    // This will decompose something like "formulaVariableValues[3].value" into the third formulaVariableValue 
    // record in this passTable row, the pass it represents, the index found, along with the field "value".
    public getVariableValueFromFieldName(passTableRow: PassTableRow, fieldName: string): FormulaVariableValueAndFieldName | undefined {
        const nameof = <T>(name: keyof T) => name;
        let formulaVariableValue: FormulaVariableValue | undefined;
        let formulaPass: FormulaPass | undefined;
        let fieldNameOfNewPass = nameof<PassTableRow>("formulaVariableValueNewPass");

        if (fieldName.startsWith(fieldNameOfNewPass)) {
            let parts = fieldName.split(".");

            if (parts.length != 2)
                return undefined;

            let length = passTableRow.passTable.estimateItem.formulaPasses.length;
            let index = length;
            return new FormulaVariableValueAndFieldName(formulaVariableValue, formulaPass, index, parts[1]);
        }


        let valueArrayFieldName = nameof<PassTableRow>("formulaVariableValues");
        let regexp = new RegExp("^" + valueArrayFieldName + "\\s*\\[\\s*(\\d+)\\s*\\]");
        //let regexp = new RegExp("^" + valueArrayFieldName + "(\\d+)");

        //if (!fieldName.startsWith(valueArrayFieldName/* + "["*/))
        if (!fieldName.startsWith(valueArrayFieldName))
            return undefined;

        let parts = fieldName.split(".");

        if (parts.length < 2)
            return undefined;

        let results = regexp.exec(fieldName);
        if (results == null || results.length < 2)
            return undefined;

        let indexText = results[1];
        let index = parseInt(indexText);

        let passes = passTableRow.estimateItem.formulaPasses.getAll();
        passes.sort((p1: FormulaPass, p2: FormulaPass) => p1.order - p2.order);

        if (index >= 0 && index < passes.length)
            formulaPass = passes[index];

        let lookup = FieldUtils.getValueFromPropertyPath(passTableRow, parts[0]);
        if (lookup !== undefined)
            formulaVariableValue = lookup as FormulaVariableValue;

        return new FormulaVariableValueAndFieldName(formulaVariableValue, formulaPass, index, parts[1]);
    }

    public resolveToUpdateableEntityAndField(passTableRow: PassTableRow, fieldName: string): { entity: EstimatingEntity, fieldName: string } | undefined {
        let fvvf = this.getVariableValueFromFieldName(passTableRow, fieldName);

        if (fvvf && fvvf.formulaVariableValue)
            return { entity: fvvf.formulaVariableValue, fieldName: fvvf.fieldName };

        return undefined;
    }


    private createFormulaVariableValue(formulaPass: FormulaPass, formulaVariable: FormulaVariable): FormulaVariableValue | undefined {
        if (formulaPass.estimate == undefined)
            return undefined;

        let estimate = formulaPass.estimate as Estimate;

        let formulaVariableValue = new FormulaVariableValue(estimate, estimate.getNextNewRecordId());

        formulaVariableValue.formulaPass = formulaPass;
        formulaVariableValue.formulaVariable = formulaVariable;

        estimate.formulaVariableValues.add(formulaVariableValue);

        formulaPass.formulaVariableValues.add(formulaVariableValue);

        estimate.newRecordCreated(formulaVariableValue);

        return formulaVariableValue;
    }

    private createFormulaPass(estimateItem: EstimateItem): FormulaPass | undefined {
        if (this.estimateItem == undefined)
            return undefined;

        if (this.estimateItem.estimate == undefined)
            return undefined;

        let estimate = this.estimateItem.estimate as Estimate;

        let formulaPass = new FormulaPass(estimate, estimate.getNextNewRecordId());

        formulaPass.estimateItem = estimateItem;
        estimateItem.formulaPasses.add(formulaPass);

        estimate.newRecordCreated(formulaPass);

        return formulaPass;
    }

    public getFieldValue(fieldName: string): any {
        let found = 0;
        if (fieldName.indexOf("order") < 0)
            found = 1;

        let value = FieldUtils.getValueFromPropertyPath(this, fieldName);

        return value;
    }

    public setFieldValue(fieldName: string, value: any): any {
        const nameof = <T>(name: keyof T) => name;
        // Decompose the fieldname path and make sure the parts of the path exist, and if no create them so that 
        // we have a place to put the value the user just typed

        let vvf = this.getVariableValueFromFieldName(this, fieldName);
        if (vvf) {
            let passWasCreated = false;

            if (vvf.formulaPass == undefined) {
                vvf.formulaPass = this.createFormulaPass(this.estimateItem);
                passWasCreated = true;
            }

            if (vvf.formulaVariableValue == undefined && vvf.formulaPass != undefined) {
                vvf.formulaVariableValue = this.createFormulaVariableValue(vvf.formulaPass, this.formulaVariable);
                if (vvf.formulaVariableValue != undefined) {
                        const nameof = <T>(name: keyof T) => name;

                    this.formulaVariableValues[vvf.passIndex] = vvf.formulaVariableValue as FormulaVariableValue;
                    if (vvf.fieldName == nameof<FormulaVariableValue>("value")) {
                            if (value == undefined)
                                value = 0;
                        }
                    }
                }

            if (passWasCreated && vvf.formulaPass) {
                this.passTable.addPassColumn(vvf.formulaPass);
            }
        }

        return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
    }
}

export class FormulaVariableValueAndFieldName {
    formulaVariableValue: FormulaVariableValue | undefined;
    formulaPass: FormulaPass | undefined;
    passIndex: number;
    fieldName: string;

    constructor(formulaVariableValue: FormulaVariableValue | undefined, formulaPass: FormulaPass | undefined, passIndex: number, fieldName: string) {
        this.formulaVariableValue = formulaVariableValue;
        this.formulaPass = formulaPass;
        this.passIndex = passIndex;
        this.fieldName = fieldName;
    }
}

