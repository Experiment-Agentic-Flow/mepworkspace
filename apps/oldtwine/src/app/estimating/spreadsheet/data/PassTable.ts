import { EstimatingEntity, TwineRec } from './EstRec';
import { Estimate } from './Estimate';
import { EstimateItem } from './EstimateItem';
import { Formula } from './Formula';
import { FormulaVariableValue } from './FormulaVariableValue';
import { FormulaVariable } from './FormulaVariable';
import { FormulaPass } from './FormulaPass';
import { PassTableRow } from './PassTableRow';
import { ViewInfo, ViewColumn } from '../view/ViewInfo'
import { ViewRecParent } from '../view/ViewUtils'
import { FieldInfo } from '../data/FieldInfo'
import { RepositoryById } from "./RepositoryById";

export class PassTable implements ViewRecParent {
    static typeDisplayName = "PassTable"; // nomenclature
    static typeId = "PassTable"; // TODO: fix this temp stuff

    public id: number;
    public name: string;

    public passTableRows: RepositoryById<PassTableRow>;
    public estimate: Estimate;
    public estimateItem: EstimateItem;
    public viewInfo: ViewInfo;
    public viewInfoChanged: (viewInfo: ViewInfo) => void;

    constructor(estimateItem: EstimateItem) {
        if (estimateItem == undefined || estimateItem.estimate == undefined)
            throw ("Must have estimateItem and estimateItem.estimate");

        this.estimateItem = estimateItem;
        this.estimate = estimateItem.estimate;
        this.passTableRows = new RepositoryById<PassTableRow>(undefined, undefined);

    }

    // satisfy ViewRecParent, not using this though
    public setFieldValue(fieldName: string, value: any) {
    }

    // satisfy ViewRecParent, not using this though
    public getFieldValue (fieldName: string): any {
        return 0;
    }

    // satisfy ViewRecParent, not using this though
    public getFieldInfoList(typeId: string): FieldInfo[] {
        return [];
    }

    public getAllChildren(typeId: string): PassTableRow[] {
        return this.passTableRows.getAll();
    }

    public createRows() {
        let formula = this.estimateItem.formula;

        // start fresh every time
        this.passTableRows.clear();

        if (formula && this.estimateItem && this.estimate) {
            let variables = formula.formulaVariables.getAll();
            let maxOrder = 0;
            variables.forEach(fv => {
                if (fv.order > maxOrder)
                    maxOrder = fv.order;

                this.passTableRows.add(new PassTableRow(this.estimate, this, fv));
            });

            // TODO: remove? - this is just temp to show a "Result" row in the grid.  We might
            // want to use the spread "footer" to display this instead, or some other controls
            if (true) {
                let result = new FormulaVariable(this.estimate, 0);
                result.name = "Result";
                result.unit = "";
                result.order = maxOrder + 1;

                if (this.estimateItem.formula)
                    result.unit = this.estimateItem.formula.unit;

                this.passTableRows.add(new PassTableRow(this.estimate, this, result));
            }
        }
    }

    public onViewInfoChanged(callback: (viewInfo: ViewInfo) => void) {
        this.viewInfoChanged = callback;
    }

    public setViewInfo(viewInfo: ViewInfo) {
        this.viewInfo = viewInfo;
        this.resetViewInfoColumns();
    }

    // locate the template column, which references "formulaVariableValues[0].value" and is hidden
    private findPassColumnTemplate(viewInfo: ViewInfo): ViewColumn | undefined {
        const nameof = <T>(name: keyof T) => name;
        let fieldNamePassColumn = nameof<PassTableRow>("formulaVariableValues") + "[0]." + nameof<FormulaVariableValue>("value");
        let column = viewInfo.columns.firstOrDefault(c => c.fieldName == fieldNamePassColumn && c.hidden);

        return column;
    }

    // locate the new pass column
    private findPassColumnNewPass(viewInfo: ViewInfo): ViewColumn | undefined {
        const nameof = <T>(name: keyof T) => name;
        let fieldNameNewPassColumn = nameof<PassTableRow>("formulaVariableValueNewPass") + "." + nameof<FormulaVariableValue>("value");
        let column = viewInfo.columns.firstOrDefault(c => c.fieldName == fieldNameNewPassColumn);

        return column;
    }

    // given a template column, make a pass column
    private createPassColumn(templateColumn: ViewColumn, passIndex: number): ViewColumn {
        const nameof = <T>(name: keyof T) => name;
        let columnPass = new ViewColumn(templateColumn.fieldName, templateColumn.dataType, templateColumn.fieldDisplayName, templateColumn.width, templateColumn.align, templateColumn.format, templateColumn.isReadOnly);

        columnPass.fieldName = columnPass.fieldName.replace("0", passIndex.toString());
        columnPass.fieldDisplayName = columnPass.fieldDisplayName.replace("#", (passIndex+1).toString());

        return columnPass;
    }

