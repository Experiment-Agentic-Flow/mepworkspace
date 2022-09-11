import { TranslocoService } from "@ngneat/transloco";
import { Formula } from "../../../../../../../twine-persist/src/lib/costlibraries/models/dto/formula/formula";
import { FormulaSearchProvider, NameSearchProvider, SearchProvider, SuggestionSelection } from "../../../../../../../ui-common/src/lib/components/autoComplete/search-providers";
import { AutoCompleteCustomEditor } from "../../../../../../../ui-common/src/lib/components/spreadsheet/spreadsheet.component";
import { ViewState } from "../../../../../../../ui-common/src/lib/components/spreadsheet/view/view-state";
import { TextInputLogic } from "../../../../../../../ui-common/src/lib/components/textinput/logic/text-input-logic";
import { ChangeMethod } from "../../../../../../../utils-common/src/lib/components/change/change-method";
import { FieldPath } from "../../../../../../../utils-common/src/lib/components/field/fieldpath";
import { EstimateItem } from "../../data/EstimateItem";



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


  setFormulas(formulas: Formula[]) {
    this.formulas = formulas;
    this.formulaSearchProvider.setItems(formulas);
  }

  setKeyQuantityTypes(keyQuantityTypes: {id: string, name: string}[]) {
    this.keyQuantityTypes = keyQuantityTypes;
    this.keyQuantityTypeSearchProvider.setItems(keyQuantityTypes);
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
      return FieldPath.getValueFromPropertyPath(item, this.fieldNameKeyQuantityType);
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
    
    return;
  }

  onAutoCompleteSelected(selected: SuggestionSelection, item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId  ) {
      this.onAutoCompleteSelectedFormulas(selected, item);
    } else if (fieldName == this.fieldNameKeyQuantityType ) {
      this.onAutoCompleteSelectedKeyQuantityType(selected, item);
    }
  }

  onAutoCompleteEntered(item: {id: string}, fieldName: string): void {
    if (fieldName == this.fieldNameFormulaName || fieldName == this.fieldNameFormulaId) {
      this.onAutoCompleteEnteredFormulas(item);
    } else if (fieldName == this.fieldNameKeyQuantityType ) {
      this.onAutoCompleteEnteredKeyQuantityType(item);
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
}