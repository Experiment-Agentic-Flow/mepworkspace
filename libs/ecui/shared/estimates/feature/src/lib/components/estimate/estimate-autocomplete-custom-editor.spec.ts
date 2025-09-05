import { TestBed } from '@angular/core/testing';
import { EstimateAutoCompleteCustomEditor } from './estimate-autocomplete-custom-editor';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_TRANSPILER } from '@jsverse/transloco';
import { LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { CodeAndNameSearchType, NameSearchProvider, NameSearchType, SuggestionSelection } from '@hcworkspace/ecui/ui-common';
import { EstimateItem } from '../../data/EstimateItem';
import { Estimate } from '../../data/Estimate';
import { CostType } from '../../data/CostType';
import { CostItem } from '../../data/CostItem';
import { FormulaSearchProvider, FormulaSearchType } from '@hcworkspace/ecui/shared/components';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';

describe('EstimateAutoCompleteCustomEditor', () => {
    let subject: EstimateAutoCompleteCustomEditor;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
            ],
            providers: [
                    ]
        });
    });

    beforeEach(() => {
        subject = new EstimateAutoCompleteCustomEditor(() => { return true; }, undefined);
        let costTypes = [{ code: "labor", name: "Labor", costCategory: CostCategory.Labor }, { code: "equip", name: "equip", costCategory: CostCategory.Equipment }];
        subject.setCostTypes(costTypes);
    });

    it('should create', () => {
        expect(subject).toBeDefined();
    });

    it("should set Cost Types", () => {
        let costTypes = [{ code: "labor", name: "Labor", costCategory: CostCategory.Labor }, { code: "equip", name: "Equipment", costCategory: CostCategory.Equipment }];
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue("test");
        subject = new EstimateAutoCompleteCustomEditor(() => { return true; }, translocoService);
        subject.setCostTypes(costTypes);

        expect(subject.getPlaceholder("costItemsByCode.labor.labEqRateTableColumnName")).toEqual('test');
        expect(subject.getDisabled("costItemsByCode.labor.labEqRateTableColumnName")).toBeFalsy();
        expect(subject.getSearchProvider("costItemsByCode.labor.labEqRateTableColumnName")).toEqual(new NameSearchProvider());
        expect(subject.getTextLogic("costItemsByCode.labor.labEqRateTableColumnName")).toBeDefined();
        expect(subject.getShowingDropdown("costItemsByCode.labor.labEqRateTableColumnName")).toBeFalsy();
    });

    it("should filter By Labor Equipment Database Id", () => {
        subject.filterByLabEqDatabaseId(undefined);

        subject.filterByLabEqDatabaseId(undefined, LabEqType.Labor);
        subject.filterByLabEqDatabaseId(undefined, LabEqType.Equipment);

        const crewsOrFleets = [{ id: '1', databaseId: "001", code: "101", name: "crew 1", crewMembers: [] }];
        const rateTables = [{ id: '1', databaseId: "001", name: "rate table 1", baseRateColumns: [] }];

        let fleetsSetItemsSpy = spyOn(subject['fleetsSearchProvider'],'setItems');
        let equipmentSetItemsSpy = spyOn(subject['equipmentRateTablesSearchProvider'], "setItems");
        let laborSetItemsSpy = spyOn(subject['laborRateTablesSearchProvider'], "setItems");
        let crewSetItemsSpy = spyOn(subject['crewsSearchProvider'], "setItems");

        subject.setCrews(crewsOrFleets);
        subject.setLaborRateTables(rateTables);
        subject.filterByLabEqDatabaseId("001", LabEqType.Labor);

        subject.setFleets(crewsOrFleets);
        subject.setEquipmentRateTables(rateTables);
        subject.filterByLabEqDatabaseId("001", LabEqType.Equipment);
        expect(fleetsSetItemsSpy).toHaveBeenCalledTimes(5);
        expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(5);
        expect(laborSetItemsSpy).toHaveBeenCalledTimes(5);
        expect(crewSetItemsSpy).toHaveBeenCalledTimes(5);

    });

    it("set and get Labor Equipments Rate Table Columns", () => {
        let brc = { id: '1', name: "brt1" };
        const rateTables = [{ id: '1', databaseId: "001", name: "rate table 1", baseRateColumns: [brc, brc] }];
        let equipmentSetItemsSpy = spyOn(subject['equipmentRateTablesSearchProvider'], "setItems");
        let laborSetItemsSpy = spyOn(subject['laborRateTablesSearchProvider'], "setItems");

        subject.setLaborRateTables(rateTables);
        expect(subject.getLabEqRateTableColumns("001", "rate table 1", LabEqType.Labor)).toEqual([brc]);
        expect(laborSetItemsSpy).toHaveBeenCalledTimes(4);

        subject.setEquipmentRateTables(rateTables);
        expect(subject.getLabEqRateTableColumns("001", "rate table 1", LabEqType.Equipment)).toEqual([]);
        expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(4);
    });

    it("should set and get Initial Value", () => {
        const formula = new Formula();
        formula.id = "1";
        let formulas = [formula];

        let formulaSetItemsSpy = spyOn(subject['formulaSearchProvider'], "setItems");
        subject.setFormulas(formulas);
        expect(formulaSetItemsSpy).toHaveBeenCalledTimes(1);
        subject.setInitialValue({ id: '1' }, "formulaId");

        let keyQuantityTypeSetItemsSpy = spyOn(subject['keyQuantityTypeSearchProvider'], "setItems");
        const keyQuantityTypes = [{ id: "1", name: "KQT 1" }];
        subject.setKeyQuantityTypes(keyQuantityTypes);
        expect(keyQuantityTypeSetItemsSpy).toHaveBeenCalledTimes(1);

        let item = { id: '1', keyQuantityType: 'KQT 1', code: '1', costItemsByCode: {labor: {code: '1'}} };

        subject.setInitialValue({ id: '1' }, "keyQuantityType");
        subject.setInitialValue({ id: '1' }, "costItemsByCode.labor.code");
        subject.setInitialValue(item, "code");

        expect(subject.getInitialValue(item, "formulaId")).toEqual('');
        expect(subject.getInitialValue(item, "keyQuantityType")).toEqual('KQT 1');
        expect(subject.getInitialValue(item, "costItemsByCode.labor.code")).toEqual('1');
        expect(subject.getInitialValue(item, "code")).toBeUndefined();
    });

    it("on Auto Complete Selected - labor", () => {
        const formula = new Formula();
        formula.id = "1";
        formula.name = "test";
        let formulas = [formula];

        let formulaSetItemsSpy = spyOn(subject['formulaSearchProvider'], "setItems");
        subject.setFormulas(formulas);
        expect(formulaSetItemsSpy).toHaveBeenCalledTimes(1);
        let item = { id: '1', formulaId: '1', keyQuantityType: 'kqt', code: '111' } as any;

        subject.setInitialValue(item, "formulaId");
        let suggest = new SuggestionSelection();
        suggest.suggestion = new FormulaSearchType(new Formula(), "test");
        subject.onAutoCompleteSelected(suggest, item, "formulaId");

        const keyQuantityTypes = [{ id: "1", name: "new" }];
        subject.setKeyQuantityTypes(keyQuantityTypes);
        subject.setInitialValue(item, "keyQuantityType");
        suggest.suggestion = new NameSearchType({ name: "new" });
        subject.onAutoCompleteSelected(suggest, item, "keyQuantityType");

        suggest.suggestion = new CodeAndNameSearchType({ code: '1', name: 'db1' }, 'test');
        subject.setInitialValue(item, "costItemsByCode.labor.code");

        let databases = [{ id: "1", name: "db1", type: LabEqType.Labor }];
        let laborDbSetItemsSpy = spyOn(subject['laborDatabasesSearchProvider'], "setItems");
        subject.setLaborDatabases(databases);
        expect(laborDbSetItemsSpy).toHaveBeenCalledTimes(4);

        let laborRtcSetItemsSpy = spyOn(subject['laborRateTableColumnsSearchProvider'], "setItems");
        subject.filterByLabEqRateTableName("1", "rate table 1", LabEqType.Labor);
        expect(laborRtcSetItemsSpy).toHaveBeenCalledTimes(1);

        let laborSetItemsSpy = spyOn(subject['laborRateTablesSearchProvider'], "setItems");
        subject.filterByLabEqDatabaseId("001", LabEqType.Labor);
        expect(laborSetItemsSpy).toHaveBeenCalledTimes(1);

        let spy = spyOn(subject, 'applyUserChange');

        subject.onAutoCompleteSelected(suggest, item, "costItemsByCode.labor.code");
        subject.onAutoCompleteSelected(suggest, item, "costItemsByCode.labor.labEqRateTableColumnName");
        subject.onAutoCompleteSelected(suggest, item, "costItemsByCode.labor.labEqRateTableName");
        subject.onAutoCompleteSelected(suggest, { id: '1' }, "costItemsByCode.labor.labEqDatabaseName");
        expect(spy).toHaveBeenCalledTimes(4);
    });

    
    it("on Auto Complete Selected - equipment", () => {
        const formula = new Formula();
        formula.id = "1";
        formula.name = "test";
        let formulas = [formula];

        let formulaSetItemsSpy = spyOn(subject['formulaSearchProvider'], "setItems");
        subject.setFormulas(formulas);
        expect(formulaSetItemsSpy).toHaveBeenCalledTimes(1);
        let item = { id: '1', formulaId: '1', keyQuantityType: 'kqt', code: '111' } as any;

        subject.setInitialValue(item, "formulaId");
        let suggest = new SuggestionSelection();
        suggest.suggestion = new FormulaSearchType(new Formula(), "test");
        subject.onAutoCompleteSelected(suggest, item, "formulaId");

        const keyQuantityTypes = [{ id: "1", name: "new" }];
        subject.setKeyQuantityTypes(keyQuantityTypes);
        subject.setInitialValue(item, "keyQuantityType");
        suggest.suggestion = new NameSearchType({ name: "new" });
        subject.onAutoCompleteSelected(suggest, item, "keyQuantityType");

        suggest.suggestion = new CodeAndNameSearchType({ code: '1', name: 'db1' }, 'test');
        subject.setInitialValue(item, "costItemsByCode.labor.code");

        let databases = [{ id: "1", name: "db1", type: LabEqType.Equipment }];
        let equipmentDbSetItemsSpy = spyOn(subject['equipmentDatabasesSearchProvider'], "setItems");
        subject.setEquipmentDatabases(databases);
        expect(equipmentDbSetItemsSpy).toHaveBeenCalledTimes(4);

        let equipmentRtcSetItemsSpy = spyOn(subject['equipmentRateTableColumnsSearchProvider'], "setItems");
        subject.filterByLabEqRateTableName("1", "rate table 1", LabEqType.Equipment);
        expect(equipmentRtcSetItemsSpy).toHaveBeenCalledTimes(1);

        let equipmentSetItemsSpy = spyOn(subject['equipmentRateTablesSearchProvider'], "setItems");
        subject.filterByLabEqDatabaseId("001", LabEqType.Equipment);
        expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(1);

        let spy = spyOn(subject, 'applyUserChange');

        subject.onAutoCompleteSelected(suggest, { id: '1' }, "costItemsByCode.equip.code");
        subject.onAutoCompleteSelected(suggest, { id: '1' }, "costItemsByCode.equip.labEqRateTableColumnName");
        subject.onAutoCompleteSelected(suggest, { id: '1' }, "costItemsByCode.equip.labEqRateTableName");
        subject.onAutoCompleteSelected(suggest, { id: '1' }, "costItemsByCode.equip.labEqDatabaseName");
        expect(spy).toHaveBeenCalledTimes(4);
    });

    it("on Auto Complete Entered - labor", () => {
        const formula = new Formula();
        formula.id = "1";
        formula.name = "formula";
        let formulas = [formula];

        subject.setFormulas(formulas);
        let item = { id: '1', formulaId: '1', keyQuantityType: 'KQT 1', costItemsByCode: { labor: { code: '001', labEqRateTableColumnName: 'Rate Table Column Name', labEqRateTableName: 'Rate Table Name' , labEqDatabaseName: 'Database Name' } }, };
        subject.setInitialValue(item, "formulaId");
        subject.onAutoCompleteEntered(item, "formulaId");

        const keyQuantityTypes = [{ id: "1", name: "KQT 1" }];
        subject.setKeyQuantityTypes(keyQuantityTypes);

        let suggest = new SuggestionSelection();
        suggest.suggestion = new FormulaSearchType(new Formula(), "test");
        subject.onAutoCompleteSelected(suggest, item, "keyQuantityType");
        subject.onAutoCompleteEntered(item, "keyQuantityType");

        subject.setInitialValue(item, "costItemsByCode.labor.code");
        let databases = [{ id: "1", name: "db1", type: LabEqType.Labor }];
        let laborDbSetItemsSpy = spyOn(subject['laborDatabasesSearchProvider'], "setItems");
        subject.setLaborDatabases(databases);
        expect(laborDbSetItemsSpy).toHaveBeenCalledTimes(4);

        databases = [{ id: "1", name: "db1", type: LabEqType.Equipment }];
        let equipmentDbSetItemsSpy = spyOn(subject['equipmentDatabasesSearchProvider'], "setItems");
        subject.setEquipmentDatabases(databases);
        expect(equipmentDbSetItemsSpy).toHaveBeenCalledTimes(4);

        let laborRtcSetItemsSpy = spyOn(subject['laborRateTableColumnsSearchProvider'], "setItems");
        subject.filterByLabEqRateTableName("1", "rate table 1", LabEqType.Labor);
        expect(laborRtcSetItemsSpy).toHaveBeenCalledTimes(1);

        let equipmentRtcSetItemsSpy = spyOn(subject['equipmentRateTableColumnsSearchProvider'], "setItems");
        subject.filterByLabEqRateTableName("1", "rate table 1", LabEqType.Equipment);
        expect(equipmentRtcSetItemsSpy).toHaveBeenCalledTimes(1);

        let laborSetItemsSpy = spyOn(subject['laborRateTablesSearchProvider'], "setItems");
        subject.filterByLabEqDatabaseId("001", LabEqType.Labor);
        expect(laborSetItemsSpy).toHaveBeenCalledTimes(1);

        let equipmentSetItemsSpy = spyOn(subject['equipmentRateTablesSearchProvider'], "setItems");
        subject.filterByLabEqDatabaseId("001", LabEqType.Equipment);
        expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(1);
        let spy = spyOn(subject, 'applyUserChange');

        subject.setInitialValue(item, "costItemsByCode.labor.labEqRateTableColumnName");
        subject.setInitialValue(item, "costItemsByCode.labor.labEqRateTableName");
        subject.setInitialValue(item, "costItemsByCode.labor.labEqDatabaseName");

        subject.onAutoCompleteEntered(item, "costItemsByCode.labor.code");
        subject.onAutoCompleteEntered(item, "costItemsByCode.labor.labEqRateTableColumnName");
        subject.onAutoCompleteEntered(item, "costItemsByCode.labor.labEqRateTableName");
        subject.onAutoCompleteEntered(item, "costItemsByCode.labor.labEqDatabaseName");

        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.code");
        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.labEqRateTableColumnName");
        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.labEqRateTableName");
        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.labEqDatabaseName");
        subject.onAutoCompleteEntered(item, "name");

        expect(spy).toHaveBeenCalledTimes(4);
    });

    it("on Auto Complete Entered - equipment", () => {
        const formula = new Formula();
        formula.id = "1";
        let formulas = [formula];

        subject.setFormulas(formulas);
        let item = { id: '1', formulaId: '1', keyQuantityType: 'KQT 1', costItemsByCode: { equip: { code: '001', labEqRateTableColumnName: 'Rate Table Column Name', labEqRateTableName: 'Rate Table Name' , labEqDatabaseName: 'Database Name' } }, };
        subject.setInitialValue(item, "formulaId");
        subject.onAutoCompleteEntered(item, "formulaId");

        const keyQuantityTypes = [{ id: "1", name: "KQT 1" }];
        subject.setKeyQuantityTypes(keyQuantityTypes);
        
        let suggest = new SuggestionSelection();
        suggest.suggestion = new FormulaSearchType(new Formula(), "test");
        subject.onAutoCompleteSelected(suggest, item, "keyQuantityType");
        subject.onAutoCompleteEntered(item, "keyQuantityType");

        subject.setInitialValue(item, "costItemsByCode.equip.code");
        let databases = [{ id: "1", name: "db1", type: LabEqType.Labor }];
        let laborDbSetItemsSpy = spyOn(subject['laborDatabasesSearchProvider'], "setItems");
        subject.setLaborDatabases(databases);
        expect(laborDbSetItemsSpy).toHaveBeenCalledTimes(4);

        databases = [{ id: "1", name: "db1", type: LabEqType.Equipment }];
        let equipmentDbSetItemsSpy = spyOn(subject['equipmentDatabasesSearchProvider'], "setItems");
        subject.setEquipmentDatabases(databases);
        expect(equipmentDbSetItemsSpy).toHaveBeenCalledTimes(4);

        let laborRtcSetItemsSpy = spyOn(subject['laborRateTableColumnsSearchProvider'], "setItems");
        subject.filterByLabEqRateTableName("1", "rate table 1", LabEqType.Labor);
        expect(laborRtcSetItemsSpy).toHaveBeenCalledTimes(1);

        let equipmentRtcSetItemsSpy = spyOn(subject['equipmentRateTableColumnsSearchProvider'], "setItems");
        subject.filterByLabEqRateTableName("1", "rate table 1", LabEqType.Equipment);
        expect(equipmentRtcSetItemsSpy).toHaveBeenCalledTimes(1);

        let laborSetItemsSpy = spyOn(subject['laborRateTablesSearchProvider'], "setItems");
        subject.filterByLabEqDatabaseId("001", LabEqType.Labor);
        expect(laborSetItemsSpy).toHaveBeenCalledTimes(1);

        let equipmentSetItemsSpy = spyOn(subject['equipmentRateTablesSearchProvider'], "setItems");
        subject.filterByLabEqDatabaseId("001", LabEqType.Equipment);
        expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(1);
        let spy = spyOn(subject, 'applyUserChange');

        subject.setInitialValue(item, "costItemsByCode.equip.labEqRateTableColumnName");
        subject.setInitialValue(item, "costItemsByCode.equip.labEqRateTableName");
        subject.setInitialValue(item, "costItemsByCode.equip.labEqDatabaseName");

        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.code");
        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.labEqRateTableColumnName");
        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.labEqRateTableName");
        subject.onAutoCompleteEntered(item, "costItemsByCode.equip.labEqDatabaseName");
        subject.onAutoCompleteEntered(item, "name");

        expect(spy).toHaveBeenCalledTimes(0);
    });

    it("should reload Suggestions", () => {
        let estimateItem = new EstimateItem('1', 'Estimate');
        subject.reloadSuggestions(estimateItem, "code");

        estimateItem.estimate = new Estimate('1');
        const costType = new CostType("estId", "ctId", "labor", "labor");
        costType.costCategory = CostCategory.Labor;
        estimateItem.estimate.costTypes.add(costType);
        estimateItem.costItemsByCode = { "labor": new CostItem('1', '1') };

        let spy = spyOn(subject, "filterByLabEqDatabaseId");
        subject.reloadSuggestions(estimateItem, "costItemsByCode.labor.code");
        expect(spy).toHaveBeenCalled();

        subject.reloadSuggestions(estimateItem, "costItemsByCode.labor.labEqRateTableColumnName");
        expect(spy).toHaveBeenCalled();

        let spyFormulas = spyOn(subject, "reloadFormulaSuggestions");
        subject.reloadSuggestions(estimateItem, "formulaName");
        expect(spyFormulas).toHaveBeenCalled();        
    });

    it("should reload Suggestions", () => {
        let estimateItem = new EstimateItem('1', 'Estimate');
        subject.reloadSuggestions(estimateItem, "code");

        estimateItem.estimate = new Estimate('1');
        const costType = new CostType("estId", "ctId", "labor", "labor");
        costType.costCategory = CostCategory.Labor;
        estimateItem.estimate.costTypes.add(costType);
        estimateItem.costItemsByCode = { "labor": new CostItem('1', '1') };

        let spy = spyOn(subject, "filterByLabEqDatabaseId");
        subject.reloadSuggestions(estimateItem, "costItemsByCode.labor.code");
        expect(spy).toHaveBeenCalled();

        subject.reloadSuggestions(estimateItem, "costItemsByCode.labor.labEqRateTableColumnName");
        expect(spy).toHaveBeenCalled();

        let spyFormulas = spyOn(subject, "reloadFormulaSuggestions");
        subject.reloadSuggestions(estimateItem, "formulaName");
        expect(spyFormulas).toHaveBeenCalled();        
    });

    it("should reloadFormulaSuggestions", () => {
        const formula = new Formula();
        formula.id = "1";
        formula.name = "test1";
        let formulas = [formula];

        subject.setFormulas(formulas);
        let sp = subject.getSearchProvider("formulaName") as FormulaSearchProvider;

        expect(sp.findItem("test1")).toBeTruthy();
    });

    it("should canConvertUnits", () => {
        const unit1 = UnitWithCode.createBasic("sqft", "sqft", "Area", "Length^2");
        const unit2 = UnitWithCode.createBasic("metre", "metre", "Length", "Length");
        const unit3 = UnitWithCode.createBasic("ft", "ft", "Length", "Length");
        const repositoryByKey = new RepositoryByKey<UnitWithCode>("code");
        repositoryByKey.add(unit1);
        repositoryByKey.add(unit2);
        repositoryByKey.add(unit3);
        subject.setUnitByCodeRepository(repositoryByKey);
        
        expect(subject.canConvertUnits("ft", "metre")).toBe(true);
        expect(subject.canConvertUnits("sqft", "metre")).toBe(false);
    });
});
