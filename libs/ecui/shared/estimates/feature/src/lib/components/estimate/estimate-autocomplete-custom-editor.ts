import { TranslocoService } from "@ngneat/transloco";
import { Formula } from "../../../../../../../twine-persist/src/lib/costlibraries/models/dto/formula/formula";
import { CodeAndNameSearchProvider, FormulaSearchProvider, NameSearchProvider, SearchProvider, SuggestionSelection, UnitSearchProvider } from "../../../../../../../ui-common/src/lib/components/autoComplete/search-providers";
import { AutoCompleteCustomEditor, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { ChangeMethod, FieldPath } from "@hcworkspace/ecui/utils-common";
import { EstimateItem } from "../../data/EstimateItem";
import { CostCategory } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { CostItem } from "../../data/CostItem";
import { CostType } from "../../data/CostType";
import { BaseRateColumn, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";



export class EstimateAutoCompleteCustomEditor implements AutoCompleteCustomEditor {
  private fieldNameKeyQuantityType = EstimateItem.nameof("keyQuantityType");
  private fieldNameFormulaName = EstimateItem.nameof("formulaName");
  private fieldNameFormulaId = EstimateItem.nameof("formulaId");

  private formulas: Formula[] = [];
  private formulaLogic = new TextInputLogic();
  private formulaSearchProvider = new FormulaSearchProvider();

  private keyQuantityTypes: {id: string, name: string}[] = [];
  private keyQuantityTypeLogic = new TextInputLogic();
  private keyQuantityTypeSearchProvider = new NameSearchProvider();

  private laborDatabases: {id: string, name: string, type: LabEqType}[] = [];
  private laborDatabasesLogic = new TextInputLogic();
  private laborDatabasesSearchProvider = new NameSearchProvider();

  private laborRateTables: {id: string, name: string, databaseId: string, baseRateColumns: {name: string}[]}[] = [];
  private laborRateTablesLogic = new TextInputLogic();
  private laborRateTablesSearchProvider = new NameSearchProvider();

  private laborRateTableColumns: {name: string}[] = [];
  private laborRateTableColumnsLogic = new TextInputLogic();
  private laborRateTableColumnsSearchProvider = new NameSearchProvider();

  private equipmentDatabases: {id: string, name: string, type: LabEqType}[] = [];
  private equipmentDatabasesLogic = new TextInputLogic();
  private equipmentDatabasesSearchProvider = new NameSearchProvider();

  private equipmentRateTables: {id: string, name: string, databaseId: string, baseRateColumns: {name: string}[]}[] = [];
  private equipmentRateTablesLogic = new TextInputLogic();
  private equipmentRateTablesSearchProvider = new NameSearchProvider();

  private equipmentRateTableColumns: {name: string}[] = [];
  private equipmentRateTableColumnsLogic = new TextInputLogic();
  private equipmentRateTableColumnsSearchProvider = new NameSearchProvider();

  private crews: {id: string, code: string, name: string, databaseId: string}[] = [];
  private crewsLogic = new TextInputLogic();
  private crewsSearchProvider = new CodeAndNameSearchProvider();

  private fleets: {id: string, code: string, name: string, databaseId: string}[] = [];
  private fleetsLogic = new TextInputLogic();
  private fleetsSearchProvider = new CodeAndNameSearchProvider();

  private costTypesByFieldName: {[key: string]: {code: string, name: string, costCategory: string}} = {};

  private textLogics: {[key: string]: TextInputLogic} = {};
  private searchProviders: {[key: string]: SearchProvider} = {};
  private placeholders: {[key: string]: string} = {};
  private disableds: {[key: string]: boolean} = {};
  private showingDropdowns: {[key: string]: boolean} = {};
  
  constructor(public applyUserChange: (dataItem: object, fieldName: string, value: any, method: ChangeMethod) => boolean, public translation: TranslocoService) {
    this.textLogics[this.fieldNameFormulaName] = this.formulaLogic;
    this.textLogics[this.fieldNameFormulaId] = this.formulaLogic;
    this.textLogics[this.fieldNameKeyQuantityType] = this.keyQuantityTypeLogic;

    this.searchProviders[this.fieldNameFormulaName] = this.formulaSearchProvider;
    this.searchProviders[this.fieldNameFormulaId] = this.formulaSearchProvider;
    this.searchProviders[this.fieldNameKeyQuantityType] = this.keyQuantityTypeSearchProvider;

    this.placeholders[this.fieldNameFormulaName] = this.translation ? this.translation.translate("itemsContainer.placeHolders.formulaName") : "Choose...";
    this.placeholders[this.fieldNameFormulaId] = this.placeholders[this.fieldNameFormulaName];
    this.placeholders[this.fieldNameKeyQuantityType] = this.translation ? this.translation.translate("itemsContainer.placeHolders.keyQuantityType") : "Choose...";

    this.disableds[this.fieldNameFormulaName] = false;
    this.disableds[this.fieldNameFormulaId] = false;
    this.disableds[this.fieldNameKeyQuantityType] = false;
    
    this.showingDropdowns[this.fieldNameFormulaName] = false;
    this.showingDropdowns[this.fieldNameFormulaId] = false;
    this.showingDropdowns[this.fieldNameKeyQuantityType] = false;    
  }

  setCostTypes(costTypes: {code: string, name: string, costCategory: string}[]) {
    this.costTypesByFieldName = {};
    costTypes.forEach(ct => {
      let isLaborCostType = ct.costCategory === CostCategory.Labor;
      let isEquipmentCostType = ct.costCategory === CostCategory.Equipment;
      let isLaborOrEquipmentCostType = isLaborCostType || isEquipmentCostType;
      
      let fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof("code"))
      let transLocoKey = "";
      if (isLaborCostType) {
        this.textLogics[fieldName] = this.crewsLogic;
        this.searchProviders[fieldName] = this.crewsSearchProvider;
        transLocoKey = "costItems.placeHolders.labEqCrew";
      } else if (isEquipmentCostType) {
        this.textLogics[fieldName] = this.fleetsLogic;
        this.searchProviders[fieldName] = this.fleetsSearchProvider;
        transLocoKey = "costItems.placeHolders.labEqFleet";      
      }

      if (isLaborOrEquipmentCostType) {
        this.costTypesByFieldName[fieldName] = ct;        
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;        
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : "Choose...";
      }      


      fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof("labEqDatabaseName"))
      transLocoKey = "costItems.placeHolders.labEqDatabase";      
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
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : "Choose...";
      }      


      fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof("labEqRateTableName"))
      transLocoKey = "costItems.placeHolders.labEqRateTable";      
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
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : "Choose...";
      }      


      fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof("labEqRateTableColumnName"))
      transLocoKey = "costItems.placeHolders.labEqRateTableColumn";      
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
        this.placeholders[fieldName] = this.translation ? this.translation.translate(transLocoKey) : "Choose...";
      }      
    });
  }

  filterByLabEqDatabaseId(databaseId: string | undefined, type?: LabEqType) {
    if (type === LabEqType.Labor) {
      // const databases = databaseId ? this.laborDatabases.filter(db => db.id == databaseId) : this.laborDatabases;
      // this.laborDatabasesSearchProvider.setItems(databases);

      const crews = databaseId ? this.crews.filter(c => c.databaseId == databaseId) : this.crews;
      this.crewsSearchProvider.setItems(crews);

      const rateTables = databaseId ? this.laborRateTables.filter(rt => rt.databaseId == databaseId) : this.laborRateTables;
      this.laborRateTablesSearchProvider.setItems(rateTables);
    } else {
      // const databases = databaseId ? this.equipmentDatabases.filter(db => db.id == databaseId) : this.equipmentDatabases;
      // this.laborDatabasesSearchProvider.setItems(databases);

      const fleets = databaseId ? this.fleets.filter(c => c.databaseId == databaseId) : this.fleets;
      this.fleetsSearchProvider.setItems(fleets);

      const rateTables = databaseId ? this.equipmentRateTables.filter(rt => rt.databaseId == databaseId) : this.equipmentRateTables;
      this.equipmentRateTablesSearchProvider.setItems(rateTables);
    }
  }

  getLabEqRateTableColumns(labEqDatabaseId: string, rateTableName: string | undefined, type: LabEqType): BaseRateColumn[] {
    const baseRateColumns: BaseRateColumn[] = [];

    if (type === LabEqType.Labor) {
      const rateTables = this.laborRateTables.filter(rt => ( ! labEqDatabaseId || rt.databaseId == labEqDatabaseId) && ( ! rateTableName || rt.name === rateTableName));

      rateTables.forEach(rt => { 
        rt.baseRateColumns.forEach(baseRateColumn => { 
          if ( ! baseRateColumns.firstOrDefault(brc => baseRateColumn.name === brc.name)) {
            baseRateColumns.push(baseRateColumn);
          }
        });
      });
    } else {
      const rateTables = this.equipmentRateTables.filter(rt => ( ! labEqDatabaseId || rt.databaseId == labEqDatabaseId) && ( ! rateTableName || rt.name === rateTableName));

      const baseRateColumns = [];
      rateTables.forEach(rt => { 
        rt.baseRateColumns.forEach(baseRateColumn => { 
          if ( ! baseRateColumns.firstOrDefault(brc => baseRateColumn.name === brc.name)) {
            baseRateColumns.push(baseRateColumn);
          }
        });
      });
    }

    return baseRateColumns;
  }

  filterByLabEqRateTableName(labEqDatabaseId: string, rateTableName: string | undefined, type: LabEqType) {
    if (type === LabEqType.Labor) {
      this.laborRateTableColumns = this.getLabEqRateTableColumns(labEqDatabaseId, rateTableName, type);

      this.laborRateTableColumnsSearchProvider.setItems(this.laborRateTableColumns);
    } else {
      this.equipmentRateTableColumns = this.getLabEqRateTableColumns(labEqDatabaseId, rateTableName, type);

      this.equipmentRateTableColumnsSearchProvider.setItems(this.equipmentRateTableColumns);
    }
  }


  setLaborDatabases(databases: {id: string, name: string, type: LabEqType}[]) {
    this.laborDatabases = databases;//.filter(db => db.type == LabEqType.Labor);
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Labor)
        this.laborDatabasesSearchProvider.setItems(this.laborDatabases);
    });
  }

  setEquipmentDatabases(databases: {id: string, name: string, type: LabEqType}[]) {
    this.equipmentDatabases = databases;//.filter(db => db.type == LabEqType.Equipment);
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment)
        this.equipmentDatabasesSearchProvider.setItems(databases);
    });
  }

  setLaborRateTables(rateTables: {id: string, name: string, databaseId: string, baseRateColumns: {name: string}[]}[]) {
    this.laborRateTables = rateTables;
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Labor)
        this.laborRateTablesSearchProvider.setItems(this.laborRateTables);
    });
  }

  setEquipmentRateTables(rateTables: {id: string, name: string, databaseId: string, baseRateColumns: {name: string}[]}[]) {
    this.equipmentRateTables = rateTables;
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment)
        this.equipmentRateTablesSearchProvider.setItems(this.equipmentRateTables);
    });
  }  

  setFleets(fleet: {id: string, code: string, name: string, databaseId: string}[]) {
    this.fleets = fleet;
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment)
        this.fleetsSearchProvider.setItems(fleet);
    });
  }

  setCrews(crews: {id: string, code: string, name: string, databaseId: string}[]) {
    this.crews = crews;
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Labor)
        this.crewsSearchProvider.setItems(crews);
    });
  }

  setFormulas(formulas: Formula[]) {
    this.formulas = formulas;
    this.formulaSearchProvider.setItems(this.formulas);
  }

  setKeyQuantityTypes(keyQuantityTypes: {id: string, name: string}[]) {
    this.keyQuantityTypes = keyQuantityTypes;
    this.keyQuantityTypeSearchProvider.setItems(this.keyQuantityTypes);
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

  getInitialValue(item: {id: string}, fieldName: string): string | number | undefined {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId ) {
      let formula = this.formulas.firstOrDefault(f => f.id === FieldPath.getValueFromPropertyPath(item, this.fieldNameFormulaId))
      return formula ? formula.name: "";
    }

    if (fieldName == this.fieldNameKeyQuantityType ) {
      return FieldPath.getValueFromPropertyPath(item, fieldName);
    }
    
    const costType = this.costTypesByFieldName[fieldName];
    if (costType) {
      return FieldPath.getValueFromPropertyPath(item, fieldName);
    }
    
    return undefined;
  }

  setInitialValue(item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId ) {
      const formula = this.formulas.find(f => f.id === FieldPath.getValueFromPropertyPath(item, this.fieldNameFormulaId));
      const formulaName = formula ? formula.name : "";
      this.formulaLogic.setInitialValue(formulaName);
    }

    if (fieldName == this.fieldNameKeyQuantityType ) {
      const keyQuantityTypeName = FieldPath.getValueFromPropertyPath(item, this.fieldNameKeyQuantityType);
      this.keyQuantityTypeLogic.setInitialValue(keyQuantityTypeName);
    }
    
    const costType = this.costTypesByFieldName[fieldName];
    if (costType) {
      const textLogic = this.textLogics[fieldName];      
      const value = FieldPath.getValueFromPropertyPath(item, fieldName);
      textLogic.setInitialValue(value);
    }

    return;
  }

  onAutoCompleteSelected(selected: SuggestionSelection, item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId  ) {
      this.onAutoCompleteSelectedFormulas(selected, item);
    } else if (fieldName == this.fieldNameKeyQuantityType ) {
      this.onAutoCompleteSelectedKeyQuantityType(selected, item);
    } else if (this.costTypesByFieldName[fieldName]) {
      this.onAutoCompleteSelectedLabEq(selected, item, fieldName);
    }
  }

  onAutoCompleteEntered(item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      this.onAutoCompleteEnteredFormulas(item);
    } else if (fieldName == this.fieldNameKeyQuantityType ) {
      this.onAutoCompleteEnteredKeyQuantityType(item);
    } else if (this.costTypesByFieldName[fieldName]) {
      this.onAutoCompleteEnteredLabEq(item, fieldName);
    }
  }

  reloadSuggestions(dataItem: object, fieldName: string) {
    const searchProvider = this.getSearchProvider(fieldName);
    if (searchProvider && dataItem instanceof EstimateItem) {
      const estimateItem = dataItem as EstimateItem;
      const costType = this.costTypesByFieldName[fieldName];
      if ( ! costType)
        searchProvider.reloadSuggestions();
      else {
        const cit = estimateItem.getCostItemAndTypeFromFieldName(fieldName);
        if (cit) {
          const isEquipment = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment;
          const isCode = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("code"));
          //const isDatabase = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqDatabaseName"));
          const isRateTable = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqRateTableName"));
          const isRateTableColumn = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqRateTableColumnName"));
          if (isRateTable || isCode) {
            this.filterByLabEqDatabaseId(cit.costItem.labEqDatabaseId, isEquipment ? LabEqType.Equipment : LabEqType.Labor);
            searchProvider.reloadSuggestions();
          } else if (isRateTableColumn) {
            this.filterByLabEqRateTableName (cit.costItem.labEqDatabaseId, cit.costItem.labEqRateTableName, isEquipment ? LabEqType.Equipment : LabEqType.Labor);
            searchProvider.reloadSuggestions();
          }
        }
      }
    }
  }

  onAutoCompleteEnteredFormulas(item: {id: string}): void {

    if (this.formulaLogic.hasValue) {
      const formulaName = this.formulaLogic.value;
      if (formulaName) {
        let match = this.formulas.firstOrDefault(f => f.name === formulaName);
        if (match) {
          const newFormulaId = match.id;
          this.applyUserChange(item, this.fieldNameFormulaId, newFormulaId, ChangeMethod.CellEdit);
        } else {
          this.formulaLogic.errorCode = "noMatchesFound";
        }
      }
    } else {
      this.applyUserChange(item, this.fieldNameFormulaId, "", ChangeMethod.CellEdit);
    }
  };


  onAutoCompleteEnteredKeyQuantityType(item: {id: string}): void {
    if (this.keyQuantityTypeLogic.hasValue) {
      const keyQuantityTypeName = this.keyQuantityTypeLogic.value;
      if (keyQuantityTypeName) {
        let match = this.keyQuantityTypes.firstOrDefault(kqt => kqt.name === keyQuantityTypeName);
        if (match) {
          this.applyUserChange(item, this.fieldNameKeyQuantityType, keyQuantityTypeName, ChangeMethod.CellEdit);
        } else {
          this.keyQuantityTypeLogic.errorCode = "noMatchesFound";
        }
      }
    } else {
      this.applyUserChange(item, this.fieldNameKeyQuantityType, "", ChangeMethod.CellEdit);
    }
  };


  onAutoCompleteSelectedFormulas(selected: SuggestionSelection, item: {id: string}): void {
    const value = this.formulaSearchProvider.getSelectedValue(selected);
    const formulaName = value;
    let match = this.formulas.firstOrDefault(f => f.name === formulaName);
    let newFormulaId = "";
    if (match)
      newFormulaId = match.id;

    this.applyUserChange(item, this.fieldNameFormulaId, newFormulaId, ChangeMethod.SelectFromList);
    }

  onAutoCompleteSelectedKeyQuantityType(selected: SuggestionSelection, item: {id: string}): void {
    const value = this.keyQuantityTypeSearchProvider.getSelectedValue(selected);
    const keyQuantityTypeName = value;
    let match = this.keyQuantityTypes.firstOrDefault(kqt => kqt.name === keyQuantityTypeName);
    let newKeyQuantityType = "";
    if (match)
      newKeyQuantityType = match.name;

    this.applyUserChange(item, this.fieldNameKeyQuantityType, newKeyQuantityType, ChangeMethod.SelectFromList);
  }


  onAutoCompleteEnteredLabEq(item: {id: string}, fieldName): void {
    const textLogic = this.textLogics[fieldName];
    if (textLogic?.hasValue) {
      const isEquipment = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment;
      const isDatabase = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqDatabaseName"));
      const isRateTable = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqRateTableName"));
      const isRateTableColumn = EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof("labEqRateTableColumnName"));
  
      if (isDatabase) {
        const databases = isEquipment ? this.laborDatabases : this.equipmentDatabases;
        const databaseName = textLogic.value;
        if (databaseName) {
          let match = databases.firstOrDefault(db => db.name === databaseName);
          if (match) {
            this.applyUserChange(item, fieldName, databaseName, ChangeMethod.CellEdit);
          } else {
            textLogic.errorCode = "noMatchesFound";
          }
        }
      } else if (isRateTable) {
        const rateTables = isEquipment ? this.laborRateTables : this.equipmentRateTables;
        const rateTableName = textLogic.value;
        if (rateTableName) {
          let match = rateTables.firstOrDefault(rt => rt.name === rateTableName);
          if (match) {
            this.applyUserChange(item, fieldName, rateTableName, ChangeMethod.CellEdit);
          } else {
            textLogic.errorCode = "noMatchesFound";
          }
        }
      } else if (isRateTableColumn) {
        // TODO
      } else {
          const crewsOrFleets = isEquipment ? this.fleets : this.crews;
          const crewOrFleetCode = textLogic.value;
          if (crewOrFleetCode) {
            let match = crewsOrFleets.firstOrDefault(cof => cof.code === crewOrFleetCode);
            if (match) {
              this.applyUserChange(item, fieldName, crewOrFleetCode, ChangeMethod.CellEdit);
            } else {
              textLogic.errorCode = "noMatchesFound";
            }
          }
        }

    } else {
      this.applyUserChange(item, fieldName, "", ChangeMethod.CellEdit);
    }
  }

 
  onAutoCompleteSelectedLabEq(selected: SuggestionSelection, item: {id: string}, fieldName): void {
    const searchProvider = this.searchProviders[fieldName];
    const value = searchProvider.getSelectedValue(selected);
    const isEquipment = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment;
    const isDatabase = fieldName.endsWith("." + CostItem.nameof("labEqDatabaseName"));
    const isRateTable = fieldName.endsWith("." + CostItem.nameof("labEqRateTableName"));
    const isRateTableColumn = fieldName.endsWith("." + CostItem.nameof("labEqRateTableColumnName"));

    let newValue = "";

    if (isDatabase) {
      const databaseName = value;
      const databases = isEquipment ? this.equipmentDatabases : this.laborDatabases;
      let match = databases.firstOrDefault(p => p.name === databaseName);
      if (match)
        newValue = match.name;
    } else if (isRateTable) {
      const rateTableName = value;
      const rateTables = isEquipment ? this.equipmentRateTables : this.laborRateTables;
      let match = rateTables.firstOrDefault(p => p.name === rateTableName);
      if (match)
        newValue = match.name;
    } else if (isRateTableColumn) {
      const rateTableColumnName = value;
      const rateTableColumns = this.getLabEqRateTableColumns("", "", isEquipment ? LabEqType.Equipment : LabEqType.Labor);
      let match = rateTableColumns.firstOrDefault(p => p.name === rateTableColumnName);
      if (match)
        newValue = match.name;
    } else {
      const crewOrFleetCode = value;
      const crewsOrFleets = isEquipment ? this.fleets : this.crews;
      let match = crewsOrFleets.firstOrDefault(p => p.code === crewOrFleetCode);
      if (match)
        newValue = match.code;
    }

    this.applyUserChange(item, fieldName, newValue, ChangeMethod.SelectFromList);
  }

}