    // strip out any existing pass columns
    private removePassColumns(viewInfo: ViewInfo) {
        const nameof = <T>(name: keyof T) => name;
        let fieldNamePassColumnStart = nameof<PassTableRow>("formulaVariableValues") + "[";
        let fieldNamePassColumnEnd = "]." + nameof<FormulaVariableValue>("value");
        let fieldNamePassColumnEndId = "]." + nameof<FormulaVariableValue>("id");

        let templateColumn = this.findPassColumnTemplate(viewInfo);

        for (let colIndex = viewInfo.columns.length - 1; colIndex >= 0; --colIndex) {
            let column = viewInfo.columns[colIndex];

            if (column == templateColumn)
                continue;

            if (column.fieldName.startsWith(fieldNamePassColumnStart) &&
                (column.fieldName.endsWith(fieldNamePassColumnEnd) || column.fieldName.endsWith(fieldNamePassColumnEndId))) {
                viewInfo.columns.removeAtIndex(colIndex);
            }
        }
    }

    // go through the viewInfo and strip out any pass columns, then insert the actual existing
    // pass columns for this passTable.  Also fix up the numbers on the columns, so they will
    // say something nice like "Pass 1", "Pass 2", etc.  This is based on the special template 
    // column (which is hidden) that is assumed to be in the viewInfo 
    public resetViewInfoColumns() {
        const nameof = <T>(name: keyof T) => name;
        let viewInfo = this.viewInfo;
        let templateColumn = this.findPassColumnTemplate(viewInfo);

        if (templateColumn) {
            let indexTemplate = viewInfo.columns.indexOf(templateColumn);
        
            if (indexTemplate >= 0) {
                let positionToInsert = indexTemplate + 1;
                let passes = this.estimateItem.formulaPasses.getAll();
                let numberOfPasses = passes.length;

                this.removePassColumns(viewInfo);

                for (let ix = 0; ix < numberOfPasses; ++ix) {
                    let columnPass = this.createPassColumn(templateColumn, ix);
                    viewInfo.columns.splice(positionToInsert, 0, columnPass);
                    ++positionToInsert;

                    // TODO: remove this, it is for debugging
                    let columnId = this.createPassColumn(templateColumn, ix);
                    columnId.fieldName = columnId.fieldName.replace(nameof<FormulaVariableValue>("value"), nameof<FormulaVariableValue>("id"))
                    columnId.fieldDisplayName += " id";
                    columnId.width = columnId.width / 3;
                    viewInfo.columns.splice(positionToInsert, 0, columnId);
                    ++positionToInsert;
                }
            }
        }

        this.viewInfoChanged(viewInfo);
    }

    public addPassColumn(formulaPass: FormulaPass) {
        const nameof = <T>(name: keyof T) => name;
        let viewInfo = this.viewInfo;

        let templateColumn = this.findPassColumnTemplate(viewInfo);
        let newPassColumn = this.findPassColumnNewPass(viewInfo);
        if (templateColumn && newPassColumn) {
            let indexInsert = viewInfo.columns.indexOf(newPassColumn);

            if (indexInsert >= 0) {
                //TODO: if passes someday contain their index as a field, we could do away with this 
                let passes = this.estimateItem.formulaPasses.getAll();
                let passIndex = passes.length - 1;
                //let passIndex = formulaPass.passIndex;

                let columnPass = this.createPassColumn(templateColumn, passIndex);

                viewInfo.columns.splice(indexInsert, 0, columnPass);
            }
        }

        this.viewInfoChanged(viewInfo);
    }

    private recalculateTotalsColumn() {
        this.passTableRows.forEach(passTableRow => {
            if (passTableRow.formulaVariableValuesTotal == undefined)
                passTableRow.formulaVariableValuesTotal = new FormulaVariableValue(this.estimate, 0);

            passTableRow.formulaVariableValuesTotal.value = 0;
            passTableRow.formulaVariableValues.forEach(fvv => {
                if (fvv != undefined && fvv.value != undefined)
                    passTableRow.formulaVariableValuesTotal.value += fvv.value;
            });
        });
    }

	public formulaVariableValueAdded(formulaVariableValue: FormulaVariableValue) {
		this.recalculateTotalsColumn();
	}

	public formulaVariableValueUpdated(formulaVariableValue: FormulaVariableValue) {
		this.recalculateTotalsColumn();
	}
}


