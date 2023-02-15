import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  ElementRef,
  ViewChild,
  AfterViewChecked,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Formula, FormulaResult, FormulaTools, Variable, VariableValue} from '@hcworkspace/ecui/shared/formulas/model';
import { TakeoffVariable } from './takeoffVariable';
import { TextInputLogicMode, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import {
  CanvasLink,
  FocusHelper,
  RepositoryByKey,
  TranslationLanguageChanged,
  TwineException,
} from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem';
import { FormulaEngineManager } from 'libs/ecui/shared/estimates/feature/src/lib/components/estimate/view/formulaengine-manager';
import { TakeoffCalculatorState } from './takeoff-calculator-state';
import { forkJoin, Observable, of, Subject } from 'rxjs';
import { AssemblyFormulaRepository, FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaEngineService } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { Unit, UnitDto, UnitRepository, UnitsFacade, UnitTypeDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { StateService } from '../../application-services/state.service';
import { AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { TakeoffCalculatorService } from '../../services/takeoff-calculator.service';
import { takeUntil } from 'rxjs/operators';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';

export enum TakeoffCalculatorStatus {
  None = "none",
  Loading = "loading",
  Calculating = "calculating",
}

@Component({
  selector: "twineworkspace-takeoff-calculator",
  templateUrl: "./takeoff-calculator.component.html",
  styleUrls: ["./takeoff-calculator.component.scss"],
})
export class TakeoffCalculatorComponent implements AfterViewChecked, OnDestroy {
  variablesList: TakeoffVariable[];
  quantityResult = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V6:Z-");
  closeButtonId = "closeButton";
  variable: Variable[];
  annotationLength: number;
  annotationCount: { counted: number; totalCount: number };
  variableKey = 'variable';
  unlinkKey = 'unlink';
  linkedVariable: TakeoffVariable;
  linkedVariableAnnotationValue: number;

  @Input() canLinkVariable: boolean;
  @Input() showAddSubButtons: boolean = true;

  @Input("isActive") set isActive(newActiveState: boolean) {
    // if activating, set focus
    if (newActiveState && newActiveState !== this.isActiveState) {
      let idOfFirstVariable = "";
      if (this.variablesList && this.variablesList.length) idOfFirstVariable = this.variablesList[0].id;

      if (idOfFirstVariable) this.focusHelper.requestFocusOnId(idOfFirstVariable);
      else {
        this.focusHelper.requestFocusOnId(this.closeButtonId);
      }
    }

    this.isActiveState = newActiveState;
  }

  @Input("status") set status(newStatus: TakeoffCalculatorStatus) {
    if (newStatus !== this.currentStatus) {
      if (newStatus === TakeoffCalculatorStatus.Calculating) {
        //this.statusText = this.statusTextCalculating;
        this.quantityResult.setValueDirect(0);
        //this.quantityResult.isPendingNumber = true;
      } else if (newStatus === TakeoffCalculatorStatus.Loading) {
        //this.statusText = this.statusTextLoading;
        this.quantityResult.setValueDirect(0);
        //this.quantityResult.isPendingNumber = true;
      } /*else {
        //this.statusText = this.statusTextNone;
        //this.quantityResult.isPendingNumber = false;
      }*/
    }

    this.currentStatus = newStatus;
  }

  /*@Input()*/ formulaUnit: string;

  @Input("variablesList") set setvariablesList(variables: Variable[]) {
    this.quantityResult.value = "";
    this.variablesList = [];
    this.variable = variables ? [...variables] : [];
    variables?.forEach((variable) => {
      let takeoffVariable = new TakeoffVariable(variable);

      this.prepareVariableLinkValue(variable, takeoffVariable);
      this.variablesList.push(takeoffVariable);
    });
  }

  private prepareVariableLinkValue(variable: Variable, takeoffVariable: TakeoffVariable) {
    Object.keys(this.takeoffCalculatorEstimateItem.canvasLinks).forEach((key) => {
      let variableUnitTypeName = this.getVariableUnitTypeName(takeoffVariable);

      if (variable.name == key) {
        let canvasLink = this.takeoffCalculatorEstimateItem.canvasLinks[key];
        takeoffVariable.linked = canvasLink.annotationId != null;

        if (this.selectedAnnotationGroup && this.canLinkVariable) {
          if (this.selectedAnnotationGroup.id === canvasLink.annotationId) {
            let annotationValue = this.getAnnotationValue(variableUnitTypeName);
            annotationValue = this.convertAnnotationValue(annotationValue, variable);

            takeoffVariable.textInputLogic.setValueDirect(annotationValue);
          } else {
            takeoffVariable.linked = false;
            takeoffVariable.textInputLogic.setValueDirect('');
            this.takeoffCalculatorValues.forEach((value) => {
              if (value.name == takeoffVariable.variable.name) {
                value.value = 0;
              }
            });
          }
        }

        this.onChangeVariableValue(takeoffVariable);
      }
    });
  }

  @Input("unlinkDetails") set setUnlinkDetails(unlinkDetails: {itemId: string, annotationGroupId: string}) {
    if (unlinkDetails?.itemId) {
      let itemId = unlinkDetails.itemId;
      this.takeoffCalculatorService.clear(this.unlinkKey);

      let value = JSON.stringify({ unlinkItemId: itemId, deletedAnnotationGroupId: unlinkDetails.annotationGroupId });
      this.takeoffCalculatorService.store(this.unlinkKey, { value });
    }
  }

  @Input("variableLinkStatus") set setVariableLinkStatus(canvasLinks: { [variableName: string]: CanvasLink }) {
    if (canvasLinks) {
      this.variablesList.forEach((variable) => {
        Object.values(canvasLinks).forEach((canvasLink) => {
          if (variable.variable.name == canvasLink.variableName) {
            variable.linked = canvasLink.annotationId != null;
            this.linkedVariable = variable;
          }
        })
      });

      this.changeDetectionRef.detectChanges();
    }
  }

  @Input("result") set setResultValue(result: FormulaResult) {
    let value = 0;
    let unit = "";
    if (result) {
      value = result.value;
      unit = result.unit;
    }

    if (!isNaN(value)) {
      this.quantityResult.setValueDirect(value);
    } else {
      this.quantityResult.setValueDirect(0);
    }

    this.formulaUnit = unit;
  }

  @Input("estimateItem") set setEstimateItem(estimateItem: EstimateItem) {
    this.takeoffCalculatorState.clear();
    this.takeoffCalculatorEstimateItem = estimateItem;
    this.setupTakeoffCalculatorOnEstmateItem(this.takeoffCalculatorEstimateItem);
  }

  @Input("selectedAnnotationGroup") set setSelectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
    this.selectedAnnotationGroup = selectedAnnotationGroup;
    this.setvariablesList = this.takeoffCalculatorState.variablesList;
  }

  isTakeoffCalcValueChanged = false;
  takeoffCalculatorState: TakeoffCalculatorState;
  takeoffCalculatorEstimateItem: EstimateItem;
  formulaEngineManager: FormulaEngineManager;
  unitByCodeRepository: RepositoryByKey<UnitWithCode>;

  @Input("unitByCodeRepository") set setUnitByCodeRepository(repo: RepositoryByKey<UnitWithCode>) {
    this.unitByCodeRepository = repo;
  }
  assemblyMemberCalculationResults: FormulaResult[] = [];
  takeoffCalculatorValues: VariableValue[] = []; // keeps track of values generated from Takeoff calc locally

  isAHeaderRow = false;
  @Input() isAnEmptyRow = false;
  @Input() enableTakeoff2D: boolean;
  @Input() itemPickerVisible = false;
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onAdd = new EventEmitter();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onSubtract = new EventEmitter();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onValueChanged = new EventEmitter();
  @Output() takeoff2DButtonClicked = new EventEmitter();
  @Output() onLinkingVariable = new EventEmitter();
  @Output() onVariableLink = new EventEmitter();
  @Output() isInvalidLink = new EventEmitter<boolean>();
  @ViewChild("variableField") variableField: ElementRef;
  @ViewChild("addSubtract") addSubtract: ElementRef;

  public currentStatus = TakeoffCalculatorStatus.None;
  public isActiveState = false;
  private focusHelper = new FocusHelper();
  //public statusText = "";
  //public statusTextNone = "";
  public statusTextLoading = "";
  public statusTextCalculating = "";

  private translationLanguageChanged: TranslationLanguageChanged;
  private unsubscribe = new Subject();
  
  // not sure why we need this, but it probably should be translated
  public missingUnitPlaceholderText = "Unit";
  selectedAnnotationGroup: AnnotationGroup;
  annotationGroups: AnnotationGroup[];
  allUnits: UnitDto[];
  allUnitTypes: UnitTypeDto[];

  constructor(
    private translation: TranslocoService,
    private changeDetectionRef: ChangeDetectorRef,
    private readonly formulaRepository: FormulaRepository,
    private readonly assemblyFormulaRepository: AssemblyFormulaRepository,
    private formulaEngineService: FormulaEngineService,
    private stateService: StateService,
    private takeoffCalculatorService: TakeoffCalculatorService,
    public unitsFacade: UnitsFacade,
    public readonly unitRepository: UnitRepository
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.unitsFacade.allUnitOfMeasureAndMetadata$.pipe(takeUntil(this.unsubscribe)).subscribe(results => {
      if(results) {
        this.allUnits = results.uom;
        this.allUnitTypes = results.unitType;
      }
    });

    this.formulaEngineManager = new FormulaEngineManager(
      formulaRepository,
      assemblyFormulaRepository,
      formulaEngineService
    );

    this.stateService.annotationLength$.pipe(takeUntil(this.unsubscribe)).subscribe((length) => {
      this.annotationLength = length;
    });

    this.stateService.annotationCount$.pipe(takeUntil(this.unsubscribe)).subscribe((count) => {
      this.annotationCount = count;
    });

    this.stateService.annotationGroups$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
    });

    this.stateService.annotationsSaved$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationsSaved) => {
      if (!this.selectedAnnotationGroup) {
        this.selectedAnnotationGroup = this.annotationGroups.find(
          (annotationGroup) => annotationGroup.id === annotationsSaved.annotationGroupIds[0]
        );
      }
    });

    this.takeoffCalculatorState = new TakeoffCalculatorState(translation, this.formulaEngineManager, (unit1, unit2) =>
      this.canConvertUnits(unit1, unit2)
    );

    this.loadStatusLabels();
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

  languageChanged() {
    this.loadStatusLabels();
    this.quantityResult.localeChanged();

    this.variablesList?.forEach((variable) => {
      variable.textInputLogic.localeChanged();
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    const propName = "errorMessage";
    if (changes[propName] && changes[propName].currentValue) {
      this.takeoffCalculatorState.setErrorMessage(changes[propName].currentValue);
    }
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  get resultPlaceholder(): string {
    let placeholder = "";
    if (this.currentStatus === TakeoffCalculatorStatus.Calculating) {
      placeholder = this.statusTextCalculating;
    } else if (this.currentStatus === TakeoffCalculatorStatus.Loading) {
      placeholder = this.statusTextLoading;
    }

    return placeholder;
  }

  loadStatusLabels() {
    //this.statusTextNone = "";
    this.statusTextLoading = this.translation.translate("takeoffCalculator.loading");
    this.statusTextCalculating = this.translation.translate("takeoffCalculator.calculating");
  }

  // not sure if we should actually disable the add/subtract buttons, might be a bit distracting.
  // If not, then we need some sort of error message to appear when the user clicks the buttons
  // and we system is still busy
  get calculationNotComplete(): boolean {
    return this.currentStatus !== TakeoffCalculatorStatus.None;
  }

  get disabledAddSubtract(): boolean {
    let isDisabled = false;

    if (
      this.variablesList.any(
        (x) =>
          x.textInputLogic.hasError &&
          x.textInputLogic.errorCode !== "valueBelowMinError" &&
          x.textInputLogic.errorCode !== "valueAboveMaxError"
      ) ||
      this.takeoffCalculatorState.errorMessage
    )
      isDisabled = true;

    return isDisabled;
  }

  onChangeVariableValue(variable: TakeoffVariable) {
    if (!variable.textInputLogic.hasError) {
      variable.validateValue();
      if (
        variable.textInputLogic.errorCode === "" ||
        variable.textInputLogic.errorCode === "valueBelowMinError" ||
        // errorCode is never undefined
        variable.textInputLogic.errorCode === "valueAboveMaxError"
      ) {
        this.onValueChange(
          variable.variable.name,
          variable.textInputLogic.floatingPointValue,
          this.validateOtherFieldsErrorState()
        );
      }
    }
  }

  validateOtherFieldsErrorState(): boolean {
    let isError: boolean;
    // Validate other fileds error state
    for (let i = 0; i < this.variablesList.length; i++) {
      if (
        this.variablesList[i].textInputLogic.errorCode !== "" &&
        this.variablesList[i].textInputLogic.errorCode !== "valueBelowMinError" &&
        // errorCode is never undefined
        this.variablesList[i].textInputLogic.errorCode != "valueAboveMaxError"
      ) {
        isError = true;
        break;
      } else isError = false;
    }
    return isError;
  }

  onValueChange(variableName: string, value: number, otherFieldsHasError: boolean) {
    this.onTakeoffCalculatorValueChange({ name: variableName, value: value, otherFieldsHasError: otherFieldsHasError });
  }

  onTakeoffCalculatorValueChange(event: { name: string; value: number; otherFieldsHasError: boolean }) {
    const changed = this.updateCalculatorValueChange(
      this.takeoffCalculatorValues,
      this.takeoffCalculatorState.variablesList,
      event.name,
      event.value
    );

    if (changed) {
      this.isTakeoffCalcValueChanged = true;
    }
    if (this.isTakeoffCalcValueChanged && !event.otherFieldsHasError) {
      this.calculateQuantityResult(this.takeoffCalculatorValues);
    }
  }

  updateCalculatorValueChange(values: VariableValue[], variables: Variable[], name: string, value: number): boolean {
    let changed = false;
    const existingValue = values.firstOrDefault((v) => v.name === name);

    if (existingValue) {
      if (existingValue.value !== value) {
        existingValue.value = value;
        changed = true;
      }
    } else {
      const variable = variables.firstOrDefault((v) => v.name === name);
      if (variable) {
        values.push(new VariableValue(variable.name, value, variable.unit));
        changed = true;
      }
    }
    return changed;
  }

  onAddClicked() {
    if (!this.calculationNotComplete) this.onAdd.emit(this.quantityResult.floatingPointValue);
    //else {
    // TODO: some sort of error state?
    //}
  }

  onSubtractClicked() {
    if (!this.calculationNotComplete) this.onSubtract.emit(this.quantityResult.floatingPointValue);
    //else {
    // TODO: some sort of error state?
    //}
  }

  ngAfterViewChecked() {
    this.calculateHeight();
    this.changeDetectionRef.detectChanges();
    this.focusHelper.setFocus();
  }

  calculateHeight() {
    if (this.addSubtract) {
      this.variableField.nativeElement.style.maxHeight = `calc(100vh - ${
        this.addSubtract.nativeElement.offsetHeight + 120
      }px)`;
    }
  }

  onFocus(variable: TakeoffVariable) {
    if (variable.textInputLogic.errorCode) {
      const index = this.variablesList.findIndex((item) => item === variable);
      if (index === this.variablesList.length - 1) {
        const elem = this.variableField.nativeElement as HTMLElement;
        if (elem && Object.keys(elem).length > 0) {
          elem.scrollTop = elem.scrollHeight;
        }
      }
    }
  }

  onTakeoff2DClicked() {
    this.takeoff2DButtonClicked.emit();
  }

  private getFormulaFromEstItem(estimateItem: EstimateItem): Observable<Formula> {
    let result: Observable<Formula>;

    if (estimateItem.formulaId) {
      result = this.formulaRepository.getById(estimateItem.formulaId);
    } else if (estimateItem.isAssemblyMember) {
      result = this.assemblyFormulaRepository.getAssemblyMemberFormulaById(
        estimateItem.assemblyHeaderId,
        estimateItem.assemblyMemberId
      );
    } else if (estimateItem.isAssemblyHeader) {
      result = this.assemblyFormulaRepository.getAssemblyFormulaById(estimateItem.assemblyHeaderId);
    } else {
      const formula = this.createAutoFormulaFromEstItem(estimateItem);
      result = of(formula);
    }
    return result;
  }

  createAutoFormulaFromEstItem(estimateItem: EstimateItem): Formula {
    let formula: Formula = undefined;
    if (!estimateItem.isAssemblyHeader && !estimateItem.isAssemblyMember) {
      const unitTypeNameOfNumber = this.translation.translate("units.unitType.number");
      formula = FormulaTools.createAutoFormula(
        estimateItem.takeoffUnit,
        (code: string) => this.unitByCodeRepository.getByKey(code),
        unitTypeNameOfNumber
      );
    }
    return formula;
  }

  setupTakeoffCalculatorOnEstmateItem(estimateItem: EstimateItem) {
    if (estimateItem && !(estimateItem.isAssemblyHeader || estimateItem.isNormalItem)) estimateItem = undefined;

    this.takeoffCalculatorEstimateItem = estimateItem;
    if (estimateItem) {
      this.takeoffCalculatorState.prepareForLoad(estimateItem.description, estimateItem.takeoffUnit);
      this.getFormulaFromEstItem(estimateItem).subscribe(
        (formula) => {
          try {
            if (!formula) {
              this.takeoffCalculatorState.formulaNotFound = true;
              formula = this.createAutoFormulaFromEstItem(estimateItem);

              if (formula) {
                // anything to do?
              } else if (estimateItem.isAssemblyHeader || estimateItem.isAssemblyMember) {
                this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
                this.takeoffCalculatorState.errorArgs = [];
                this.takeoffCalculatorState.errorArgs.push(estimateItem.description);
              }
            }

            if (formula) {
              this.takeoffCalculatorState.autoFormulaLoaded = formula.formulaMetaData?.isAutoFormula ?? false;
              this.takeoffCalculatorState.formulaLoaded(formula);
              if (formula.variables)
                this.takeoffCalculatorValues = formula.variables.map(
                  (v) => new VariableValue(v.name, v.initialValue ?? 0, v.unit)
                );

              this.setvariablesList = this.takeoffCalculatorState.variablesList;
              this.assemblyMemberCalculationResults = [];
              if (estimateItem.isAssemblyHeader) {
                this.takeoffCalculatorState.isAssemblyHeader = true;
                estimateItem.childItems.forEach((member) =>
                  this.assemblyMemberCalculationResults.push(
                    new FormulaResult(member.id, member.description, 0, member.takeoffUnit)
                  )
                );
              }

              this.calculateQuantityResult(this.takeoffCalculatorValues);
            }
          } catch (error) {
            TwineException.logException(error);
          }
        },
        () => {
          // Um, passing undefined will cause formulaLoaded to throw error. Is it the right way for SURE?
          // TODO: Uncomment to revise the logic
          //this.takeoffCalculatorState.formulaLoaded(undefined);
          console.log("*** TODO: Revise logic here");
          /*
        this.loadAutoFormulaOnFormulaLoadFail(estimateItem);
        this.takeoffCalculatorStatus = TakeoffCalculatorStatus.None;
        */
        }
      );
    } else {
      this.takeoffCalculatorState.clear();
      this.takeoffCalculatorValues = [];
      this.variablesList = [];

      /*
      this.takeoffCalculatorEstimateItem = undefined;
      this.takeoffCalculatorResult.unit = "";
      this.takeoffCalculatorValues = [];
      this.takeoffCalculatorVariablesList = [];
      */
    }
  }

  calculateQuantityResult(values: VariableValue[]) {
    if (!this.takeoffCalculatorEstimateItem) {
      return;
    }
    if (values) {
      this.takeoffCalculatorState.clearErrorMessage();
      this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
      this.getFormulasFromRepository(this.takeoffCalculatorEstimateItem).subscribe(
        (formulas) => {
          this.checkForDeletedMemberItemFormula(formulas, values);
        },
        // tslint:disable-next-line: no-unused-expression
        (error) => {
          this.takeoffCalculatorState.setErrorMessage(JSON.stringify(error));
          this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
        }
      );
    }
  }

  getFormulasFromRepository(estimateItem: EstimateItem): Observable<Formula[]> {
    const getFormulas$: Observable<Formula>[] = [];
    let getFormula$ = this.getFormulaFromEstItem(estimateItem);

    getFormulas$.push(getFormula$);

    if (estimateItem.isAssemblyHeader) {
      estimateItem.childItems.forEach((member) => {
        getFormula$ = this.getFormulaFromEstItem(member);
        getFormulas$.push(getFormula$);
      });
    }

    const observable = forkJoin(getFormulas$);

    return observable;
  }

  checkForDeletedMemberItemFormula(formulas: Formula[], values: VariableValue[]) {
    //this.takeoffCalculatorState.formulaNotFound = false;
    this.takeoffCalculatorState.errorArgs = [];

    const index = formulas.findIndex((item) => item === undefined);
    if (index > -1) {
      if (this.takeoffCalculatorEstimateItem.isAssemblyHeader || this.takeoffCalculatorEstimateItem.isAssemblyMember) {
        this.takeoffCalculatorState.formulaNotFound = true;
      }
      formulas.forEach((formula, i) => {
        if (!formula) {
          this.takeoffCalculatorState.errorArgs?.push(
            this.takeoffCalculatorEstimateItem.childItems[i - 1]?.description
          );
        }
      });
      formulas = formulas.filter((item) => item !== undefined);
    }
    this.doCalculateQuantityResult(formulas, values);
  }

  doCalculateQuantityResult(formulas: Formula[], values: VariableValue[]) {
    this.ensureFormulas(formulas);
    this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
    this.takeoffCalculatorState.calculateQuantityResult(
      formulas,
      values,
      this.assemblyMemberCalculationResults,
      (unit: string) => this.unitByCodeRepository.getByKey(unit)
    );

    //set result
    this.setResultValue = this.takeoffCalculatorState.result;
    //Vasi: this.isTakeoffCalcValueChanged = false;
  }

  ensureFormulas(formulas: Formula[]) {
    formulas.forEach((formula, index) => {
      if (!formula) {
        const item =
          index === 0 ? this.takeoffCalculatorEstimateItem : this.takeoffCalculatorEstimateItem.childItems[index - 1];
        formulas[index] = this.createAutoFormulaFromEstItem(item);
      }
    });
  }

  isAutoFormulaLoaded(): boolean {
    if (!this.takeoffCalculatorState.autoFormulaLoaded) {
      this.takeoffCalculatorState.itemUnitChanged(this.takeoffCalculatorEstimateItem.takeoffUnit);
      return false;
    }
    return true;
  }

  onLinkButtonClick(variable: TakeoffVariable) {
    if (this.canLinkVariable) {
      let linkedSelectedAnnotation = this.selectedAnnotationGroup.annotations.find(a => a.takeoffId !== null);

      if (!variable.linked) {
        this.linkedVariable = variable;
        let variableUnitTypeName: string = this.getVariableUnitTypeName(variable);

        this.linkedVariableAnnotationValue = this.getAnnotationValue(variableUnitTypeName);
        this.linkedVariableAnnotationValue = this.convertAnnotationValue(this.linkedVariableAnnotationValue, variable.variable);

        if (this.linkedVariableAnnotationValue) {
          if (variable.textInputLogic.hasError) {
            return;
          }
          variable.annotationId = this.selectedAnnotationGroup.id;
          variable.drawingId = this.selectedAnnotationGroup.drawingId;

          if (linkedSelectedAnnotation?.takeoffId) {
            this.takeoffCalculatorEstimateItem.takeoffId = linkedSelectedAnnotation.takeoffId;
          } 

          this.stateService.linkAnnotationGroup(
            this.selectedAnnotationGroup.id,
            this.takeoffCalculatorEstimateItem.takeoffId
          );
          this.onLinkingVariable.emit(true);
        } else {
          this.isInvalidLink.emit(true);
          return;
        }
      } else {
        variable.linked = false;
        variable.annotationId = null;
        variable.drawingId = null;
        this.quantityResult.setValueDirect(0);
        this.onLinkingVariable.emit(true);
      }

      this.takeoffCalculatorService.clear(this.variableKey);

      let value = JSON.stringify({ variable, takeoffId: this.takeoffCalculatorEstimateItem.takeoffId });
      this.takeoffCalculatorService.store(this.variableKey, { value });
    }
  }

  private getVariableUnitTypeName(variable: TakeoffVariable): string {
    let variableUnitTypeName: string;
    const variableUnit = this.allUnits.find(
      (unit) => unit.code.toLowerCase() === variable.variable.unit.toLowerCase() ||
        unit.code.toLowerCase() === variable.variable.name.toLowerCase() ||
        Unit.parseAliasCodes(unit.aliasCodes).includes(variable.variable.unit.toLowerCase())
    );

    if (variableUnit) {
      const variableUnitTypeId = variableUnit.unitTypeId;
      variableUnitTypeName = this.allUnitTypes.find((type) => type.id === variableUnitTypeId).typeName;
    }

    if (variable.variable.name == 'Number') {
      variableUnitTypeName = 'Count';
    }

    if (!variable.variable.name) {
      variable.variable.name = variableUnitTypeName;
    }
    return variableUnitTypeName;
  }

  getAnnotationValue(variableUnitTypeName: string): number {
    if (variableUnitTypeName === 'Length') {
      if (this.annotationLength) {
        return this.annotationLength;
      } else if (this.selectedAnnotationGroup.annotations[0].length && !this.annotationCount) {
        return Number(this.selectedAnnotationGroup.annotations[0].length.toFixed(2));
      }
    }

    if (this.annotationCount && variableUnitTypeName === 'Count') {
      return this.annotationCount.counted;
    }

    if (variableUnitTypeName === 'Area') {
      if (this.selectedAnnotationGroup.annotations[0].area && !this.annotationCount) {
        return Number(this.selectedAnnotationGroup.annotations[0].area.toFixed(2));
      }
    }

    return undefined;
  }

  private convertAnnotationValue(annotationValue: number, variable: Variable): number {
    if (annotationValue && this.selectedAnnotationGroup.annotations[0].groupType !== AnnotationsConstants.GROUP_TYPE.pointGroup) {
      // Since we only support imperial, we always have only 'ft' from canvas.
      // 'sqft' for area annotation.
      const fromUnit =
        this.selectedAnnotationGroup.annotations[0].groupType == AnnotationsConstants.GROUP_TYPE.areaAnnotation &&
        annotationValue === Number(this.selectedAnnotationGroup.annotations[0].area?.toFixed(2))
          ? 'sqft'
          : 'ft';
  
      annotationValue = this.unitRepository.doUnitConversion(annotationValue, fromUnit, variable.unit);
    }

    return annotationValue;
  }
}
