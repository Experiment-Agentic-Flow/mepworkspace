import { TestBed } from '@angular/core/testing';
import { EstimateAutoCompleteCustomEditor } from './estimate-autocomplete-custom-editor';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import {
  CodeAndNameSearchType,
  NameSearchProvider,
  NameSearchType,
  SuggestionSelection,
} from '@hcworkspace/ecui/ui-common';
import { EstimateItem } from '../../data/estimate-item';
import { Estimate } from '../../data/estimate';
import { CostType } from '../../data/cost-type';
import { CostItem } from '../../data/cost-item';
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
          },
        }),
      ],
      providers: [],
    });
  });

  beforeEach(() => {
    subject = new EstimateAutoCompleteCustomEditor(() => {
      return true;
    }, undefined);
    let costTypes = [
      { code: 'labor', name: 'Labor', costCategory: CostCategory.Labor },
      { code: 'equip', name: 'equip', costCategory: CostCategory.Equipment },
    ];
    subject.setCostTypes(costTypes);
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('setCostTypes', () => {
    it('should configure search providers, placeholders, and text logics for all labor and equipment cost type fields when cost types are set', () => {
      let costTypes = [
        { code: 'labor', name: 'Labor', costCategory: CostCategory.Labor },
        { code: 'equip', name: 'Equipment', costCategory: CostCategory.Equipment },
      ];
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('test');
      subject = new EstimateAutoCompleteCustomEditor(() => {
        return true;
      }, translocoService);
      subject.setCostTypes(costTypes);

      // Labor fields
      expect(subject.getPlaceholder('costItemsByCode.labor.rateTableColumnName')).toEqual('test');
      expect(subject.getDisabled('costItemsByCode.labor.rateTableColumnName')).toBeFalsy();
      expect(subject.getSearchProvider('costItemsByCode.labor.rateTableColumnName')).toEqual(new NameSearchProvider());
      expect(subject.getTextLogic('costItemsByCode.labor.rateTableColumnName')).toBeDefined();
      expect(subject.getShowingDropdown('costItemsByCode.labor.rateTableColumnName')).toBeFalsy();

      expect(subject.getPlaceholder('costItemsByCode.labor.code')).toEqual('test');
      expect(subject.getDisabled('costItemsByCode.labor.code')).toBeFalsy();
      expect(subject.getSearchProvider('costItemsByCode.labor.code')).toBeDefined();
      expect(subject.getTextLogic('costItemsByCode.labor.code')).toBeDefined();

      expect(subject.getPlaceholder('costItemsByCode.labor.rateTableDatabaseName')).toEqual('test');
      expect(subject.getSearchProvider('costItemsByCode.labor.rateTableDatabaseName')).toEqual(
        new NameSearchProvider()
      );

      expect(subject.getPlaceholder('costItemsByCode.labor.rateTableName')).toEqual('test');
      expect(subject.getSearchProvider('costItemsByCode.labor.rateTableName')).toEqual(new NameSearchProvider());

      // Equipment fields
      expect(subject.getPlaceholder('costItemsByCode.equip.code')).toEqual('test');
      expect(subject.getDisabled('costItemsByCode.equip.code')).toBeFalsy();
      expect(subject.getSearchProvider('costItemsByCode.equip.code')).toBeDefined();
      expect(subject.getTextLogic('costItemsByCode.equip.code')).toBeDefined();

      expect(subject.getPlaceholder('costItemsByCode.equip.rateTableDatabaseName')).toEqual('test');
      expect(subject.getSearchProvider('costItemsByCode.equip.rateTableDatabaseName')).toEqual(
        new NameSearchProvider()
      );

      expect(subject.getPlaceholder('costItemsByCode.equip.rateTableName')).toEqual('test');
      expect(subject.getSearchProvider('costItemsByCode.equip.rateTableName')).toEqual(new NameSearchProvider());

      expect(subject.getPlaceholder('costItemsByCode.equip.rateTableColumnName')).toEqual('test');
      expect(subject.getSearchProvider('costItemsByCode.equip.rateTableColumnName')).toEqual(new NameSearchProvider());
    });
  });

  describe('filterByLabEqDatabaseId', () => {
    it('should filter crews and rate tables by database id when filtering by labor or equipment type', () => {
      subject.filterByLabEqDatabaseId(undefined);

      subject.filterByLabEqDatabaseId(undefined, LabEqType.Labor);
      subject.filterByLabEqDatabaseId(undefined, LabEqType.Equipment);

      const crewsOrFleets = [{ id: '1', databaseId: '001', code: '101', name: 'crew 1', crewMembers: [] }];
      const rateTables = [{ id: '1', databaseId: '001', name: 'rate table 1', baseRateColumns: [] }];

      let fleetsSetItemsSpy = jest.spyOn(subject['fleetsSearchProvider'], 'setItems');
      let equipmentSetItemsSpy = jest.spyOn(subject['equipmentRateTablesSearchProvider'], 'setItems');
      let laborSetItemsSpy = jest.spyOn(subject['laborRateTablesSearchProvider'], 'setItems');
      let crewSetItemsSpy = jest.spyOn(subject['crewsSearchProvider'], 'setItems');

      subject.setCrews(crewsOrFleets);
      subject.setLaborRateTables(rateTables);
      subject.filterByLabEqDatabaseId('001', LabEqType.Labor);

      subject.setFleets(crewsOrFleets);
      subject.setEquipmentRateTables(rateTables);
      subject.filterByLabEqDatabaseId('001', LabEqType.Equipment);

      expect(fleetsSetItemsSpy).toHaveBeenCalledTimes(5);
      expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(5);
      expect(laborSetItemsSpy).toHaveBeenCalledTimes(5);
      expect(crewSetItemsSpy).toHaveBeenCalledTimes(5);

      // Verify filtered items contain only the crew/fleet matching databaseId "001"
      expect(crewSetItemsSpy.mock.calls[crewSetItemsSpy.mock.calls.length - 1][0]).toEqual(crewsOrFleets);
      expect(laborSetItemsSpy.mock.calls[laborSetItemsSpy.mock.calls.length - 1][0]).toEqual(rateTables);
      expect(fleetsSetItemsSpy.mock.calls[fleetsSetItemsSpy.mock.calls.length - 1][0]).toEqual(crewsOrFleets);
      expect(equipmentSetItemsSpy.mock.calls[equipmentSetItemsSpy.mock.calls.length - 1][0]).toEqual(rateTables);
    });
  });

  describe('getLabEqRateTableColumns', () => {
    it('should return deduplicated base rate columns for labor when filtered by database id and rate table name', () => {
      let brc = { id: '1', name: 'brt1' };
      const rateTables = [{ id: '1', databaseId: '001', name: 'rate table 1', baseRateColumns: [brc, brc] }];
      let equipmentSetItemsSpy = jest.spyOn(subject['equipmentRateTablesSearchProvider'], 'setItems');
      let laborSetItemsSpy = jest.spyOn(subject['laborRateTablesSearchProvider'], 'setItems');

      subject.setLaborRateTables(rateTables);
      expect(subject.getLabEqRateTableColumns('001', 'rate table 1', LabEqType.Labor)).toEqual([brc]);
      expect(laborSetItemsSpy).toHaveBeenCalledTimes(4);

      subject.setEquipmentRateTables(rateTables);
      expect(subject.getLabEqRateTableColumns('001', 'rate table 1', LabEqType.Equipment)).toEqual([]);
      expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(4);
    });
  });

  describe('getInitialValue', () => {
    it('should return correct initial value for formula, key quantity type, and cost item fields when items are configured', () => {
      const formula = new Formula();
      formula.id = '1';
      let formulas = [formula];

      let formulaSetItemsSpy = jest.spyOn(subject['formulaSearchProvider'], 'setItems');
      subject.setFormulas(formulas);
      expect(formulaSetItemsSpy).toHaveBeenCalledTimes(1);
      subject.setInitialValue({ id: '1' }, 'formulaId');

      let keyQuantityTypeSetItemsSpy = jest.spyOn(subject['keyQuantityTypeSearchProvider'], 'setItems');
      const keyQuantityTypes = [{ id: '1', name: 'KQT 1' }];
      subject.setKeyQuantityTypes(keyQuantityTypes);
      expect(keyQuantityTypeSetItemsSpy).toHaveBeenCalledTimes(1);

      let item = { id: '1', keyQuantityType: 'KQT 1', code: '1', costItemsByCode: { labor: { code: '1' } } };

      subject.setInitialValue({ id: '1' }, 'keyQuantityType');
      subject.setInitialValue({ id: '1' }, 'costItemsByCode.labor.code');
      subject.setInitialValue(item, 'code');

      expect(subject.getInitialValue(item, 'formulaId')).toEqual('');
      expect(subject.getInitialValue(item, 'keyQuantityType')).toEqual('KQT 1');
      expect(subject.getInitialValue(item, 'costItemsByCode.labor.code')).toEqual('1');
      expect(subject.getInitialValue(item, 'code')).toBeUndefined();
    });
  });

  describe('onAutoCompleteSelected', () => {
    it('should invoke applyUserChange for each selected labor cost type field', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      let formulas = [formula];

      let formulaSetItemsSpy = jest.spyOn(subject['formulaSearchProvider'], 'setItems');
      subject.setFormulas(formulas);
      expect(formulaSetItemsSpy).toHaveBeenCalledTimes(1);
      let item = { id: '1', formulaId: '1', keyQuantityType: 'kqt', code: '111' } as any;

      subject.setInitialValue(item, 'formulaId');
      let suggest = new SuggestionSelection();
      suggest.suggestion = new FormulaSearchType(new Formula(), 'test');
      subject.onAutoCompleteSelected(suggest, item, 'formulaId');

      const keyQuantityTypes = [{ id: '1', name: 'new' }];
      subject.setKeyQuantityTypes(keyQuantityTypes);
      subject.setInitialValue(item, 'keyQuantityType');
      suggest.suggestion = new NameSearchType({ name: 'new' });
      subject.onAutoCompleteSelected(suggest, item, 'keyQuantityType');

      suggest.suggestion = new CodeAndNameSearchType({ code: '1', name: 'db1' }, 'test');
      subject.setInitialValue(item, 'costItemsByCode.labor.code');

      let databases = [{ id: '1', name: 'db1', type: LabEqType.Labor }];
      let laborDbSetItemsSpy = jest.spyOn(subject['laborDatabasesSearchProvider'], 'setItems');
      subject.setLaborDatabases(databases);
      expect(laborDbSetItemsSpy).toHaveBeenCalledTimes(4);

      let laborRtcSetItemsSpy = jest.spyOn(subject['laborRateTableColumnsSearchProvider'], 'setItems');
      subject.filterByLabEqRateTableName('1', 'rate table 1', LabEqType.Labor);
      expect(laborRtcSetItemsSpy).toHaveBeenCalledTimes(1);

      let laborSetItemsSpy = jest.spyOn(subject['laborRateTablesSearchProvider'], 'setItems');
      subject.filterByLabEqDatabaseId('001', LabEqType.Labor);
      expect(laborSetItemsSpy).toHaveBeenCalledTimes(1);

      let spy = jest.spyOn(subject, 'applyUserChange');

      subject.onAutoCompleteSelected(suggest, item, 'costItemsByCode.labor.code');
      subject.onAutoCompleteSelected(suggest, item, 'costItemsByCode.labor.rateTableColumnName');
      subject.onAutoCompleteSelected(suggest, item, 'costItemsByCode.labor.rateTableName');
      subject.onAutoCompleteSelected(suggest, { id: '1' }, 'costItemsByCode.labor.rateTableDatabaseName');
      expect(spy).toHaveBeenCalledTimes(4);
    });

    it('should invoke applyUserChange for each selected equipment cost type field', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      let formulas = [formula];

      let formulaSetItemsSpy = jest.spyOn(subject['formulaSearchProvider'], 'setItems');
      subject.setFormulas(formulas);
      expect(formulaSetItemsSpy).toHaveBeenCalledTimes(1);
      let item = { id: '1', formulaId: '1', keyQuantityType: 'kqt', code: '111' } as any;

      subject.setInitialValue(item, 'formulaId');
      let suggest = new SuggestionSelection();
      suggest.suggestion = new FormulaSearchType(new Formula(), 'test');
      subject.onAutoCompleteSelected(suggest, item, 'formulaId');

      const keyQuantityTypes = [{ id: '1', name: 'new' }];
      subject.setKeyQuantityTypes(keyQuantityTypes);
      subject.setInitialValue(item, 'keyQuantityType');
      suggest.suggestion = new NameSearchType({ name: 'new' });
      subject.onAutoCompleteSelected(suggest, item, 'keyQuantityType');

      suggest.suggestion = new CodeAndNameSearchType({ code: '1', name: 'db1' }, 'test');
      subject.setInitialValue(item, 'costItemsByCode.labor.code');

      let databases = [{ id: '1', name: 'db1', type: LabEqType.Equipment }];
      let equipmentDbSetItemsSpy = jest.spyOn(subject['equipmentDatabasesSearchProvider'], 'setItems');
      subject.setEquipmentDatabases(databases);
      expect(equipmentDbSetItemsSpy).toHaveBeenCalledTimes(4);

      let equipmentRtcSetItemsSpy = jest.spyOn(subject['equipmentRateTableColumnsSearchProvider'], 'setItems');
      subject.filterByLabEqRateTableName('1', 'rate table 1', LabEqType.Equipment);
      expect(equipmentRtcSetItemsSpy).toHaveBeenCalledTimes(1);

      let equipmentSetItemsSpy = jest.spyOn(subject['equipmentRateTablesSearchProvider'], 'setItems');
      subject.filterByLabEqDatabaseId('001', LabEqType.Equipment);
      expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(1);

      let spy = jest.spyOn(subject, 'applyUserChange');

      subject.onAutoCompleteSelected(suggest, { id: '1' }, 'costItemsByCode.equip.code');
      subject.onAutoCompleteSelected(suggest, { id: '1' }, 'costItemsByCode.equip.rateTableColumnName');
      subject.onAutoCompleteSelected(suggest, { id: '1' }, 'costItemsByCode.equip.rateTableName');
      subject.onAutoCompleteSelected(suggest, { id: '1' }, 'costItemsByCode.equip.rateTableDatabaseName');
      expect(spy).toHaveBeenCalledTimes(4);
    });
  });

  describe('onAutoCompleteEntered', () => {
    it('should invoke applyUserChange when text entered matches an item for labor cost type fields', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'formula';
      let formulas = [formula];

      subject.setFormulas(formulas);
      let item = {
        id: '1',
        formulaId: '1',
        keyQuantityType: 'KQT 1',
        costItemsByCode: {
          labor: {
            code: '001',
            rateTableColumnName: 'Rate Table Column Name',
            rateTableName: 'Rate Table Name',
            rateTableDatabaseName: 'Database Name',
          },
        },
      };
      subject.setInitialValue(item, 'formulaId');
      subject.onAutoCompleteEntered(item, 'formulaId');

      const keyQuantityTypes = [{ id: '1', name: 'KQT 1' }];
      subject.setKeyQuantityTypes(keyQuantityTypes);

      let suggest = new SuggestionSelection();
      suggest.suggestion = new FormulaSearchType(new Formula(), 'test');
      subject.onAutoCompleteSelected(suggest, item, 'keyQuantityType');
      subject.onAutoCompleteEntered(item, 'keyQuantityType');

      subject.setInitialValue(item, 'costItemsByCode.labor.code');
      let databases = [{ id: '1', name: 'db1', type: LabEqType.Labor }];
      let laborDbSetItemsSpy = jest.spyOn(subject['laborDatabasesSearchProvider'], 'setItems');
      subject.setLaborDatabases(databases);
      expect(laborDbSetItemsSpy).toHaveBeenCalledTimes(4);

      databases = [{ id: '1', name: 'db1', type: LabEqType.Equipment }];
      let equipmentDbSetItemsSpy = jest.spyOn(subject['equipmentDatabasesSearchProvider'], 'setItems');
      subject.setEquipmentDatabases(databases);
      expect(equipmentDbSetItemsSpy).toHaveBeenCalledTimes(4);

      let laborRtcSetItemsSpy = jest.spyOn(subject['laborRateTableColumnsSearchProvider'], 'setItems');
      subject.filterByLabEqRateTableName('1', 'rate table 1', LabEqType.Labor);
      expect(laborRtcSetItemsSpy).toHaveBeenCalledTimes(1);

      let equipmentRtcSetItemsSpy = jest.spyOn(subject['equipmentRateTableColumnsSearchProvider'], 'setItems');
      subject.filterByLabEqRateTableName('1', 'rate table 1', LabEqType.Equipment);
      expect(equipmentRtcSetItemsSpy).toHaveBeenCalledTimes(1);

      let laborSetItemsSpy = jest.spyOn(subject['laborRateTablesSearchProvider'], 'setItems');
      subject.filterByLabEqDatabaseId('001', LabEqType.Labor);
      expect(laborSetItemsSpy).toHaveBeenCalledTimes(1);

      let equipmentSetItemsSpy = jest.spyOn(subject['equipmentRateTablesSearchProvider'], 'setItems');
      subject.filterByLabEqDatabaseId('001', LabEqType.Equipment);
      expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(1);
      let spy = jest.spyOn(subject, 'applyUserChange');

      subject.setInitialValue(item, 'costItemsByCode.labor.rateTableColumnName');
      subject.setInitialValue(item, 'costItemsByCode.labor.rateTableName');
      subject.setInitialValue(item, 'costItemsByCode.labor.rateTableDatabaseName');

      subject.onAutoCompleteEntered(item, 'costItemsByCode.labor.code');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.labor.rateTableColumnName');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.labor.rateTableName');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.labor.rateTableDatabaseName');

      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.code');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.rateTableColumnName');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.rateTableName');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.rateTableDatabaseName');
      subject.onAutoCompleteEntered(item, 'name');

      expect(spy).toHaveBeenCalledTimes(4);
    });

    it('should not invoke applyUserChange when equipment cost type item text does not match any item', () => {
      const formula = new Formula();
      formula.id = '1';
      let formulas = [formula];

      subject.setFormulas(formulas);
      let item = {
        id: '1',
        formulaId: '1',
        keyQuantityType: 'KQT 1',
        costItemsByCode: {
          equip: {
            code: '001',
            rateTableColumnName: 'Rate Table Column Name',
            rateTableName: 'Rate Table Name',
            rateTableDatabaseName: 'Database Name',
          },
        },
      };
      subject.setInitialValue(item, 'formulaId');
      subject.onAutoCompleteEntered(item, 'formulaId');

      const keyQuantityTypes = [{ id: '1', name: 'KQT 1' }];
      subject.setKeyQuantityTypes(keyQuantityTypes);

      let suggest = new SuggestionSelection();
      suggest.suggestion = new FormulaSearchType(new Formula(), 'test');
      subject.onAutoCompleteSelected(suggest, item, 'keyQuantityType');
      subject.onAutoCompleteEntered(item, 'keyQuantityType');

      subject.setInitialValue(item, 'costItemsByCode.equip.code');
      let databases = [{ id: '1', name: 'db1', type: LabEqType.Labor }];
      let laborDbSetItemsSpy = jest.spyOn(subject['laborDatabasesSearchProvider'], 'setItems');
      subject.setLaborDatabases(databases);
      expect(laborDbSetItemsSpy).toHaveBeenCalledTimes(4);

      databases = [{ id: '1', name: 'db1', type: LabEqType.Equipment }];
      let equipmentDbSetItemsSpy = jest.spyOn(subject['equipmentDatabasesSearchProvider'], 'setItems');
      subject.setEquipmentDatabases(databases);
      expect(equipmentDbSetItemsSpy).toHaveBeenCalledTimes(4);

      let laborRtcSetItemsSpy = jest.spyOn(subject['laborRateTableColumnsSearchProvider'], 'setItems');
      subject.filterByLabEqRateTableName('1', 'rate table 1', LabEqType.Labor);
      expect(laborRtcSetItemsSpy).toHaveBeenCalledTimes(1);

      let equipmentRtcSetItemsSpy = jest.spyOn(subject['equipmentRateTableColumnsSearchProvider'], 'setItems');
      subject.filterByLabEqRateTableName('1', 'rate table 1', LabEqType.Equipment);
      expect(equipmentRtcSetItemsSpy).toHaveBeenCalledTimes(1);

      let laborSetItemsSpy = jest.spyOn(subject['laborRateTablesSearchProvider'], 'setItems');
      subject.filterByLabEqDatabaseId('001', LabEqType.Labor);
      expect(laborSetItemsSpy).toHaveBeenCalledTimes(1);

      let equipmentSetItemsSpy = jest.spyOn(subject['equipmentRateTablesSearchProvider'], 'setItems');
      subject.filterByLabEqDatabaseId('001', LabEqType.Equipment);
      expect(equipmentSetItemsSpy).toHaveBeenCalledTimes(1);
      let spy = jest.spyOn(subject, 'applyUserChange');

      subject.setInitialValue(item, 'costItemsByCode.equip.rateTableColumnName');
      subject.setInitialValue(item, 'costItemsByCode.equip.rateTableName');
      subject.setInitialValue(item, 'costItemsByCode.equip.rateTableDatabaseName');

      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.code');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.rateTableColumnName');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.rateTableName');
      subject.onAutoCompleteEntered(item, 'costItemsByCode.equip.rateTableDatabaseName');
      subject.onAutoCompleteEntered(item, 'name');

      expect(spy).toHaveBeenCalledTimes(0);
    });
  });

  describe('reloadSuggestions', () => {
    it('should filter search providers and reload formula suggestions when reloading cost item and formula fields', () => {
      let estimateItem = new EstimateItem('1', 'Estimate');
      subject.reloadSuggestions(estimateItem, 'code');

      estimateItem.estimate = new Estimate('1');
      const costType = new CostType('estId', 'ctId', 'labor', 'labor');
      costType.costCategory = CostCategory.Labor;
      estimateItem.estimate.costTypes.add(costType);
      estimateItem.costItemsByCode = { labor: new CostItem('1', '1') };

      let crewsSpy = jest.spyOn(subject['crewsSearchProvider'], 'setItems');
      let laborRtSpy = jest.spyOn(subject['laborRateTablesSearchProvider'], 'setItems');
      subject.reloadSuggestions(estimateItem, 'costItemsByCode.labor.code');
      expect(crewsSpy).toHaveBeenCalledWith([]);
      expect(laborRtSpy).toHaveBeenCalledWith([]);

      let laborRtcSpy = jest.spyOn(subject['laborRateTableColumnsSearchProvider'], 'setItems');
      subject.reloadSuggestions(estimateItem, 'costItemsByCode.labor.rateTableColumnName');
      expect(laborRtcSpy).toHaveBeenCalledWith([]);

      let formulaSpy = jest.spyOn(subject['formulaSearchProvider'], 'setItems');
      subject.reloadSuggestions(estimateItem, 'formulaName');
      expect(formulaSpy).toHaveBeenCalledTimes(1);
      const callArgs = formulaSpy.mock.calls[formulaSpy.mock.calls.length - 1][0] as Formula[];
      expect(callArgs.length).toBe(1);
      expect(callArgs[0].name).toBe('(none)');
    });
  });

  describe('setFormulas', () => {
    it('should populate formula search provider when formulas are set', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test1';
      let formulas = [formula];

      subject.setFormulas(formulas);
      let sp = subject.getSearchProvider('formulaName') as FormulaSearchProvider;

      expect(sp.findItem('test1')).toBeTruthy();
    });
  });

  describe('canConvertUnits', () => {
    it('should return true when units share the same dimension and false when they do not', () => {
      const unit1 = UnitWithCode.createBasic('sqft', 'sqft', 'Area', 'Length^2');
      const unit2 = UnitWithCode.createBasic('metre', 'metre', 'Length', 'Length');
      const unit3 = UnitWithCode.createBasic('ft', 'ft', 'Length', 'Length');
      const repositoryByKey = new RepositoryByKey<UnitWithCode>('code');
      repositoryByKey.add(unit1);
      repositoryByKey.add(unit2);
      repositoryByKey.add(unit3);
      subject.setUnitByCodeRepository(repositoryByKey);

      expect(subject.canConvertUnits('ft', 'metre')).toBe(true);
      expect(subject.canConvertUnits('sqft', 'metre')).toBe(false);
    });
  });
});
