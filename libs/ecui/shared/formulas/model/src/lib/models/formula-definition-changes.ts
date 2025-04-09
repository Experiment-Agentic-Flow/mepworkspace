import { FormulaMetaData} from './formula';

// set the id and then any fields that have changed - un-changed fields should be undefined
export class FormulaDefinitionChanges {
    id: string;
    formulaDefinition: string;
    //formulaMetaData: string;
    formulaMetaData: FormulaMetaData;
    unit: string;

    constructor(id: string) {
        this.id = id;
    }
}
