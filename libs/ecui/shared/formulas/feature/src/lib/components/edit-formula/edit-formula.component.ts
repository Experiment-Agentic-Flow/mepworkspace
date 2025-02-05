import { Component, OnDestroy, OnInit, AfterViewChecked, AfterViewInit, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { ColumnInfo, DataType, FieldUtils, RepositoryByKey, TranslationLanguageChanged, ValueToText } from "@hcworkspace/ecui/utils-common";
import { Guid } from 'guid-typescript';
import { VariableUtilities } from '@hcworkspace/ecui/shared/cost-library/feature';
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { AutoCompleteComponent, EmptyStateData, TitleBarMode, TitleBarService } from "@hcworkspace/ecui/ui-common";
import { TextInputComponent } from "@hcworkspace/ecui/ui-common";
import { TextInputLogic } from "@hcworkspace/ecui/ui-common";
//import { SortingColumnHeadersLogic } from "@hcworkspace/ecui/ui-common";
import { DropdownItem } from "@hcworkspace/ecui/ui-common";
import { MoreKeys } from "@hcworkspace/ecui/ui-common";
import { FocusHelper } from "@hcworkspace/ecui/utils-common";
import { BreadcrumbItem, BsConfirmModalComponent, ConfirmModalData, FormulaDefinitionChanges } from '@hcworkspace/ecui/ui-common';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/estimates/feature';
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { SimpleColumnInfo } from "@hcworkspace/ecui/utils-common";
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { Formula, FormulaDto, FormulaMetaData, Variable, VariableChoice, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import { TakeoffCalculatorComponent } from "@hcworkspace/ecui/shared/takeoff-calculator/feature";

@Component({
  selector: 'twineworkspace-edit-formula',
  templateUrl: './edit-formula.component.html',
  styleUrls: ['./edit-formula.component.scss']
})
export class EditFormulaComponent implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  @ViewChild("nameInput") nameInput: TextInputComponent;
  @ViewChild("formulaUnitsCombo") formulaUnitsCombo: AutoCompleteComponent;
  @ViewChild('formulaVariableDeleteConfirmModal') formulaVariableDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('takeoffCalculator') takeoffCalculator: TakeoffCalculatorComponent;

  focusHelper: FocusHelper;
  formulaId: string;
  formula: Formula;
  allFormulas: Formula[];
  formulaForCalculator: Formula;
  nameLogic: TextInputLogic = new TextInputLogic();;
  private unsubscribe = new Subject<void>();
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  moreVariableMenuItems: DropdownItem[] = [];
  variables: Variable[] = [];
  variablesColumnInfos: ColumnInfo[] = [];
  //variablesColumnHeadersLogic: SortingColumnHeadersLogic<Variable>;
  formulaDefinitionChanges : FormulaDefinitionChanges;
  showVariables = true;
  showEditVariablePanel = false;
  showFormula = true;
  showCalculatorPanel = true;

  selectedVariable: Variable;
  selectedVariableIsNew = false;
  editVariableId = "variable";
  emptyStateData: EmptyStateData;
  isVariableAddDisabled = false;
  nameMax = FormulaDto.constraints.name.maxLength;
  deleteDefinedVariable: Variable;
  updateVariable = false;
  units: UnitWithCode[];
  private translationLanguageChanged: TranslationLanguageChanged;
  private variableUtilities: VariableUtilities;
  showTitleInTitleBar = true;
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>("code");
  private testCalculationLabel = "";  
  
  constructor(
    private readonly unitRepository: UnitRepository,
    private readonly formulaRepository: FormulaRepository,
    private readonly formulaEngineManager: FormulaEngineManager,
    private translation: TranslocoService,
    private titleBarService: TitleBarService,
    private route: ActivatedRoute)
  {
    this.variableUtilities = new VariableUtilities(translation);
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.focusHelper = new FocusHelper();
    this.initializeEmptyState();
    this.setupTitleBarItem();
    this.languageChanged();
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("editFormula.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  onVariableCheckbox() {
    this.showVariables = !this.showVariables;
    this.selectedVariable = undefined;
    this.showEditVariablePanel = false;
  }

  private createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    format?: string,
    valueToTextMap?: any,
    displayAsIcon?: boolean
  ): ColumnInfo {
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, "", format);

    columnInfo.label = label;
    columnInfo.valueToTextMap = valueToTextMap;
    columnInfo.displayAsIcon = displayAsIcon;

    return columnInfo;
  }

  createColumnInfos() {
    const formatNumbers = "V8:Z-";
    this.variablesColumnInfos = [
      this.createColumnInfo(FieldPath.nameof<Variable>("name"), this.CostLibraryTl("nameColumnLabel"), 130, DataType.String),
      this.createColumnInfo(FieldPath.nameof<Variable>("unit"), this.CostLibraryTl("unitColumnLabel"), 30, DataType.String),
      this.createColumnInfo(FieldPath.nameof<Variable>("initialValue"), this.CostLibraryTl("initialValueColumnLabel"), 30, DataType.Number, formatNumbers),
      this.createColumnInfo(FieldPath.nameof<Variable>("minimum"), this.CostLibraryTl("minimumColumnLabel"), 30, DataType.Number, formatNumbers),
      this.createColumnInfo(FieldPath.nameof<Variable>("maximum"), this.CostLibraryTl("maximumColumnLabel"), 30, DataType.Number, formatNumbers),
      this.createColumnInfo(FieldPath.makeObjectPath(FieldPath.nameof<Variable>("choices"), "length"), this.CostLibraryTl("choicesColumnLabel"), 30, DataType.Number, formatNumbers)
    ];
  }

  languageChanged() {
    this.testCalculationLabel = this.translation.translate("editFormula.testCalculation");
    this.createColumnInfos();
    this.loadVariableMoreMenuItems();
    this.setBreadcrumbs();
    this.initializeEmptyState();
    this.setupTitleBarItem();
    }

  loadVariableMoreMenuItems() {
    this.moreVariableMenuItems.clear();

    const moreVariableMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreVariableMenuItems.key = MoreKeys.Delete;
    this.moreVariableMenuItems.push(moreVariableMenuItems);
  }

  selectFormulaNameText() {
    setTimeout(() => {
      if (this.nameInput && this.nameInput.input && this.nameInput.input.nativeElement) {
        this.nameInput.input.nativeElement.focus();
        this.nameInput.input.nativeElement.select();
      }
    }, 500);
  }

  getFormulaForCalculator() {
    const formulaForCalculator = new Formula();
    Object.assign(formulaForCalculator, this.formula);
    formulaForCalculator.variables = [...this.variables];
    
    formulaForCalculator.name = this.testCalculationLabel;
    return formulaForCalculator;
  }

  init(formulaId: string) {
    this.formulaId = formulaId;

      this.formulaRepository.getFormulas().subscribe(
        (data) => {
          this.allFormulas = data;
          this.formula = this.allFormulas.find(f => f.id === formulaId);
          if (this.formula) {
            this.formula.variables.sort((a, b) => a.order - b.order);            
            if (this.formula.formulaDefinition === undefined)
              this.formula.formulaDefinition = "";
  
            if (this.formula.formulaMetaData === undefined)
              this.formula.formulaMetaData = new FormulaMetaData();

            this.nameLogic.setInitialValue(this.formula.name, false);
            this.variables = this.formula.variables;

            if (this.formula.isNew) {
              this.selectFormulaNameText();
            }

            this.formulaForCalculator = this.getFormulaForCalculator();

            //fix variableTypes from string to number
            //TODO: fix this when we add specification variables feature (variableType = 1)
            //this.formula.variables.forEach( v => v.variableType = 0); //0 is dimensional variable
            this.formulaEngineManager.validateFormula(this.formula).subscribe(result => {
              this.processValidateResult(result);            
            });
          }
        }
      );
  }

  public CostLibraryTl(key: string): string {
    return this.translation.translate('costLibrary.createAssembly.' + key);
  }

  ngOnInit() {
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.setBreadcrumbs();

    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
      const formulaId = params['formulaId'];
      if (formulaId) {
        this.init(formulaId);
      }
    });

    this.unitRepository.getUnits().subscribe(units => {
      //this.unitSearchProvider.setItems(units);
      this.units = units;
      this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
    });


    setTimeout(() => {
      if (this.nameInput && this.nameInput.input && this.nameInput.input.nativeElement) {
        this.nameInput.input.nativeElement.focus();
      }
    }, 500);
  }

  ngAfterViewInit()  {
      // using focusHelper is the safest way to do focus correctly
      this.focusHelper.requestFocusAndSelectOnElement(this.nameInput?.input?.nativeElement);
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.titleBarService.clear();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  initializeEmptyState() {
    this.emptyStateData = new EmptyStateData();
    this.emptyStateData.icon = "empty-variable-member.svg";
    this.emptyStateData.title = this.translation.translate("editFormula.emptyCard.noVariable1");
    this.emptyStateData.innerHtml = this.translation.translate("editFormula.emptyCard.noVariable2");
  }  


  setBreadcrumbs() {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(BreadcrumbItem.createRouteItem(this.translation.translate('editFormula.breadcrumb'), '/formulas/formulastable'));
    this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(this.translation.translate('editFormula.breadcrumbFormula')));
  }

  // for twineworkspace-edit-formula
  get formulaDefinition(): string {
    if (this.formula)
      return this.formula.formulaDefinition ? this.formula.formulaDefinition : "";
  }

  // for twineworkspace-edit-formula
  get formulaMetaData(): FormulaMetaData {
    if (this.formula)
      return this.formula.formulaMetaData;
    
    return new FormulaMetaData();
  }

  // for twineworkspace-edit-formula
  get formulaUnit(): string {
    if (this.formula)
      return this.formula.unit;
    
    return "";
  }

  saveFormula() {
    this.variables = [...this.formula.variables];
    this.updateVariable = false;

    this.formulaRepository.add(this.formula).subscribe(
      data => {
        // this.formula = data as FormulaDto;
      }
      // ,error => {
      //   console.log("Error updating formula", error);
      // }
    );
  }

  changeFormulaName(name: string) {
    this.formula.name = name;
    const patch = new JsonPatch();
    patch.replace("name", name);
    this.formulaRepository.update(this.formulaId, patch).subscribe(
      data => {
        //this.formula = data as FormulaDto;
      }
      // ,error => {
      //   console.log("Error updating formula", error);
      // }
    );
  }

  onChangeFormulaName() {
    const name = this.nameLogic.value;

    if ( ! this.formula) {
      return;
    }
    //if name is not different, nothing to do
    if (this.formula.name === name) {
      return;
    }

    if (!name) {
      //the name is blank
      this.nameLogic.errorCode = "fieldIsRequired";
      this.nameInput.input.nativeElement.focus();
      return;
    } 
    else if(this.nameLogic.value.length > this.nameMax) {
      this.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.nameLogic.errorArgs = { maxLength: this.nameMax };
      return;
    }
    else if (this.allFormulas.any(f => f.name === name)) {
      //the name is not unique
      this.nameLogic.errorCode = "formulaNameExists";
      this.nameInput.input.nativeElement.focus();
      return;
    }
    else {
      this.nameLogic.errorCode = "";
    }

    this.changeFormulaName(name);
  }

  // onChangeFormulaExpression() {
  //   //TODO: validate the formula expression (aka formula definition)
  //   if (this.formula && this.formula.formulaDefinition != this.formulaDefinition) {
  //     this.formula.formulaDefinition = this.formulaDefinition;
  //     this.saveFormula();
  //   }
  // }

  // onFocusFormulaCard() {
  //   this.selectedVariable = undefined;
  //   this.showEditVariablePanel = false;
  // }

  toStringSafe(value: any) {
    return typeof value === "string" ? value : "";
  }

  onChangedVariableChoices(event: { code: number, fieldName: string; oldValue: string | number, newValue: string | number }[]) {
    this.saveFormula();
  }

  onReorderedVariableChoice(event: VariableChoice[]) {
    this.saveFormula();
  }

  onAddedVariableChoice(event: VariableChoice ) {
    this.saveFormula();    
  }

  onDeletedVariableChoice(event: number ) {
    this.saveFormula();    
  }
  
  onChangedVariable(event: { fieldName: string, oldValue: string | number, newValue: string | number }) {
    let validate = false;

    if ( ! this.formula) {
      return;
    }

    // this.formula.variables.forEach(element => {
    //   element.updateVariable = true;
    // });
    if (this.formula.formulaMetaData.hasDefinitionError)
      validate = true;

    if (event.fieldName === 'name') {
      const formulaNames = []; // TODO
      const oldName = this.toStringSafe(event.oldValue);
      const newName = this.toStringSafe(event.newValue);
        
      this.updateVariable = true;
      this.formula.formulaDefinition = FormulaTools.updateDefinitionOnVariableRename(this.formula.variables, formulaNames, this.formula.formulaDefinition, this.formula.formulaMetaData, oldName, newName);
      const variableIndex = this.formula.formulaMetaData.variablesUsed.findIndex(variable => variable === oldName);
      if(variableIndex > -1) this.formula.formulaMetaData.variablesUsed[variableIndex] = newName;
    } else if (event.fieldName === 'unit') {
      const oldUnit = this.toStringSafe(event.oldValue);
      const newUnit = this.toStringSafe(event.newValue);
      if ( ! FormulaTools.unitTypesMatch(oldUnit, newUnit, this.units))
        validate = true;
      this.updateVariable = true;
    }

    this.selectedVariable[event.fieldName] = event.newValue;
      
    this.formulaForCalculator = this.getFormulaForCalculator();

    if ( ! validate) {
      this.saveFormula();
    } else {
      this.formulaEngineManager.validateFormula(this.formula).subscribe(result => {
          this.processValidateResult(result);
          this.saveFormula();
      });
    }
  }

  processValidateResult(result: CompiledFormulaResult) {
    if (result === undefined)
        result = new CompiledFormulaResult();

    this.formula.formulaMetaData = new FormulaMetaData();

    this.formula.formulaMetaData.isProcedure = result.isProcedure;
    if (result.errors?.length > 0) {
      this.formula.formulaMetaData.errors = result.errors.map(e => FormulaEngineManager.errorMessagesToString(e, this.translation));
      this.formula.formulaMetaData.hasDefinitionError = true;
    }

    this.formula.formulaMetaData.variablesUsed = result.variablesReferenced ?? [];
    this.formula.formulaMetaData.formulasUsed = result.supportFormulasReferenced ?? [];
  }

  /*
  onVariableUnitSelected(event: { fieldName: string; value: string }) {
    if(event.fieldName == 'unit') {
      this.updateVariable = true;
    }
    if (this.selectedVariable.unit !== event.value) {
      this.selectedVariable.unit = event.value;
      this.saveFormula();
    }
  }
*/
  addNewVariable(/*variableType: AssemblyVariableType*/) {
    this.selectedVariableIsNew = true;
    this.selectedVariable = new Variable();
    //this.selectedVariable.updateVariable = false;
    this.selectedVariable.id = Guid.create().toString();
    this.selectedVariable.name = this.variableUtilities.createDefaultName(this.formula.variables);
    this.selectedVariable.initialValue = 0;
    this.selectedVariable.minimum = 0;
    this.selectedVariable.maximum = 0;

    //fix variableType being passed in as a string "0"
    //TODO: fix this when we add specification variables feature (variableType = 1)
    //this.selectedVariable.variableType = 0; //AssemblyVariableType.Dimensional;

    this.selectedVariable.order = 1 + this.formula.variables.map(f => f.order).max();
    // this.formula.variables.forEach(element => {
    //   element.updateVariable = true;
    // });  
    this.formula.variables = [...this.formula.variables, this.selectedVariable];
    this.variables = [...this.formula.variables];
    //this.tableComponent.addRow(this.assemblyVariable);
    //this.variablesColumnHeadersLogic.rows = this.formula.variables;
    this.showEditVariablePanel = true;
    this.showCalculatorPanel = false;
    this.updateVariable = true;
    this.formulaForCalculator = this.getFormulaForCalculator();
    this.saveFormula();
    this.onFormulaDefinitionChanged(this.formulaDefinitionChanges);
  }

  onVariableRowClick(event: {row: Variable}) {
    this.selectedVariableIsNew = false;
    this.selectedVariable = event.row;
    this.showEditVariablePanel = true;
    this.showCalculatorPanel = false;
  }

  moreMenuSelectedOnVariable(event: { row: Variable, menuItem: string }) {
    if (event.menuItem === MoreKeys.Delete)
        this.deleteVariable(event.row);
  }

  deleteVariable(variable: Variable) {
    if(variable) {
      const formulaMetaData = this.formula.formulaMetaData;
      const variableHasDetail = (variable.note || variable.minimum || variable.initialValue || variable.maximum);
      let variableInUse = false;
      
      if (formulaMetaData.variablesUsed.firstOrDefault(name => name === variable.name))
        variableInUse = true;

      this.deleteDefinedVariable = variable;
      if(variableHasDetail || variableInUse) {
        this.showFormulaVariableDeleteConfirmModal(variableInUse);
      } else {
        this.handleVariableDelete(variable);
      }
    }   
  }

  showFormulaVariableDeleteConfirmModal(variableInUse: boolean) {
    const messageKey = variableInUse ? "deleteConfirmationDescriptionInUse" : "deleteConfirmationDescription";
    if (this.formulaVariableDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('costLibrary.deleteVariableModalPopup.deleteConfirmationTitle');
      data.paragraphs = [
        this.translation.translate('costLibrary.deleteVariableModalPopup.' + messageKey)
      ];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', { keywordToType: keywordToType });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.formulaVariableDeleteConfirmModal.init(data);
      this.formulaVariableDeleteConfirmModal.show();
    }
  }

  formulaVariableDeleteConfirmOk() {
      this.handleVariableDelete(this.deleteDefinedVariable);
  }
    
  handleVariableDelete(variable: Variable) {
    if ( ! this.formula) {
      return;
    }

    const formulaNames = []; // TODO
    let definition = this.formula.formulaDefinition;
    let validate = false;

    if (variable.name) {
      const replacementName = (this.translation.translate("costLibrary.variables.deletedNamePrefix").trim() + "_" + variable.name).toIdentifier(); 
      definition = FormulaTools.updateDefinitionOnVariableDelete(this.formula.variables, formulaNames, this.formula.formulaDefinition, this.formula.formulaMetaData, variable.name, replacementName);
    }

    if (this.formula.formulaDefinition !== definition) {
      this.formula.formulaDefinition = definition;
      validate = true;
    }

    let index = this.formula.variables.indexOf(variable);
    this.formula.variables.remove(this.deleteDefinedVariable);
    //this.variablesColumnHeadersLogic.rows = this.formula.variables;
    this.formula.variables = [...this.formula.variables];
    if (this.formula.variables.length === 0) {
      this.selectedVariable = undefined;
      this.showEditVariablePanel = false;
    } else {
      // set focus to the logical variable
      if (index >= this.formula.variables.length)
        index = this.formula.variables.length - 1;
      this.selectedVariable = this.formula.variables[index];
    }

    this.variables = [...this.formula.variables];
    this.updateVariable = true;

    this.formulaForCalculator = this.getFormulaForCalculator();

    if (validate) {
      this.formulaEngineManager.validateFormula(this.formula).subscribe(result => {
        this.processValidateResult(result);
        this.saveFormula();
      });      
    } else {
      this.saveFormula();
    }
  }

  onVariablesRowOrderChange() {
    this.variables.forEach((variable, index) => {
      variable.order = index+1;
    });
    
    this.formulaForCalculator = this.getFormulaForCalculator();

    this.saveFormula();
  }

  validateNameKey(): boolean {
    if (this.nameLogic.hasValue) { 
      if(this.nameLogic.value.length > this.nameMax) {
        this.nameLogic.errorCode = 'fieldMustBeFewerChars';
        this.nameLogic.errorArgs = { maxLength: this.nameMax };
        return false;
      } 
        this.nameLogic.errorCode = '';
        return true;       
    } else {      
      this.nameLogic.errorCode = '';
      return true;  
    } 
  }
  
  formulaDefinitionSelected() {
    this.showEditVariablePanel = false;
    this.showCalculatorPanel = true;
  }

  disableRightPanel() {
    this.showEditVariablePanel = false;
    this.showCalculatorPanel = false;

    this.selectedVariable = undefined;
  }
  // the "changes" object passed in can have an number of propeties set or undefined.  Theundefined
  // ones are not applied, but the defined properties are applied
    onFormulaDefinitionChanged(changes: FormulaDefinitionChanges) {
      let changed = false;
      this.formulaDefinitionChanges = changes;
      if (changes) {
        if (changes.id && this.formula && changes.id === this.formula.id) {
            if (changes.formulaDefinition !== undefined) {
                if (this.formula.formulaDefinition !== changes.formulaDefinition.trim()) {
                    this.formula.formulaDefinition = changes.formulaDefinition.trim();
                    changed = true;
                }
            }

          if (changes.unit !== undefined) {
              if (this.formula.unit !== changes.unit) {
                  this.formula.unit = changes.unit;
                  changed = true;
              }
          }
      }
    
      if (changed || this.formula?.formulaMetaData?.hasDefinitionError) {
        this.formulaEngineManager.validateFormula(this.formula).subscribe(result => {
          this.processValidateResult(result);
          this.saveFormula();
          this.formulaForCalculator = this.getFormulaForCalculator();
        });            
      }
    }
  }
}
