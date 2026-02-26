import { UnitBase, UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { Formula, FormulaMetaData } from './formula';
import { FormulaTools } from './formula-tools';
import { Variable } from './variable';

// TODO: Fix commented out cases and restore thresholds
describe('formulaTools', () => {
    const formula = new Formula();
    const variable1 = new Variable();
    const variable2 = new Variable();
    const unitTypeDisplayName = "Length";
    const unitTypeDefinition = "Length";
    const unitName = "Feet";
    const unitCode = "ft";

    beforeEach(() => {

        variable1.name = "Length";
        variable1.unit = "ft";
        variable2.name = "Width";
        variable2.unit = "ft";

        formula.id = "1";
        formula.name = "test";
        formula.variables = [variable1, variable2];
        formula.unit = "sqft";
        formula.formulaDefinition = "Length * Width";
    });

    it('should replaceStrings', () => {
        let result = FormulaTools.replaceStrings("no string here");
        expect(result.replaced.length).toBe(0);

        const input = "123\"hello\"";
        result = FormulaTools.replaceStrings(input);
        expect(result.replaced[0]).toBe("\"hello\"");
        const output = FormulaTools.restoreStrings(result.result, result.replaced);
        expect(output).toBe(input);

    });

    it('should createAutoFormulaFromFormulaId', () => {
        const unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
        unitByCodeRepository.addByKey(UnitWithCode.createBasic("sqft", "Square Feet", "Area", ""), "sqft")
        unitByCodeRepository.addByKey(UnitWithCode.createBasic("", "Number", "Number", ""), "")

        let formulaId = Formula.autoformulaIdPrefix + "sqft";
        let formula = FormulaTools.createAutoFormulaFromFormulaId(formulaId, (code: string) => unitByCodeRepository.getByKey(code));
        expect(formula.unit).toEqual("sqft");

        formulaId = Formula.autoformulaIdPrefix + "Number";
        formula = FormulaTools.createAutoFormulaFromFormulaId(formulaId, (code: string) => unitByCodeRepository.getByKey(code));
        expect(formula.unit).toEqual("Number");
    });    

    it('should createAutoFormula', () => {
        let unitWithCode = {code: unitCode, name: unitName, unitTypeDisplayName: unitTypeDisplayName, unitTypeDefinition: unitTypeDefinition};
        let formulaDto = FormulaTools.createAutoFormula(unitWithCode.code, (code: string) => unitWithCode, "");
        expect(formulaDto.name).toBe(unitTypeDisplayName + " - " + unitName);

        unitWithCode = {code: unitCode, name: "", unitTypeDisplayName: unitTypeDisplayName, unitTypeDefinition: unitTypeDefinition};
        formulaDto = FormulaTools.createAutoFormula(unitWithCode.code, (code: string) => unitWithCode, "");
        expect(formulaDto.name).toBe(unitTypeDisplayName + " - " + unitCode);

        unitWithCode = {code: "", name: unitName, unitTypeDisplayName: unitTypeDisplayName, unitTypeDefinition: unitTypeDefinition};
        formulaDto = FormulaTools.createAutoFormula(unitWithCode.code, (code: string) => unitWithCode, "");
        expect(formulaDto.name).toBe(unitTypeDisplayName + " - " + unitName);

        unitWithCode = {code: unitCode, name: unitName, unitTypeDisplayName: "", unitTypeDefinition: unitTypeDefinition};
        formulaDto = FormulaTools.createAutoFormula(unitWithCode.code, (code: string) => unitWithCode, "");
        expect(formulaDto.name).toBe(unitName);

        unitWithCode ={code: unitCode, name: "", unitTypeDisplayName: "", unitTypeDefinition: unitTypeDefinition};
        formulaDto = FormulaTools.createAutoFormula(unitWithCode.code, (code: string) => unitWithCode, "");
        expect(formulaDto.name).toBe(unitCode);

        formulaDto = FormulaTools.createAutoFormula(unitWithCode.code, (code: string) => undefined, "");
        expect(formulaDto.name).toBe(unitCode);

    });


    it('should replace restore rename', () => {

        let definition: string;
        const commentDefinition = "/*comment*/ //comment2";
        const stringDefinition = "test \"hello\" goodbye";
        const variablesDefinition = "test test 1 test 12";

        definition = commentDefinition;
        const comments = FormulaTools.replaceComments(definition);
        expect(comments.result).toBe("/*[[@@@0@@@]]*/ //[[@@@1@@@]]");

        // round trip
        definition = FormulaTools.restoreComments(comments.result, comments.replaced);
        expect(definition).toBe(commentDefinition);

        definition = stringDefinition;
        const strings = FormulaTools.replaceStrings(definition);
        expect(strings.result).toBe("test \"[[@@0@@]]\" goodbye");

        // round trip
        definition = FormulaTools.restoreStrings(strings.result, strings.replaced);
        expect(definition).toBe(stringDefinition);

        definition = variablesDefinition;
        definition = FormulaTools.replaceVariableNamesWithShortNames(definition, ["test 1", "test 12"]);
        expect(definition).toBe("test $1 $2");

        // round trip
        definition = FormulaTools.replaceVariableShortNamesWithNames(definition, ["test 1", "test 12"]);
        expect(definition).toBe(variablesDefinition);

        const formulaNames = [];
        definition = variablesDefinition;
        definition = FormulaTools.renameVariableInDefinition(["test 1", "test 12"], formulaNames, definition, "test 12", "test 11");
        expect(definition).toBe("test test 1 test 11");

    });

    it('should unitTypesMatch', () => {
        const units: {code: string; name: string; unitTypeDefinition: string}[] = [{code: "ft", name: "Foot", unitTypeDefinition: "Length"}, {code: "sqft", name: "2Foot", unitTypeDefinition: "Area"} ];

        let diff = ! FormulaTools.unitTypesMatch("ft", "sqft", units);
        expect(diff).toBe(true);

        diff = ! FormulaTools.unitTypesMatch("ft", "", units);
        expect(diff).toBe(true);

        diff = ! FormulaTools.unitTypesMatch("", "ft", units);
        expect(diff).toBe(true);

        diff = ! FormulaTools.unitTypesMatch("ft", "ft", units);
        expect(diff).toBe(false);

    });

    it('should remove comments', () => {
        const text = "length + width /* comment 1 */ + height // end comment";
        const result = FormulaTools.removeComments(text);
        expect(result).toBe("length + width  + height ");
      });        

    it('should check toIdentifier', () => {
        let text = "length of bar";
        let result = FormulaTools.toIdentifier(text);
        expect(result).toBe("length_of_bar");

        text = "1 more time";
        result = FormulaTools.toIdentifier(text);
        expect(result).toBe("_1_more_time");
    });

    // it('should delete variable', () => {
    //     let text = "length + width";
    //     let result = FormulaTools.updateDefinitionOnVariableDelete([new Variable("length"), new Variable("width")], ["support"],  text, new FormulaMetaData(), "width", "deleted");
    //     expect(result).toBe("length + deleted");
    // });
  })

