import { TranslocoService } from "@ngneat/transloco";
import { Formula } from "../../../../../../../twine-persist/src/lib/costlibraries/models/dto/formula/formula";
import { FormulaSearchProvider, NameSearchProvider, SearchProvider, SuggestionSelection, UnitSearchProvider } from "../../../../../../../ui-common/src/lib/components/autoComplete/search-providers";
import { AutoCompleteCustomEditor, TextInputLogic, ViewState } from "@hcworkspace/ecui/ui-common";
import { ChangeMethod, FieldPath } from "@hcworkspace/ecui/utils-common";
import { EstimateItem } from "../../data/EstimateItem";
import { CostCategory } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { CostItem } from "../../data/CostItem";
import { CostType } from "../../data/CostType";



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

  private crews: {id: string, code: string, name: string}[] = [];
  private crewsLogic = new TextInputLogic();
  private crewsSearchProvider = new UnitSearchProvider(); //TODO: create a CodeAndNameSearchProvider

  private equipment: {id: string, code: string, name: string}[] = [];
  private equipmentLogic = new TextInputLogic();
  private equipmentSearchProvider = new UnitSearchProvider();//TODO: create a CodeAndNameSearchProvider

  private costTypesByFieldName: {[key: string]: {code: string, name: string, costCategory: string}} = {};

  private textLogics: {[key: string]: TextInputLogic} = {};
  private searchProviders: {[key: string]: SearchProvider} = {};
  private placeholders: {[key: string]: string} = {};
  private disableds: {[key: string]: boolean} = {};
  private showingDropdowns: {[key: string]: boolean} = {};
  
  constructor(public viewState: ViewState, public translation: TranslocoService) {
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
      let fieldName = EstimateItem.composeCostItemFieldName(ct, CostItem.nameof("code"))
      if (ct.costCategory === CostCategory.Labor) {
        this.costTypesByFieldName[fieldName] = ct;        
        this.textLogics[fieldName] = this.crewsLogic;
        this.searchProviders[fieldName] = this.crewsSearchProvider;
        this.placeholders[fieldName] = this.translation ? this.translation.translate("itemsContainer.placeHolders.crewCode") : "Choose...";
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;        
      } else if (ct.costCategory === CostCategory.Equipment) {
        this.costTypesByFieldName[fieldName] = ct;        
        this.textLogics[fieldName] = this.equipmentLogic;
        this.searchProviders[fieldName] = this.equipmentSearchProvider;
        this.placeholders[fieldName] = this.translation ? this.translation.translate("itemsContainer.placeHolders.equipmentCode") : "Choose...";
        this.disableds[fieldName] = false;
        this.showingDropdowns[fieldName] = false;        
      }
    });

  }


  setEquipment(equipment: {id: string, code: string, name: string}[]) {
    this.equipment = equipment;
    Object.keys(this.costTypesByFieldName).forEach(fieldName => {
      const costType = this.costTypesByFieldName[fieldName];
      if (costType.costCategory == CostCategory.Equipment)
        this.equipmentSearchProvider.setItems(equipment);
    });
  }

  setCrews(crews: {id: string, code: string, name: string}[]) {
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
      const crewOrEquipmentCode = FieldPath.getValueFromPropertyPath(item, fieldName);
      textLogic.setInitialValue(crewOrEquipmentCode);
    }

    return;
  }

  onAutoCompleteSelected(selected: SuggestionSelection, item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId  ) {
      this.onAutoCompleteSelectedFormulas(selected, item);
    } else if (fieldName == this.fieldNameKeyQuantityType ) {
      this.onAutoCompleteSelectedKeyQuantityType(selected, item);
    } else if (this.costTypesByFieldName[fieldName]) {
      this.onAutoCompleteSelectedCrewOrEquipment(selected, item, fieldName);
    }
  }

  onAutoCompleteEntered(item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      this.onAutoCompleteEnteredFormulas(item);
    } else if (fieldName == this.fieldNameKeyQuantityType ) {
      this.onAutoCompleteEnteredKeyQuantityType(item);
    } else if (this.costTypesByFieldName[fieldName]) {
      this.onAutoCompleteEnteredCrewOrEquipment(item, fieldName);
    }
  }

  onAutoCompleteEnteredFormulas(item: {id: string}): void {

    if (this.formulaLogic.hasValue) {
      const formulaName = this.formulaLogic.value;
      if (formulaName) {
        let match = this.formulas.firstOrDefault(f => f.name === formulaName);
        if (match) {
          const newFormulaId = match.id;
          this.viewState.applyUserChange(item, this.fieldNameFormulaId, newFormulaId, ChangeMethod.CellEdit);
        } else {
          this.formulaLogic.errorCode = "noMatchesFound";
        }
      }
    } else {
      this.viewState.applyUserChange(item, this.fieldNameFormulaId, "", ChangeMethod.CellEdit);
    }
  };


  onAutoCompleteEnteredKeyQuantityType(item: {id: string}): void {
    if (this.keyQuantityTypeLogic.hasValue) {
      const keyQuantityTypeName = this.keyQuantityTypeLogic.value;
      if (keyQuantityTypeName) {
        let match = this.keyQuantityTypes.firstOrDefault(kqt => kqt.name === keyQuantityTypeName);
        if (match) {
          this.viewState.applyUserChange(item, this.fieldNameKeyQuantityType, keyQuantityTypeName, ChangeMethod.CellEdit);
        } else {
          this.keyQuantityTypeLogic.errorCode = "noMatchesFound";
        }
      }
    } else {
      this.viewState.applyUserChange(item, this.fieldNameKeyQuantityType, "", ChangeMethod.CellEdit);
    }
  };


  onAutoCompleteSelectedFormulas(selected: SuggestionSelection, item: {id: string}): void {
    const value = this.formulaSearchProvider.getSelectedValue(selected);
    const formulaName = value;
    let match = this.formulas.firstOrDefault(f => f.name === formulaName);
    let newFormulaId = "";
    if (match)
      newFormulaId = match.id;

    this.viewState.applyUserChange(item, this.fieldNameFormulaId, newFormulaId, ChangeMethod.SelectFromList);
    }

  onAutoCompleteSelectedKeyQuantityType(selected: SuggestionSelection, item: {id: string}): void {
    const value = this.keyQuantityTypeSearchProvider.getSelectedValue(selected);
    const keyQuantityTypeName = value;
    let match = this.keyQuantityTypes.firstOrDefault(kqt => kqt.name === keyQuantityTypeName);
    let newKeyQuantityType = "";
    if (match)
      newKeyQuantityType = match.name;

    this.viewState.applyUserChange(item, this.fieldNameKeyQuantityType, newKeyQuantityType, ChangeMethod.SelectFromList);
  }


  onAutoCompleteEnteredCrewOrEquipment(item: {id: string}, fieldName): void {
    const textLogic = this.textLogics[fieldName];
    if (textLogic?.hasValue) {
      const isEquipment = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment ;
      const crewsOrEquipment = isEquipment ? this.equipment : this.crews;
      const crewOrEquipmentCode = textLogic.value;
      if (crewOrEquipmentCode) {
        let match = crewsOrEquipment.firstOrDefault(kqt => kqt.code === crewOrEquipmentCode);
        if (match) {
          this.viewState.applyUserChange(item, fieldName, crewOrEquipmentCode, ChangeMethod.CellEdit);
        } else {
          textLogic.errorCode = "noMatchesFound";
        }
      }
    } else {
      this.viewState.applyUserChange(item, fieldName, "", ChangeMethod.CellEdit);
    }
  };

 
  onAutoCompleteSelectedCrewOrEquipment(selected: SuggestionSelection, item: {id: string}, fieldName): void {
    const searchProvider = this.searchProviders[fieldName];
    const value = searchProvider.getSelectedValue(selected);
    const crewOrEquipmentCode = value;
    const isEquipment = this.costTypesByFieldName[fieldName].costCategory === CostCategory.Equipment ;
    const crewsOrEquipment = isEquipment ? this.equipment : this.crews;
    let match = crewsOrEquipment.firstOrDefault(p => p.code === crewOrEquipmentCode);
    let newCode = "";
    if (match)
      newCode = match.code;

    this.viewState.applyUserChange(item, fieldName, newCode, ChangeMethod.SelectFromList);
  }

}