import { TranslocoService } from '@jsverse/transloco';
import {
  CodeAndNameSearchProvider,
  NameSearchProvider,
  SearchProvider,
  SuggestionSelection,
} from '@hcworkspace/ecui/ui-common';
import { AutoCompleteCustomEditor } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { FieldPath, RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { EstimateItem } from '../../data/estimate-item';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostItem } from '../../data/cost-item';
import { BaseRateColumn, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import {
  LabEqCrewOrFleet,
  LabEqDatabase,
  LabEqRateTable,
  LabEqRateTableBaseColumn,
} from '../../data/lab-eq-types.interface';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { FormulaSearchProvider } from '@hcworkspace/ecui/shared/components';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

export class EstimateAutoCompleteCustomEditor implements AutoCompleteCustomEditor {
  private fieldNameKeyQuantityType = EstimateItem.nameof('keyQuantityType');
  private fieldNameFormulaName = EstimateItem.nameof('formulaName');
  private fieldNameFormulaId = EstimateItem.nameof('formulaId');

  private formulas: Formula[] = [];
  private formulaLogic = new TextInputLogic();
  private formulaSearchProvider = new FormulaSearchProvider();

  private keyQuantityTypes: { id: string; name: string }[] = [];
  private keyQuantityTypeLogic = new TextInputLogic();
  private keyQuantityTypeSearchProvider = new NameSearchProvider();

  private laborDatabases: LabEqDatabase[] = [];
  private laborDatabasesLogic = new TextInputLogic();
  private laborDatabasesSearchProvider = new NameSearchProvider<LabEqDatabase>();

  private laborRateTables: LabEqRateTable[] = [];
  private laborRateTablesLogic = new TextInputLogic();
  private laborRateTablesSearchProvider = new NameSearchProvider<LabEqRateTable>();

  private laborRateTableColumns: LabEqRateTableBaseColumn[] = [];
  private laborRateTableColumnsLogic = new TextInputLogic();
  private laborRateTableColumnsSearchProvider = new NameSearchProvider<LabEqRateTableBaseColumn>();

  private equipmentDatabases: LabEqDatabase[] = [];
  private equipmentDatabasesLogic = new TextInputLogic();
  private equipmentDatabasesSearchProvider = new NameSearchProvider<LabEqDatabase>();

  private equipmentRateTables: LabEqRateTable[] = [];
  private equipmentRateTablesLogic = new TextInputLogic();
  private equipmentRateTablesSearchProvider = new NameSearchProvider<LabEqRateTable>();

  private equipmentRateTableColumns: LabEqRateTableBaseColumn[] = [];
  private equipmentRateTableColumnsLogic = new TextInputLogic();
  private equipmentRateTableColumnsSearchProvider = new NameSearchProvider<LabEqRateTableBaseColumn>();

  private crews: LabEqCrewOrFleet[] = [];
  private crewsLogic = new TextInputLogic();
  private crewsSearchProvider = new CodeAndNameSearchProvider();

  private fleets: LabEqCrewOrFleet[] = [];
  private fleetsLogic = new TextInputLogic();
  private fleetsSearchProvider = new CodeAndNameSearchProvider();

  private unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');

  private costTypesByFieldName: { [key: string]: { code: string; name: string; costCategory: string } } = {};

  private textLogics: { [key: string]: TextInputLogic } = {};
  private searchProviders: { [key: string]: SearchProvider } = {};
  private placeholders: { [key: string]: string } = {};
  private disableds: { [key: string]: boolean } = {};
  private showingDropdowns: { [key: string]: boolean } = {};
  private noneItemText: string;

  constructor(
    public applyUserChange: (dataItem: object, fieldName: string, value: any, method: ChangeMethod) => boolean,
    public translation: TranslocoService
  ) {
    this.textLogics[this.fieldNameFormulaName] = this.formulaLogic;
    this.textLogics[this.fieldNameFormulaId] = this.formulaLogic;
    this.textLogics[this.fieldNameKeyQuantityType] = this.keyQuantityTypeLogic;

    this.searchProviders[this.fieldNameFormulaName] = this.formulaSearchProvider;
    this.searchProviders[this.fieldNameFormulaId] = this.formulaSearchProvider;
    this.searchProviders[this.fieldNameKeyQuantityType] = this.keyQuantityTypeSearchProvider;

    this.placeholders[this.fieldNameFormulaName] = this.translation
      ? this.translation.translate('itemsContainer.placeHolders.formulaName')
      : 'Choose...';
    this.placeholders[this.fieldNameFormulaId] = this.placeholders[this.fieldNameFormulaName];
    this.placeholders[this.fieldNameKeyQuantityType] = this.translation
      ? this.translation.translate('itemsContainer.placeHolders.keyQuantityType')
      : 'Choose...';

    this.disableds[this.fieldNameFormulaName] = false;
    this.disableds[this.fieldNameFormulaId] = false;
    this.disableds[this.fieldNameKeyQuantityType] = false;

    this.showingDropdowns[this.fieldNameFormulaName] = false;
    this.showingDropdowns[this.fieldNameFormulaId] = false;
    this.showingDropdowns[this.fieldNameKeyQuantityType] = false;

    this.noneItemText = this.translation ? this.translation.translate('noneItem') : '(none)';
  }

  setCostTypes(costTypes: { code: string; name: string; costCategory: string }[]) {
    this.costTypesByFieldName = {};
    costTypes.forEach((ct) => {
      let isLaborCostType = ct.costCategory === CostCategory.Labor;
      let isEquipmentCostType = ct.costCategory === CostCategory.Equipment;
      let isLaborOrEquipmentCostType = isLaborCostType || isEquipmentCostType;

      let fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof('code'));
      let transLocoKey = '';
      if (isLaborCostType) {
        this.textLogics[fieldName] = this.crewsLogic;
        this.searchProviders[fieldName] = this.crewsSearchProvider;
        transLocoKey = 'costItems.placeHolders.labEqCrew';
      } else if (isEquipmentCostType) {
        this.textLogics[fieldName] = this.fleetsLogic;
        this.searchProviders[fieldName] = this.fleetsSearchProvider;
        transLocoKey = 'costItems.placeHolders.labEqFleet';
      }

      if (isLaborOrEquipmentCostType) {
        this.costTypesByFieldName[fieldName] = ct;
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : 'Choose...';
      }

      fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof('rateTableDatabaseName'));
      transLocoKey = 'costItems.placeHolders.labEqDatabase';
      if (isLaborCostType) {
        this.textLogics[fieldName] = this.laborDatabasesLogic;
        this.searchProviders[fieldName] = this.laborDatabasesSearchProvider;
      } else if (isEquipmentCostType) {
        this.textLogics[fieldName] = this.equipmentDatabasesLogic;
        this.searchProviders[fieldName] = this.equipmentDatabasesSearchProvider;
      }

      if (isLaborOrEquipmentCostType) {
        this.costTypesByFieldName[fieldName] = ct;
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : 'Choose...';
      }

      fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof('rateTableName'));
      transLocoKey = 'costItems.placeHolders.labEqRateTable';
      if (isLaborCostType) {
        this.textLogics[fieldName] = this.laborRateTablesLogic;
        this.searchProviders[fieldName] = this.laborRateTablesSearchProvider;
      } else if (isEquipmentCostType) {
        this.textLogics[fieldName] = this.equipmentRateTablesLogic;
        this.searchProviders[fieldName] = this.equipmentRateTablesSearchProvider;
      }

      if (isLaborOrEquipmentCostType) {
        this.costTypesByFieldName[fieldName] = ct;
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : 'Choose...';
      }

      fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof('rateTableColumnName'));
      transLocoKey = 'costItems.placeHolders.labEqRateTableColumn';
      if (isLaborCostType) {
        this.textLogics[fieldName] = this.laborRateTableColumnsLogic;
        this.searchProviders[fieldName] = this.laborRateTableColumnsSearchProvider;
      } else if (isEquipmentCostType) {
        this.textLogics[fieldName] = this.equipmentRateTableColumnsLogic;
        this.searchProviders[fieldName] = this.equipmentRateTableColumnsSearchProvider;
      }

      if (isLaborOrEquipmentCostType) {
        this.costTypesByFieldName[fieldName] = ct;
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : 'Choose...';
      }
    });
  }

  filterByLabEqDatabaseId(databaseId: string | undefined, type?: LabEqType) {
    if (type === LabEqType.Labor) {
      // const databases = databaseId ? this.laborDatabases.filter(db => db.id == databaseId) : this.laborDatabases;
      // this.laborDatabasesSearchProvider.setItems(databases);

      const crews = databaseId ? this.crews.filter((c) => c.databaseId == databaseId) : this.crews;
      this.crewsSearchProvider.setItems(crews);

      const rateTables = databaseId
        ? this.laborRateTables.filter((rt) => rt.databaseId == databaseId)
        : this.laborRateTables;
      this.laborRateTablesSearchProvider.setItems(rateTables);
    } else {
      // const databases = databaseId ? this.equipmentDatabases.filter(db => db.id == databaseId) : this.equipmentDatabases;
      // this.laborDatabasesSearchProvider.setItems(databases);

      const fleets = databaseId ? this.fleets.filter((c) => c.databaseId == databaseId) : this.fleets;
      this.fleetsSearchProvider.setItems(fleets);

      const rateTables = databaseId
        ? this.equipmentRateTables.filter((rt) => rt.databaseId == databaseId)
        : this.equipmentRateTables;
      this.equipmentRateTablesSearchProvider.setItems(rateTables);
    }
  }

  getLabEqRateTableColumns(
    rateTableDatabaseId: string,
    rateTableName: string | undefined,
    type: LabEqType
  ): BaseRateColumn[] {
    const baseRateColumns: BaseRateColumn[] = [];

    if (type === LabEqType.Labor) {
      const rateTables = this.laborRateTables.filter(
        (rt) =>
          (!rateTableDatabaseId || rt.databaseId == rateTableDatabaseId) &&
          (!rateTableName || rt.name === rateTableName)
      );

      rateTables.forEach((rt) => {
        rt.baseRateColumns.forEach((baseRateColumn) => {
          if (!baseRateColumns.find((brc) => baseRateColumn.name === brc.name)) {
            baseRateColumns.push(baseRateColumn);
          }
        });
      });
    } else {
      const rateTables = this.equipmentRateTables.filter(
        (rt) =>
          (!rateTableDatabaseId || rt.databaseId == rateTableDatabaseId) &&
          (!rateTableName || rt.name === rateTableName)
      );

      const baseRateColumns = [];
      rateTables.forEach((rt) => {
        rt.baseRateColumns.forEach((baseRateColumn) => {
          if (!baseRateColumns.find((brc) => baseRateColumn.name === brc.name)) {
            baseRateColumns.push(baseRateColumn);
          }
        });
      });
    }

    return baseRateColumns;
  }

  filterByLabEqRateTableName(rateTableDatabaseId: string, rateTableName: string | undefined, type: LabEqType) {
    if (type === LabEqType.Labor) {
      this.laborRateTableColumns = this.getLabEqRateTableColumns(rateTableDatabaseId, rateTableName, type);

      this.laborRateTableColumnsSearchProvider.setItems(this.laborRateTableColumns);
    } else {
      this.equipmentRateTableColumns = this.getLabEqRateTableColumns(rateTableDatabaseId, rateTableName, type);

      this.equipmentRateTableColumnsSearchProvider.setItems(this.equipmentRateTableColumns);
    }
  }

  setLaborDatabases(laborDatabases: LabEqDatabase[]) {
    this.laborDatabases = laborDatabases; //.filter(db => db.type == LabEqType.Labor);
    Object.keys(this.costTypesByFieldName).forEach((fieldName) => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Labor) {
        this.laborDatabasesSearchProvider.setItems(this.laborDatabases);
      }
    });
  }

  setEquipmentDatabases(equipmentDatabases: LabEqDatabase[]) {
    this.equipmentDatabases = equipmentDatabases; //.filter(db => db.type == LabEqType.Equipment);
    Object.keys(this.costTypesByFieldName).forEach((fieldName) => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment) {
        this.equipmentDatabasesSearchProvider.setItems(this.equipmentDatabases);
      }
    });
  }

  setLaborRateTables(laborRateTables: LabEqRateTable[]) {
    this.laborRateTables = laborRateTables;
    Object.keys(this.costTypesByFieldName).forEach((fieldName) => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Labor) {
        this.laborRateTablesSearchProvider.setItems(this.laborRateTables);
      }
    });
  }

  setEquipmentRateTables(equipmentRateTables: LabEqRateTable[]) {
    this.equipmentRateTables = equipmentRateTables;
    Object.keys(this.costTypesByFieldName).forEach((fieldName) => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment) {
        this.equipmentRateTablesSearchProvider.setItems(this.equipmentRateTables);
      }
    });
  }

  setFleets(fleets: LabEqCrewOrFleet[]) {
    this.fleets = fleets;
    Object.keys(this.costTypesByFieldName).forEach((fieldName) => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment) {
        this.fleetsSearchProvider.setItems(this.fleets);
      }
    });
  }

  setCrews(crews: LabEqCrewOrFleet[]) {
    this.crews = crews;
    Object.keys(this.costTypesByFieldName).forEach((fieldName) => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Labor) {
        this.crewsSearchProvider.setItems(crews);
      }
    });
  }

  setFormulas(formulas: Formula[]) {
    this.formulas = formulas;
    this.formulaSearchProvider.setItems(this.formulas);
  }

  setKeyQuantityTypes(keyQuantityTypes: { id: string; name: string }[]) {
    this.keyQuantityTypes = keyQuantityTypes;
    this.keyQuantityTypeSearchProvider.setItems(this.keyQuantityTypes);
  }

  setUnitByCodeRepository(unitByCodeRepository: RepositoryByKey<UnitWithCode>) {
    this.unitByCodeRepository = unitByCodeRepository;
  }

  getTextLogic(fieldName: string): TextInputLogic {
    return this.textLogics[fieldName];
  }

  getSearchProvider(fieldName: string): SearchProvider {
    return this.searchProviders[fieldName];
  }

  getPlaceholder(fieldName: string): string {
    return this.placeholders[fieldName];
  }

  getDisabled(fieldName: string): boolean {
    return this.disableds[fieldName];
  }

  getShowingDropdown(fieldName: string): boolean {
    return this.disableds[fieldName];
  }

  getSelectedIndex(dataItem: object, fieldName: string): number {
    if (fieldName === this.fieldNameFormulaName) {
      if (dataItem instanceof EstimateItem) {
        const estimateItem = dataItem as EstimateItem;
        return this.formulas.findIndex((f) => f.id === estimateItem.formulaId);
      }
    }

    return -1;
  }

  getInitialValue(item: { id: string }, fieldName: string): string | number | undefined {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      let formula = this.formulas.find(
        (f) => f.id === FieldPath.getValueFromPropertyPath(item, this.fieldNameFormulaId)
      );
      return formula ? formula.name : '';
    }

    if (fieldName == this.fieldNameKeyQuantityType) {
      return FieldPath.getValueFromPropertyPath(item, fieldName);
    }

    const costType = this.costTypesByFieldName[fieldName];
    if (costType) {
      return FieldPath.getValueFromPropertyPath(item, fieldName);
    }

    return undefined;
  }

  setInitialValue(item: { id: string }, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      const formula = this.formulas.find(
        (f) => f.id === FieldPath.getValueFromPropertyPath(item, this.fieldNameFormulaId)
      );
      const formulaName = formula ? formula.name : '';
      this.formulaLogic.setInitialValue(formulaName);
    }

    if (fieldName == this.fieldNameKeyQuantityType) {
      return FieldPath.getValueFromPropertyPath(item, fieldName);
    }

    const costType = this.costTypesByFieldName[fieldName];
    if (costType) {
      const textLogic = this.textLogics[fieldName];
      const value = FieldPath.getValueFromPropertyPath(item, fieldName);
      textLogic.setInitialValue(value);
    }
  }

  onAutoCompleteSelected(selected: SuggestionSelection, item: { id: string }, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      this.onAutoCompleteSelectedFormulas(selected, item);
    } else if (fieldName == this.fieldNameKeyQuantityType) {
      this.onAutoCompleteSelectedKeyQuantityType(selected, item);
    } else if (this.costTypesByFieldName[fieldName]) {
      this.onAutoCompleteSelectedLabEq(selected, item, fieldName);
    }
  }

  onAutoCompleteEntered(item: { id: string }, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      this.onAutoCompleteEnteredFormulas(item);
    } else if (fieldName == this.fieldNameKeyQuantityType) {
      this.onAutoCompleteEnteredKeyQuantityType(item);
    } else if (this.costTypesByFieldName[fieldName]) {
      this.onAutoCompleteEnteredLabEq(item, fieldName);
    }
  }

  canConvertUnits(fromUnit: string, toUnit: string): boolean {
    let convertible = true;
    if (fromUnit !== toUnit) {
      const unitWithCodeFrom = this.unitByCodeRepository.getByKey(fromUnit);
      const unitWithCodeTo = this.unitByCodeRepository.getByKey(toUnit);

      convertible = UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo);
    }

    return convertible;
  }

  reloadFormulaSuggestions(matchingUnit: string) {
    const noneFormula = new Formula();
    const formulas = matchingUnit
      ? this.formulas.filter((f) => this.canConvertUnits(f.unit, matchingUnit))
      : [...this.formulas];

    noneFormula.name = this.noneItemText;
    formulas.splice(0, 0, noneFormula);

    this.formulaSearchProvider.setItems(formulas);
  }

  reloadSuggestions(dataItem: object, fieldName: string) {
    const searchProvider = this.getSearchProvider(fieldName);
    if (searchProvider && dataItem instanceof EstimateItem) {
      const estimateItem = dataItem as EstimateItem;
      const costType = this.costTypesByFieldName[fieldName];
      if (fieldName === FieldPath.nameof<EstimateItem>('formulaName')) {
        this.reloadFormulaSuggestions(estimateItem.takeoffUnit);
      } else if (!costType) {
        searchProvider.reloadSuggestions();
      } else {
        const cit = estimateItem.getCostItemAndTypeFromFieldName(fieldName);
        if (cit) {
          const isEquipmentCostType = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment;
          const labEqType = isEquipmentCostType ? LabEqType.Equipment : LabEqType.Labor;
          const isCode = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('code'));
          //const isDatabase = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("rateTableDatabaseName"));
          const isRateTable = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableName'));
          const isRateTableColumn = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableColumnName'));
          if (isRateTable || isCode) {
            this.filterByLabEqDatabaseId(cit.costItem.rateTableDatabaseId, labEqType);
            searchProvider.reloadSuggestions();
          } else if (isRateTableColumn) {
            this.filterByLabEqRateTableName(cit.costItem.rateTableDatabaseId, cit.costItem.rateTableName, labEqType);
            searchProvider.reloadSuggestions();
          }
        }
      }
    }
  }

  onAutoCompleteEnteredFormulas(item: { id: string }): void {
    if (this.formulaLogic.hasValue) {
      const formulaName = this.formulaLogic.value;
      if (formulaName) {
        let match = this.formulas.find((f) => f.name === formulaName);
        if (match) {
          const newFormulaId = match.id;
          this.applyUserChange(item, this.fieldNameFormulaId, newFormulaId, ChangeMethod.CellEdit);
        } else {
          this.formulaLogic.errorCode = 'noMatchesFound';
        }
      }
    } else {
      this.applyUserChange(item, this.fieldNameFormulaId, '', ChangeMethod.CellEdit);
    }
  }

  onAutoCompleteEnteredKeyQuantityType(item: { id: string }): void {
    if (this.keyQuantityTypeLogic.hasValue) {
      const keyQuantityTypeName = this.keyQuantityTypeLogic.value;
      if (keyQuantityTypeName) {
        let match = this.keyQuantityTypes.find((kqt) => kqt.name === keyQuantityTypeName);
        if (match) {
          this.applyUserChange(item, this.fieldNameKeyQuantityType, keyQuantityTypeName, ChangeMethod.CellEdit);
        } else {
          this.keyQuantityTypeLogic.errorCode = 'noMatchesFound';
        }
      }
    } else {
      this.applyUserChange(item, this.fieldNameKeyQuantityType, '', ChangeMethod.CellEdit);
    }
  }

  onAutoCompleteSelectedFormulas(selected: SuggestionSelection, item: { id: string }): void {
    const value = this.formulaSearchProvider.getSelectedValue(selected);
    const formulaName = value;
    let match = this.formulas.find((f) => f.name === formulaName);
    let newFormulaId = '';
    if (match) {
      newFormulaId = match.id;
    }

    this.applyUserChange(item, this.fieldNameFormulaId, newFormulaId, ChangeMethod.SelectFromList);
  }

  onAutoCompleteSelectedKeyQuantityType(selected: SuggestionSelection, item: { id: string }): void {
    const value = this.keyQuantityTypeSearchProvider.getSelectedValue(selected);
    const keyQuantityTypeName = value;
    let match = this.keyQuantityTypes.find((kqt) => kqt.name === keyQuantityTypeName);
    let newKeyQuantityType = '';
    if (match) {
      newKeyQuantityType = match.name;
    }

    this.applyUserChange(item, this.fieldNameKeyQuantityType, newKeyQuantityType, ChangeMethod.SelectFromList);
  }

  // sameLabEqName(name1: string, name2: string): boolean {
  //   return FieldUtils.sameLocaleLowerCase(name1, name2);
  // }

  // sameLabEqCode(code1: string, code2: string): boolean {
  //   return FieldUtils.sameLocaleLowerCase(code1, code2);
  // }
  //const crewsOrFleets = isEquipmentCostType ? this.fleets : this.crews;
  //let match = databases.find(db => this.sameLabEqName(db.name, databaseName));
  //const rateTables = isEquipmentCostType ? this.equipmentRateTables : this.laborRateTables;
  //const databases = isEquipmentCostType ? this.equipmentDatabases : this.laborDatabases;
  //let match = crewsOrFleets.find(cf => this.sameLabEqCode(cof.code, crewOrFleetCode));
  //let match = databases.find(db => this.sameLabEqName(db.name, databaseName));
  //let match = rateTables.find(rt => this.sameLabEqName(rt.name, rateTableName));
  //let match = rateTableColumns.find(rtc => this.sameLabEqName(rtc.name, rateTableColumnName));
  //let match = crewsOrFleets.find(cf => this.sameLabEqCode(cf.code, crewOrFleetCode));

  onAutoCompleteEnteredLabEq(item: { id: string }, fieldName): void {
    const textLogic = this.textLogics[fieldName];
    if (textLogic?.hasValue) {
      const isEquipmentCostType = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment;
      const labEqType = isEquipmentCostType ? LabEqType.Equipment : LabEqType.Labor;
      const isCode = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('code'));
      const isDatabase = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableDatabaseName'));
      const isRateTable = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableName'));
      const isRateTableColumn = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableColumnName'));

      if (isDatabase) {
        const databasesSearchProvider = isEquipmentCostType
          ? this.equipmentDatabasesSearchProvider
          : this.laborDatabasesSearchProvider;
        const databaseName = textLogic.value;
        if (databaseName) {
          let match = databasesSearchProvider.matchItem(databaseName);
          if (match) {
            this.applyUserChange(item, fieldName, databaseName, ChangeMethod.CellEdit);
          } else {
            textLogic.errorCode = 'noMatchesFound';
          }
        }
      } else if (isRateTable) {
        const rateTablesSearchProvider = isEquipmentCostType
          ? this.equipmentRateTablesSearchProvider
          : this.laborRateTablesSearchProvider;
        const rateTableName = textLogic.value;
        if (rateTableName) {
          let match = rateTablesSearchProvider.matchItem(rateTableName);
          if (match) {
            this.applyUserChange(item, fieldName, rateTableName, ChangeMethod.CellEdit);
          } else {
            textLogic.errorCode = 'noMatchesFound';
          }
        }
      } else if (isRateTableColumn) {
        const rateTablesColumnSearchProvider = isEquipmentCostType
          ? this.equipmentRateTableColumnsSearchProvider
          : this.laborRateTableColumnsSearchProvider;
        const rateTableColumnName = textLogic.value;
        if (rateTableColumnName) {
          let match = rateTablesColumnSearchProvider.matchItem(rateTableColumnName);
          if (match) {
            this.applyUserChange(item, fieldName, rateTableColumnName, ChangeMethod.CellEdit);
          } else {
            textLogic.errorCode = 'noMatchesFound';
          }
        }
      } else if (isCode) {
        const crewsOrFleetsProvider = isEquipmentCostType ? this.fleetsSearchProvider : this.crewsSearchProvider;
        const crewOrFleetCode = textLogic.value;
        if (crewOrFleetCode) {
          let match = crewsOrFleetsProvider.matchItem(crewOrFleetCode);
          if (match) {
            this.applyUserChange(item, fieldName, crewOrFleetCode, ChangeMethod.CellEdit);
          } else {
            textLogic.errorCode = 'noMatchesFound';
          }
        }
      }
    } else {
      this.applyUserChange(item, fieldName, '', ChangeMethod.CellEdit);
    }
  }

  onAutoCompleteSelectedLabEq(selected: SuggestionSelection, item: { id: string }, fieldName): void {
    const searchProvider = this.searchProviders[fieldName];
    const value = searchProvider.getSelectedValue(selected);
    const isEquipmentCostType = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment;
    const isCode = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('code'));
    const isDatabase = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableDatabaseName'));
    const isRateTable = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableName'));
    const isRateTableColumn = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('rateTableColumnName'));

    let newValue = '';

    if (isDatabase) {
      const databaseName = value;
      const databasesSearchProvider = isEquipmentCostType
        ? this.equipmentDatabasesSearchProvider
        : this.laborDatabasesSearchProvider;

      let match = databasesSearchProvider.matchItem(databaseName);
      if (match) {
        newValue = match.namedValue.name;
      }
    } else if (isRateTable) {
      const rateTableName = value;
      const rateTablesSearchProvider = isEquipmentCostType
        ? this.equipmentRateTablesSearchProvider
        : this.laborRateTablesSearchProvider;
      let match = rateTablesSearchProvider.matchItem(rateTableName);
      if (match) {
        newValue = match.namedValue.name;
      }
    } else if (isRateTableColumn) {
      const rateTableColumnName = value;
      const rateTableColumnsSearchProvider = isEquipmentCostType
        ? this.equipmentRateTableColumnsSearchProvider
        : this.laborRateTableColumnsSearchProvider;
      let match = rateTableColumnsSearchProvider.matchItem(rateTableColumnName);
      if (match) {
        newValue = match.namedValue.name;
      }
    } else if (isCode) {
      const crewOrFleetCode = value;
      const crewsOrFleetsSearchProvider = isEquipmentCostType ? this.fleetsSearchProvider : this.crewsSearchProvider;
      let match = crewsOrFleetsSearchProvider.matchItemCode(crewOrFleetCode);
      if (match) {
        newValue = match.namedValue.code;
      }
    }

    this.applyUserChange(item, fieldName, newValue, ChangeMethod.SelectFromList);
  }
}
