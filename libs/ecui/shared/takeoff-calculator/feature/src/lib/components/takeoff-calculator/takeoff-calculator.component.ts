import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  AfterViewChecked,
  OnDestroy,
  SimpleChanges,
  OnInit,
  signal,
  ViewChildren,
  QueryList
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Formula, FormulaResult, FormulaTools, Variable, VariableValue} from '@hcworkspace/ecui/shared/formulas/model';
import { TakeoffVariable } from './takeoffVariable';
import { TextInputLogicMode, TextInputLogic, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType, TextInputComponent } from '@hcworkspace/ecui/ui-common';
import {
  FocusHelper,
  FormatParse,
  RepositoryByKey,
  TranslationLanguageChanged,
  TwineException,
  FieldUtils,
  FieldPath
} from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { TakeoffCalculatorState } from './takeoff-calculator-state';
import { forkJoin, Observable, of, Subject, Subscription } from 'rxjs';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UnitRepository, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { StateService } from '../../application-services/state.service';
import { AnnotationGroup, AnnotationGroupType, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { takeUntil } from 'rxjs/operators';
import { Pass, PassTable, PassType, PassValue } from 'libs/ecui/shared/estimates/feature/src/lib/data/pass';
import { FormulaEngineService } from "@hcworkspace/ecui/shared/formula-engine/data-access";
import { FormulaSearchProvider } from "@hcworkspace/ecui/shared/components";
import { SuggestionSelection } from '@hcworkspace/ecui/ui-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { CancelRunData, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export enum TakeoffCalculatorStatus {
  None = "none",
  Loading = "loading",
  Calculating = "calculating",
}

@Component({
  selector: "twineworkspace-takeoff-calculator",
  templateUrl: "./takeoff-calculator.component.html",
  styleUrls: ["./takeoff-calculator.component.scss"],
  standalone: false
})
export class TakeoffCalculatorComponent implements AfterViewChecked, OnDestroy, OnInit {
  readonly linkedValueDifferentErrorCode = "linkedValueDifferent";
  showInputConsoleMessages = false;
  variablesList: TakeoffVariable[] = [];
  hideVariables = false;
  calculationResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V6:Z-");
  takeoffQuantityLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V6:Z-");
  passRemarkLogic = new TextInputLogic();
  closeButtonId = "closeButton";

  public formula: Formula;
  public formulaId = "";
  public formulaName = "";
  public formulaSelectLogic = new TextInputLogic();
  public formulaSelectSearchProvider = new FormulaSearchProvider();
  public useSelectedFormula = false;

  // This appears to be the last linked variable, not sure why we keep track of this
  // Multiple variables can be linked to different annotations or even the same annotation
  // TODO: DineshDanDiscuss remove?
  linkedVariable: TakeoffVariable;
  linkedVariableAnnotationValue: number;

  @Input() canLinkVariables: boolean = false;
  @Input() showAddSubButtons: boolean = true;
  @Input() showPassControls = true;
  @Input() showAutoLinkSwitch = false;
  @Input() showAutoUpdateSwitch = false;
  @Input() containerHeight = 0;
  @Input() heightWithoutVariables = 0;
  @Input() titleHeight = 0;

  public showTakeoff2DButton = false;
  
  @Input('isActive') set isActive(newActiveState: boolean) {
    // if activating, set focus
    if (newActiveState && newActiveState !== this.isActiveState) {
      let idOfFirstVariable = '';
      if (this.variablesList && this.variablesList.length) {
        idOfFirstVariable = this.variablesList[0].id;
        if (!idOfFirstVariable) {
          this.focusHelper.requestFocusOnId(this.closeButtonId);
        }
      }
    } else {
      if (this.variablesList && this.variablesList.length > 0) {
        this.focusFirstVariable = true;
      }
    }

    this.isActiveState = newActiveState;
  }

  resultUnit: string;

  initializeFromFormula(formula: Formula) {
    this.formulaId = formula.id;
    this.formulaName = formula.name;

    this.formulaSelectLogic.setInitialValue(formula.name);

    this.takeoffCalculatorState.autoFormulaLoaded = Formula.isAutoFormula(formula);
    this.takeoffCalculatorState.formulaLoaded(formula);
    if (formula.variables)
      this.takeoffCalculatorValues = formula.variables.map(
        (v) => Variable.toVariableValue(v)
      );

    this.setVariablesList(this.takeoffCalculatorState.variablesList);
  }

  get componentHeight() {
    if (!this.heightWithoutVariables) {
      return "auto";
    }

    let height = "800px"; // default height

    if (this.containerHeight) {
      height = this.containerHeight - this.titleHeight + "px";
    }

    return height;
  }

  calcHeightOfVariablesList() {
    if (!this.heightWithoutVariables) {
      return "auto";
    }

    var height = "300px"; // default height

    if (this.containerHeight) {
      height = Math.max(100, this.containerHeight - this.titleHeight - this.heightWithoutVariables) + "px";
    }

    return height;
  }

  setVariablesList(variables: Variable[]) {
    this.calculationResultLogic.value = "";
    this.variablesList = [];
    variables?.forEach((variable) => {
      let variableUnitTypeName = this.getVariableUnitTypeName(variable);
      let linkable = variableUnitTypeName == UnitTypeTypeName.Count || variableUnitTypeName == UnitTypeTypeName.Length || variableUnitTypeName == UnitTypeTypeName.Area;
      let takeoffVariable = new TakeoffVariable(variable, linkable);

      this.variablesList.push(takeoffVariable);
    });

    if (this.autoLinkEnabled) {
      this.setAutoLinkToNextVariable(-1);
    }
  }

  // allow consumer of the takeoff calculator to push new values (including links) into the calculator
  @Input("variableValues") set setPassValuesList(variableValues: (VariableValue| PassValue)[]) {
    this.applyVariableValueChanges(variableValues);
  }

  setResultValue(result: FormulaResult) {

    let value = 0;
    let unit = "";
    if (result) {
      value = result.value;
      unit = result.unit;
    }

    if (!isNaN(value)) {
      this.calculationResultLogic.setValueDirect(value);
    } else {
      this.calculationResultLogic.setValueDirect(0);
    }

    this.resultUnit = unit;
  }

  @Input("estimateItem") set set_estimateItem(estimateItem: EstimateItem) {
    const newOrChangedItem = (estimateItem == undefined && this.takeoffCalculatorEstimateItem != undefined 
                     || estimateItem != undefined && this.takeoffCalculatorEstimateItem == undefined 
                     || this.takeoffCalculatorEstimateItem?.id != estimateItem?.id
                     || this.takeoffCalculatorEstimateItem?.formulaId != estimateItem?.formulaId
                     || this.takeoffCalculatorEstimateItem?.formulaName != estimateItem?.formulaName
                     || this.takeoffCalculatorEstimateItem?.description != estimateItem?.description
                     || this.takeoffCalculatorEstimateItem?.takeoffUnit != estimateItem?.takeoffUnit);
                     
    if (this.showInputConsoleMessages)
      console.log("Received item.  New: " + newOrChangedItem);

    if (newOrChangedItem) {
      this.formulaSelectLogic.errorCode = "";
      this.useSelectedFormula = false;      
      this.takeoffCalculatorState.clear();
      this.takeoffCalculatorEstimateItem = estimateItem;
      this.initialPassIndex = -1;

      this.setupTakeoffCalculatorOnEstimateItem(this.takeoffCalculatorEstimateItem);
    }
  }

  @Input("passes") set set_passes(passesArrayOrObject: (Pass[] | { [passNumberAsString: string]: Pass })) {
    this.setPasses(passesArrayOrObject);  
  }
  
  setPasses(passesArrayOrObject: (Pass[] | { [passNumberAsString: string]: Pass })) {
    if (this.showInputConsoleMessages)
      console.log("TC Received passes A");

    let passesArray: Pass[] = [];
    if (passesArrayOrObject) {
      if (Array.isArray(passesArrayOrObject))
        passesArray = passesArrayOrObject;
      else if (typeof passesArrayOrObject === "object")
        passesArray = PassTable.loadPassesByNumber(passesArrayOrObject);
    }

    if (this.showInputConsoleMessages)
      console.log("TC Received passes B: " + passesArray.length);

    this.passesLoaded(passesArray, this.getExistingNewPass(), false);
  }

  getExistingNewPass(): Pass {
    let existingNewPass: Pass;
    if (this.passTable && this.passTable.passes?.length) {
      let lastPass = this.passTable.passes.last();
      if (lastPass?.type == PassType.New)
        existingNewPass = lastPass;
    }

    return existingNewPass;
  }

  passesLoaded(passes: Pass[], existingNewPass: Pass, isInit: boolean) {
    this.passTable = new PassTable();
    this.showPassRemark = true;
    if (passes.length && passes[0].type === PassType.Initial)
      this.passTable.passes = passes.slice(1);
    else
      this.passTable.passes = passes;

    this.numberOfPasses = passes.length;
    this.numberOfOutOfSyncPasses = this.getNumberOfOutOfSyncPasses();

    // add a "new" pass at the end, this makes it easier to review passes.  This will not be saved off anywhere, it is just for UI
    if (existingNewPass)
      this.passTable.addPass(existingNewPass.type, existingNewPass.remark, existingNewPass.values, existingNewPass.result);
    else
      this.passTable.createNewPass(PassType.New, "", this.takeoffCalculatorValues ?? [], new PassValue("", this.takeoffCalculatorState.formulaResult.unit, 0));
    
    // set ourself to the New Pass state
    if (this.initialPassIndex < 0)
      this.passTable.currentPassIndex = this.passTable.passes.length-1;
    else
      this.passTable.currentPassIndex = this.initialPassIndex;
    this.initialPassIndex = -1;
    
    if (isInit) {
      // This will reset the quantity result and takeoff variables
      this.doLeftoverPassesLoaded();
    } else {
      if (this.passTable.currentPass.formulaId) {
        // Always pick the formula from the existing pass if available
        this.getFormulaById(this.passTable.currentPass.formulaId).pipe(takeUntil(this.unsubscribe)).subscribe((formula) => {
          if (formula) {
            this.takeoffCalculatorState.prepareForLoad(formula.name, formula.unit ?? "");
            this.initializeFromFormula(formula);
            this.changedCurrentPass();
          } else {
            this.doLeftoverPassesLoaded();
          }
        });
      } else {
        if (this.passTable.currentPass.type == PassType.New) {
          if (this.takeoffCalculatorEstimateItem) {
            this.getFormulaFromEstItem(this.takeoffCalculatorEstimateItem).pipe(takeUntil(this.unsubscribe)).subscribe((formula) => {
              if (formula) {
                this.takeoffCalculatorState.prepareForLoad(formula.name, formula.unit ?? "");
                this.initializeFromFormula(formula);
                this.changedCurrentPass();
              } else {
                this.doLeftoverPassesLoaded();
              }
            });
          } else {
            this.doLeftoverPassesLoaded();
          }
        } else {
          this.doLeftoverPassesLoaded();
        }
      }
    }
  } 

  private doLeftoverPassesLoaded()
  {    
    this.initializeTakeoffVariables(this.variablesList);

    this.showPassReview.emit(this.passTable.currentPass.type === PassType.New ? undefined: this.passTable.currentPass);
    
    // Get total quantity for all passes, use the takeoff unit of the estimate item if any
    const total = this.passTable.getTotal(this.takeoffCalculatorEstimateItem?.takeoffUnit ?? '',
        (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));
    this.takeoffQuantityLogic.setValueDirect(total);

    this.setupCalcControlsFromPass(this.passTable.currentPass);
    this.setupPassControls();
  } 

  @Input("selectedAnnotationGroup") set set_selectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
    this.setSelectedAnnotationGroup(selectedAnnotationGroup);
  }
  
  setSelectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
    this.selectedAnnotationGroup = selectedAnnotationGroup;

    if ( ! this.selectedAnnotationGroup) {
      this.selectedAnnotationGroupHasLength = false;
      this.selectedAnnotationGroupHasArea = false;
      this.selectedAnnotationGroupHasCount = false;
    } else {
      this.selectedAnnotationGroupHasLength = this.stateService.getAnnotationGroupLength(this.selectedAnnotationGroup) != undefined;
      this.selectedAnnotationGroupHasArea = this.stateService.getAnnotationGroupArea(this.selectedAnnotationGroup) != undefined;
      this.selectedAnnotationGroupHasCount = this.stateService.getAnnotationGroupCount(this.selectedAnnotationGroup) != undefined;
    }
  }

  selectedAnnotationGroupHasLength = false;
  selectedAnnotationGroupHasArea = false;
  selectedAnnotationGroupHasCount = false;
  isTakeoffCalcValueChanged = false;
  takeoffCalculatorState: TakeoffCalculatorState;
  takeoffCalculatorEstimateItem: EstimateItem;
  formulaEngineManager: FormulaEngineManager;
  unitByCodeRepository: RepositoryByKey<UnitWithCode>;

  @Input("unitByCodeRepository") set setUnitByCodeRepository(repo: RepositoryByKey<UnitWithCode>) {
    this.unitByCodeRepository = repo;
  }
  takeoffCalculatorValues: VariableValue[] = []; // keeps track of values generated from Takeoff calc locally

  showLinkButtons = false;
  showShowLinkedButtons = false;

  currentCanvasTool: CanvasTool;
  isAHeaderRow = false;
  @Input() isAnEmptyRow = false;
  @Input() enableTakeoff2D: boolean;
  @Input() itemTitleVisible = false;

  @Output() moveToNextPrevItem = new EventEmitter<{ previous: boolean, moveToZero: boolean}>();
  @Input() autoLinkEnabled = false;
  @Input() autoUpdateEnabled = false;
  @Output() addToQuantity = new EventEmitter<TakeoffCalculatorResult>();
  @Output() subtractFromQuantity = new EventEmitter<TakeoffCalculatorResult>();
  @Output() updateQuantity = new EventEmitter<TakeoffCalculatorResult>();
  @Output() replacePass = new EventEmitter<TakeoffCalculatorResult>();
  @Output() removePass = new EventEmitter<TakeoffCalculatorResult>();
  @Output() updatePass = new EventEmitter<TakeoffCalculatorResult>();
  @Output() showPassReview = new EventEmitter<Pass>();
  @Output() onValueChanged = new EventEmitter();
  @Output() takeoff2DButtonClicked = new EventEmitter();
  @Output() isInvalidLink = new EventEmitter<{value: number, unit: string, annotationUnitTypeName: string}>();
  @Output() annotationGroupSelected = new EventEmitter<string>();
  @Output() autoLinkEnabledChanged = new EventEmitter<boolean>();
  @Output() autoUpdateEnabledChanged = new EventEmitter<boolean>();
  
  @ViewChild("variableField") variableField: ElementRef;
  @ViewChild("addSubtract") addSubtract: ElementRef;
  @ViewChildren('variableInput') variableInputs: QueryList<TextInputComponent>;

  public isActiveState = false;
  private focusHelper = new FocusHelper();
  //public statusText = "";
  //public statusTextNone = "";
  public statusTextLoading = "";
  public statusTextCalculating = "";

  // this is just some early playing around with passes
  public passTable: PassTable;
  public disablePassPreviousButton = true;
  public disablePassNextButton = true;
  public showPassPreviousButton = true;
  public disabledReplaceRemove = false;
  public showPassNextButton = true;
  public passNumberTemplateText = "";
  public passNewText = "";
  public passNumberLabel: string;
  public showReplaceRemoveButtons = false;
  public initialPassIndex = -1;
  public numberOfOutOfSyncPasses = 0;
  public numberOfPasses = 0;
  public passPanelIsExpanded = false;
  public passRemark: string = "";
  public showPassRemark = false; 
  public resultLabel: string;
  public calculationResultLabel: string;
  public takeoffQuantityLabel: string;
  public enteredValueLabel: string;
  public quantityResultLabel: string;

  private translationLanguageChanged: TranslationLanguageChanged;
  private unsubscribe = new Subject<void>();
  private formulaCalculationCompleteSubscription: Subscription;
  
  heightOfVariablesList = signal('300px');

  // Flag to track if we need to focus the first formula field
  public focusFirstVariable = true;

  // not sure why we need this, but it probably should be translated
  public missingUnitPlaceholderText = " ";

  titleSeparator: string;  

  currentAnnotationGroupInProgress: AnnotationGroup;
  selectedAnnotationGroup: AnnotationGroup;
  annotationGroups: AnnotationGroup[] = [];
  allUnits: UnitWithCode[];
  allFormulas: Formula[] = [];
  formulasForSelect: Formula[] = [];
  formulaDropListSelectedIndex = 0;

  get showFormulaSelect(): boolean {
    return this.takeoffCalculatorEstimateItem != undefined;
  }

  get isAssemblyEstimateItem(): boolean {
    return this.takeoffCalculatorEstimateItem != undefined && (this.takeoffCalculatorEstimateItem.isAssemblyHeader || this.takeoffCalculatorEstimateItem.isAssemblyMember);
  }

  get isCombinedTotalEstimateItem(): boolean {
    return this.takeoffCalculatorEstimateItem ? this.takeoffCalculatorEstimateItem.isCombinedTotalItem : false;
  }

  get emptyStateTitleTranslocoKey(): string  {
    return this.isCombinedTotalEstimateItem ? 'takeoffCalculator.emptyStateCombinedTotalItemTitle' : 'takeoffCalculator.emptyStateNoItemTitle';
  }

  get emptyStateInnerTextTranslocoKey(): string  {
    return this.isCombinedTotalEstimateItem ? 'takeoffCalculator.emptyStateCombinedTotalItemInnerText' : 'takeoffCalculator.emptyStateNoItemInnerText';
  }

  get disableFormulaSelect(): boolean {
    const passType = this.passTable?.currentPass?.type;

    if ( ! (passType === PassType.New || passType === PassType.Initial))
      return true;

    return this.isAssemblyEstimateItem;
  }

  get noCalculatorFormulaLoaded(): boolean {
    if (this.isLoading)
      return false;
    
    if (!(this.formula || this.takeoffCalculatorEstimateItem))
      return true;

    return this.isCombinedTotalEstimateItem;
  }

  get itemTitle(): string {
    let code = this.takeoffCalculatorEstimateItem?.code ?? "";
    let description = this.takeoffCalculatorEstimateItem?.description ?? "";
    if (code && description) {
        return code + this.titleSeparator + description;
    }

    return code + description;
  }

  constructor(
    private translation: TranslocoService,
    private readonly formulaRepository: FormulaRepository,
    private readonly assemblyFormulaRepository: AssemblyFormulaRepository,
    private formulaEngineService: FormulaEngineService,
    public snackbarService: SnackbarService,
    public stateService: StateService,
    public readonly graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    public readonly unitRepository: UnitRepository
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.unitRepository.getUnits().pipe(takeUntil(this.unsubscribe)).subscribe(results => {
      this.allUnits = results ?? [];
    });

    formulaRepository.getFormulas().pipe(takeUntil(this.unsubscribe)).subscribe((formulas: Formula[]) => {
      this.allFormulas = formulas;
    });


    this.formulaEngineManager = new FormulaEngineManager(
      formulaRepository,
      formulaEngineService
    );

    this.takeoffCalculatorState = new TakeoffCalculatorState(translation, this.formulaEngineManager, (unit1, unit2) =>
      this.canConvertUnits(unit1, unit2)
    );

    this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;

    this.formulaCalculationCompleteSubscription = this.takeoffCalculatorState.formulaCalculationComplete$.subscribe((change) => {
      if (this.formulaId === change.formulaId) {
        const newPass = this.getExistingNewPass();
        if (newPass) {
          newPass.result.value = this.takeoffCalculatorState.formulaResult.value;
        }

        this.setResultValue(this.takeoffCalculatorState.formulaResult);
        this.takeoffCalculatorState.status =  TakeoffCalculatorStatus.None;
      }
    });

    this.languageChanged();
  }

  setUpAnnotationObservables() {
    this.stateService.annotationGroups$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
      this.showTakeoffVariableOutOfSyncLinks();
      this.numberOfOutOfSyncPasses = this.getNumberOfOutOfSyncPasses();
    });

    this.graphicalTakeoffApi.canvasTool$.pipe(takeUntil(this.unsubscribe)).subscribe((canvasTool) => {
      this.canvasToolChanged(canvasTool);
    });

    this.stateService.annotationsSaved$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationsSaved) => {
      if (annotationsSaved) {
        const annotationGroup = this.annotationGroups.find((annotationGroup) => annotationGroup.id === annotationsSaved.annotationGroupIds[0]);

        if (annotationsSaved.replacedAnnotationGroups.length) {
          this.annotationWasUpdated(annotationGroup);
        } else {
          this.annotationWasCommitted(annotationGroup);
        }
      }
    });

    this.stateService.currentAnnotation$.pipe(takeUntil(this.unsubscribe)).subscribe((currentAnnotationGroup) => {
      this.currentAnnotationGroupChanging(currentAnnotationGroup);
    });

    this.graphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      this.annotationRunWasCancelled(result);
    });
  }

  isNearlyEqual(value1: number, value2: number): boolean {
    const value1Trimmed = Number(value1.toFixed(3));
    const value2Trimmed = Number(value2.toFixed(3));
    const diff = Math.abs(value1Trimmed - value2Trimmed); 
    const nearlySame = (diff < 0.001);

    if ( ! nearlySame)
      return false; 
    else
      return true;     
  }

  showTakeoffVariableOutOfSyncLinks() {
    const pass = this.passTable?.currentPass;
    if (pass && pass.values) {
      pass.values.forEach(pv => {
        const takeoffVariable = this.variablesList.find(tv => tv.variable.name == pv.name);
        if (takeoffVariable) {
          takeoffVariable.linkedIcon = TakeoffVariable.linkedIcon;

          if (takeoffVariable.textInputLogic.errorCode === this.linkedValueDifferentErrorCode)
            takeoffVariable.textInputLogic.errorCode = "";

          if (pv.annotationId) {
            const annotation = this.annotationGroups.find(ag => ag.id === pv.annotationId);
            if ( ! annotation)
              takeoffVariable.linkedIcon = TakeoffVariable.linkBrokenIcon;
            else {
              const result = this.getAnnotationValueByUnit(annotation, pv.unit);
              if (result.value == undefined || !this.isNearlyEqual(result.value, pv.value)) {
                takeoffVariable.textInputLogic.errorCode = this.linkedValueDifferentErrorCode;
              }
            }
          }
        }
      });
    }
  }

  getNumberOfOutOfSyncPasses(): number {
    let numberOf = 0;
    if (this.passTable) {
      this.passTable.passes.forEach(pass => {
        const outOfSync = pass.values.some(pv => {
          if (pv.annotationId) {
            const annotation = this.annotationGroups.find(ag => ag.id === pv.annotationId);
            if (annotation) {
              const result = this.getAnnotationValueByUnit(annotation, pv.unit);
              if (result.value == undefined || !this.isNearlyEqual(result.value, pv.value)) {
                return true;
              }
            }
          }
          
          return false;
        });

        if (outOfSync)
          ++numberOf;
      });
    }

    return numberOf;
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
    this.titleSeparator = this.translation.translate("codeAndDescriptionSeparator");

    this.passNumberTemplateText = this.translation.translate("passes.passNumberTitle");
    this.passNewText = this.translation.translate("passes.passNewTitle");
  
    this.enteredValueLabel = this.translation.translate("passes.enteredValueLabel");
    this.quantityResultLabel = this.translation.translate("takeoffCalculator.quantityResult");
    this.resultLabel = this.translation.translate("takeoffCalculator.result");
    this.calculationResultLabel = this.resultLabel;

    this.takeoffQuantityLabel = this.translation.translate("takeoffCalculator.quantityTakeoffLabel");

    this.loadStatusLabels();
    this.calculationResultLogic.localeChanged();

    this.variablesList?.forEach((variable) => {
      variable.textInputLogic.localeChanged();
    });
  }

  ngOnInit() {
    if (this.canLinkVariables) {
      this.setUpAnnotationObservables();
    }

    this.showTakeoff2DButton = this.enableTakeoff2D;
    this.updateLinkButtons();
    this.updateShowLinkedButtons();
    
    if (this.takeoffCalculatorState.status === TakeoffCalculatorStatus.Loading)
      this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
  }

  ngOnChanges(changes: SimpleChanges) {
    const propName = "errorMessage";
    if (changes[propName] && changes[propName].currentValue) {
      this.takeoffCalculatorState.setErrorMessage(changes[propName].currentValue);
    }

    if (changes["containerHeight"]) {
      this.containerHeight = changes["containerHeight"].currentValue;
      this.heightOfVariablesList.set(this.calcHeightOfVariablesList());
    }

    const autoLinkFieldName = FieldPath.nameof<TakeoffCalculatorComponent>("autoLinkEnabled");
    const autoLinkChange = changes[autoLinkFieldName];
    if (autoLinkChange) {
      this.setAutoLinkEnabled(autoLinkChange.currentValue);
    }    

    const autoUpdateFieldName = FieldPath.nameof<TakeoffCalculatorComponent>("autoUpdateEnabled");
    const autoUpdateChange = changes[autoUpdateFieldName];
    if (autoUpdateChange) {
      this.setAutoUpdateEnabled(autoUpdateChange.currentValue);
    }    
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    if (this.formulaCalculationCompleteSubscription)
      this.formulaCalculationCompleteSubscription.unsubscribe();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  updateLinkButtons() {
    this.showLinkButtons = this.canLinkVariables;
    if (!this.showLinkButtons && this.variablesList) {
      this.showLinkButtons = this.variablesList.some(takeoffVariable =>  { return !!takeoffVariable.annotationId; });
    }
  }

  updateShowLinkedButtons() {
    this.showShowLinkedButtons = this.canLinkVariables;
    if (!this.showShowLinkedButtons && this.variablesList) {
      this.showShowLinkedButtons = this.variablesList.some(takeoffVariable =>  { return !!takeoffVariable.annotationId; });
    }
  }
 
  get resultPlaceholder(): string {
    let placeholder = "";
    if (this.takeoffCalculatorState.status === TakeoffCalculatorStatus.Calculating) {
      placeholder = this.statusTextCalculating;
    } else if (this.takeoffCalculatorState.status === TakeoffCalculatorStatus.Loading) {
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
    return this.takeoffCalculatorState.status !== TakeoffCalculatorStatus.None;
  }

  get isLoading(): boolean {
    return this.takeoffCalculatorState.status === TakeoffCalculatorStatus.Loading;
  }

  get disabledAddSubtract(): boolean {
    let isDisabled = false;
    let isDisablingError =
      this.variablesList.some(
        (x) =>
          x.textInputLogic.hasError &&
          x.textInputLogic.errorCode !== TakeoffVariable.valueBelowMinWarnCode &&
          x.textInputLogic.errorCode !== TakeoffVariable.valueAboveMaxWarnCode &&
          x.textInputLogic.errorCode !== this.linkedValueDifferentErrorCode
      );

    if (this.takeoffCalculatorEstimateItem && this.takeoffCalculatorEstimateItem.isAssemblyHeader) {
      if (this.takeoffCalculatorState.assemblyHeaderError) {
        isDisabled = true;
      }
    } else {
      if (this.takeoffCalculatorState.errorMessage) {
        isDisabled = true;
      }
    }

    if (isDisablingError)
      isDisabled = true;

    return isDisabled;
  }

  onChangeRemark() {
    if (!this.passRemarkLogic.hasError) {
      this.passRemark = this.passRemarkLogic.value;
    }
  } 

  onEnteringVariableValue(event: KeyboardEvent, variable: TakeoffVariable) {
    if (this.autoLinkEnabled) {
      variable.isCurrentAutoLink = false;
      variable.resetAutoLinkProgress();
    }
    
    // while the user is changeing text, blank out the result
    this.calculationResultLogic.setValueDirect(0);
  }

  onChangeVariableValue(variable: TakeoffVariable) {
    if (!variable.textInputLogic.hasError) {
      variable.validateValue();
      if (
        variable.textInputLogic.errorCode === "" ||
        variable.textInputLogic.errorCode === TakeoffVariable.valueBelowMinWarnCode ||
        // errorCode is never undefined
        variable.textInputLogic.errorCode === TakeoffVariable.valueAboveMaxWarnCode
      ) {
        const value = variable.textInputLogic.floatingPointValue;
        let choiceName = "";
        if (variable.variable.choices) {
          const choice = variable.variable.choices.find(c => c.code == value);
          if (choice)
            choiceName = choice.name;
        }

        this.onValueChange(
          variable.variable.name,
          value,
          choiceName,
          variable.drawingId,
          variable.annotationId,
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
        this.variablesList[i].textInputLogic.errorCode !== TakeoffVariable.valueBelowMinWarnCode &&
        // errorCode is never undefined
        this.variablesList[i].textInputLogic.errorCode != TakeoffVariable.valueAboveMaxWarnCode
      ) {
        isError = true;
        break;
      } else isError = false;
    }
    return isError;
  }

  onValueChange(variableName: string, value: number, valueName: string, drawingId: string, annotationId: string, otherFieldsHasError: boolean) {
    const changed = this.updateCalculatorValueChange(
      this.takeoffCalculatorValues,
      this.takeoffCalculatorState.variablesList,
      variableName,
      value,
      valueName,
      drawingId,
      annotationId
    );

    if (changed) {
      if (this.passTable) {
        const pass = this.passTable.currentPass;
        if (pass.type == PassType.New) {
          const passValue = pass.values.find(pv => pv.name === variableName);
          if (passValue) {
            passValue.value = value;
            passValue.valueName = valueName;
            passValue.drawingId = drawingId;
            passValue.annotationId = annotationId;
          }
        }
      }

      this.isTakeoffCalcValueChanged = true;
    }
    
    if (this.isTakeoffCalcValueChanged && !otherFieldsHasError) {
      this.calculationResultLogic.setValueDirect(0);
      this.calculateQuantityResult(this.takeoffCalculatorValues);
    }
  }

  updateCalculatorValueChange(values: VariableValue[], variables: Variable[], name: string, value: number, valueName: string, drawingId: string, annotationId: string): boolean {
    let changed = false;
    const existingValue = values.find((v) => v.name === name);

    if (existingValue) {
      if (existingValue.value !== value) {
        existingValue.value = value;
        existingValue.valueName = valueName;
        changed = true;
      }
      if (existingValue.annotationId !== annotationId) {
        existingValue.annotationId = annotationId;
        changed = true;
      }
      if (existingValue.drawingId !== drawingId) {
        existingValue.drawingId = drawingId;
        changed = true;
      }
    } else {
      const variable = variables.find((v) => v.name === name);
      if (variable) {
        values.push(new VariableValue(variable.name, value, variable.unit, valueName, drawingId, annotationId));
        changed = true;
      }
    }
    return changed;
  }

  private clearPass(pass: Pass) {
    pass.formulaId = "";
    pass.remark = "";
    pass.result.annotationId = "";
    pass.result.drawingId = "";
    pass.result.value = 0;
    pass.values.forEach((value) => {
      value.annotationId = "";
      value.drawingId = "";
      value.value = 0;
    });
  }

/*
  onAddClicked() {
*/
  onAddOrSubtractOrUpdateClicked(changeMethod: ChangeMethod) {
    const update = changeMethod === ChangeMethod.UpdateQuantity;
    const subtract = changeMethod === ChangeMethod.SubtractQuantity;

    if (this.calculationNotComplete) {
      this.showBusyCalculatingSnackBar();
    } else {
      const formulaResult = new FormulaResult(this.takeoffCalculatorEstimateItem.id, "", this.calculationResultLogic.floatingPointValue, this.resultUnit);
      const values = this.takeoffCalculatorValues.map(tcv => new VariableValue(tcv.name, tcv.value, tcv.unit, tcv.valueName, tcv.drawingId, tcv.annotationId));
      const memberFormulaResults = this.takeoffCalculatorState.assemblyMemberCalculationResults.map(r => new FormulaResult(r.id, r.name, r.value, r.unit));
      const valuesAndResults: TakeoffCalculatorResult = { passNumber: 0, passRemark: this.passRemark, formulaId: this.formulaId, values: values, formulaResults: [formulaResult, ...memberFormulaResults] };
      const snackBarMessageKey = subtract ? "passes.subtractSnackbar" : (update ? "passes.updateSnackbar" : "passes.addSnackbar");
      const valueTrimmed = Number(this.calculationResultLogic.floatingPointValue.toFixed(3));
      const snackBarMessageArg = FormatParse.getFormattedNumberText(valueTrimmed, "") + " " + this.resultUnit;
      
      // if the current pass is the last "new pass" then we must clear this out because we might reuse this existingNewPass
      // when setPasses gets called because that can happen on a resize of an annotation.
      // When we REFACTOR the takeoff calculator, we need to make sure that any the work in the takeoff calculator is
      // preserved even when setPasses or its equivalent is called.
      if (this.passTable.currentPass?.type === PassType.New) {
        this.clearPass(this.passTable.currentPass);
      }

      this.initialPassIndex = -1;

      if (update) {
        this.updateQuantity.emit(valuesAndResults);
      } else {
        if (!valuesAndResults.formulaResults.some((r) => r.value != 0)) {
          const key = "passes." + (subtract ? "nothingtoSubtract" : "nothingtoAdd");  
          this.showSnackBar(key, undefined, SnackbarEntryMessageType.Warning);
          return;
        }
        
        if (subtract) {
          this.subtractFromQuantity.emit(valuesAndResults);
        } else {
          this.addToQuantity.emit(valuesAndResults);
        }
      }

      this.showSnackBar(snackBarMessageKey, snackBarMessageArg);

      this.initializeTakeoffVariables(this.variablesList);
      this.clearAutoLinkFromAllVariables();

      this.calculationResultLogic.setValueDirect(0);
      this.passRemark = "";
      this.passRemarkLogic.setValueDirect(this.passRemark);
    }
  }

  onAddClicked() {
    this.onAddOrSubtractOrUpdateClicked(ChangeMethod.AddQuantity);
  }

  onSubtractClicked() {
    this.onAddOrSubtractOrUpdateClicked(ChangeMethod.SubtractQuantity);
  }

  onUpdateClicked() {
    this.onAddOrSubtractOrUpdateClicked(ChangeMethod.UpdateQuantity);
  }

  onNextItemClicked(event: Event) {
    // Remove this console.log when MEPTW-5879 no longer has issues from the 2D Takeoff Calculator
    console.log("takeoff calculator onNextItemClicked invoked at time " + new Date().toISOString());

    const moveToZero = event instanceof MouseEvent && event.shiftKey;
    this.moveToNextPrevItem.emit({previous: false, moveToZero: moveToZero});
  }
  
  onPreviousItemClicked(event: Event) {
    // Remove this console.log when MEPTW-5879 no longer has issues from the 2D Takeoff Calculator
    console.log("takeoff calculator onPreviousItemClicked invoked at time " + new Date().toISOString());

    const moveToZero = event instanceof MouseEvent && event.shiftKey;    
    this.moveToNextPrevItem.emit({previous: true, moveToZero: moveToZero});
  }

  showBusyCalculatingSnackBar() {
    const message = this.translation.translate("takeoffCalculator.busyCalculatingTryAgain");
    this.snackbarService.show("takeoffCalc", SnackbarEntryMessageType.Warning, message, SnackbarEntryActionType.None);
  }

  showSnackBar(messageKey: string, value: any, messageType = SnackbarEntryMessageType.Success) {
    const message = this.translation.translate(messageKey, { value: value });
    this.snackbarService.show("takeoffCalc", messageType, message, SnackbarEntryActionType.None);
  }  

  onReplacePassClicked() {
    if (this.calculationNotComplete) {
      this.showBusyCalculatingSnackBar();
    } else {
      const passNumber = this.passTable.currentPass.passNumber;
      const formulaResult = new FormulaResult(this.takeoffCalculatorEstimateItem.id, "", this.calculationResultLogic.floatingPointValue, this.resultUnit);
      const valuesAndResults: TakeoffCalculatorResult = { passNumber: passNumber, passRemark: this.passRemark, formulaId: this.formulaId, values: this.takeoffCalculatorValues, formulaResults: [formulaResult, ...this.takeoffCalculatorState.assemblyMemberCalculationResults] };

      this.initialPassIndex = this.passTable.currentPassIndex;

      this.replacePass.emit(valuesAndResults);

      this.showSnackBar("passes.replacePassSnackbar", passNumber.toString());
    }
  }

  onRemovePassClicked() {
    if (this.calculationNotComplete) {
      this.showBusyCalculatingSnackBar();
    } else {
      const passNumber = this.passTable.currentPass.passNumber;
      const valuesAndResults: TakeoffCalculatorResult = { passNumber: passNumber, passRemark: this.passRemark, formulaId: undefined, values: undefined, formulaResults: [] };

      this.initialPassIndex = this.passTable.currentPassIndex;

      this.removePass.emit(valuesAndResults);

      this.showSnackBar("passes.removePassSnackbar", passNumber.toString());
    }
  }

  ngAfterViewChecked() {
    this.focusFirstVariableFieldIfNeeded();
    this.focusHelper.setFocus();
  }

  private focusFirstVariableFieldIfNeeded(): void {
    // Only focus if needed and all conditions are met:
    // The panel was just opened and fully loaded, we have formulas and variables and
    // it's not graphical takeoff (this.canLinkVariables)
    if (
      this.focusFirstVariable && !this.isLoading &&
      !this.noCalculatorFormulaLoaded && !this.hideVariables &&
      this.variableInputs && !this.canLinkVariables
    ) {
      // Check if variableInputs has any elements 
      if (this.variableInputs.length > 0) {
        const firstInputComponent = this.variableInputs.first;
        if (firstInputComponent) {
          this.focusHelper.requestFocusOnElement(firstInputComponent.input.nativeElement);
          this.focusFirstVariable = false;
        }
      } else {
        // Reset focus flag 
        this.focusFirstVariable = false;
      }
    }
  }

  onFocusVariable(variable: TakeoffVariable) {
    if (this.autoLinkEnabled) {
      const currentAutoLinkVariable = this.getCurrentAutoLinkVariable();
      let snackBarMessageKey = "";
      let snackBarMessageArgValue = "";

      let transferAnnotationToNewVariable = false;
      if (this.currentAnnotationGroupInProgress) {
        const switchedVariables = currentAutoLinkVariable && variable !== currentAutoLinkVariable;
        
        // if user set focus on a variable which was the one we are currently creating an annotation for, do nothing
        if (currentAutoLinkVariable && !switchedVariables)
          return;
  
        if (switchedVariables && currentAutoLinkVariable.autoLinkInProgressAnnotationId === this.currentAnnotationGroupInProgress.id) {
          const focusVariableTypeName = this.getVariableUnitTypeName(variable.variable);
          const currentVariableTypeName = this.getVariableUnitTypeName(currentAutoLinkVariable.variable);
          
          // if the user is in the middle of building an annotation and they switch the current variable focus,
          // then if the new variable is the same unit type, move the annotation in progress to the new variable
          transferAnnotationToNewVariable = currentVariableTypeName === focusVariableTypeName;

          // clear out the variable that was using the in-progress annotation
          currentAutoLinkVariable.resetAutoLinkProgress();
          currentAutoLinkVariable.textInputLogic.setValueDirect(0);

          if (transferAnnotationToNewVariable) {
            // if we are switching to a variable with a same unit type, we will move the current value.  We should inform the user.
            snackBarMessageKey = "takeoffCalculator.autoLinkAnnotationInProgressSwitched";
          } else {
            // if we are switching to a variable with a different unit type, we will cancel.  We should inform the user.
            snackBarMessageKey = "takeoffCalculator.autoLinkAnnotationInProgressCancelled";
          }

          snackBarMessageArgValue = currentVariableTypeName;
        }
      }

      this.clearAutoLinkFromAllVariables();
      
      if (this.takeoffVariableIsAutoLinkable(variable)) { 
        this.setVariableIsAutoLink(variable);
        if (transferAnnotationToNewVariable) {
          this.applyAnnotationGroupToTakeoffVariable(variable, this.currentAnnotationGroupInProgress);
        }
      } else if (this.currentCanvasTool) {
        this.clearCanvasTool();
      }

      if (snackBarMessageKey) {
        this.showSnackBar(snackBarMessageKey, snackBarMessageArgValue, SnackbarEntryMessageType.Warning);
      }
    }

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

    if (this.editingExistingPass) {
      let formulaId = this.passTable.currentPass.formulaId;
      if (formulaId) {
        // Recreate the autoformula if needed
        result = this.getFormulaById(formulaId);
      } else if (estimateItem.isAssemblyMember) {
        result = this.assemblyFormulaRepository.getAssemblyMemberFormulaById(
          estimateItem.assemblyHeaderId,
          estimateItem.assemblyMemberId
        );
      } else if (estimateItem.isAssemblyHeader) {
        result = this.assemblyFormulaRepository.getAssemblyFormulaById(estimateItem.assemblyHeaderId);
      } else {
        const formula = this.createAutoFormulaFromUnit(this.passTable.currentPass.result.unit);
        result = of(formula);        
      }      
    } else if (this.useSelectedFormula) {
      result = of(this.formula);
    } else if (estimateItem.formulaId) {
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
      formula = this.createAutoFormulaFromUnit(estimateItem.takeoffUnit);
    }

    return formula;
  }

  createAutoFormulaFromUnit(unit: string): Formula {
    let formula: Formula = undefined;
    const unitNumber = this.allUnits.find((unitWithCode) => unitWithCode.code === "");
    const unitTypeNameOfNumber = unitNumber.unitTypeDisplayName;
    formula = FormulaTools.createAutoFormula(
      unit,
      (code: string) => this.unitByCodeRepository.getByKey(code),
      unitTypeNameOfNumber
    );

    return formula;
  }


  getFormulaById(formulaId: string): Observable<Formula> {
    let result: Observable<Formula> = of(undefined);

    if (Formula.isAutoFormulaId(formulaId)) {
      const formula = FormulaTools.createAutoFormulaFromFormulaId(formulaId, (code: string) => this.unitByCodeRepository.getByKey(code));
      result = of(formula);
    } else if (formulaId) {
      result = this.formulaRepository.getById(formulaId);
    }

    return result;
  }

  updateFormulaSelect(formula: Formula, autoFormula: Formula, isAssembly: boolean) {
    if (isAssembly) {
      this.formulasForSelect = [formula];
    } else {
      const isAutoFormula = Formula.isAutoFormulaId(formula.id);

      if (this.takeoffCalculatorEstimateItem?.takeoffUnit !== undefined) {
        this.formulasForSelect = this.allFormulas.filter((formula) => this.canConvertUnits(formula.unit, this.takeoffCalculatorEstimateItem.takeoffUnit));
      } else {
        this.formulasForSelect = [...this.allFormulas];
      }

      this.formulasForSelect.sort((a, b) => FieldUtils.compareStrings(a.name, b.name));

      if (isAutoFormula) {
        this.formulasForSelect.splice(0, 0, formula);    
      } else {
        this.formulasForSelect.splice(0, 0, autoFormula);    
      }

      const index = this.formulasForSelect.indexOf(formula);
      if (index >= 0)
        this.formulaDropListSelectedIndex = index;
    }

    this.formulaSelectSearchProvider.setItems(this.formulasForSelect, false);    
  }

  setupTakeoffCalculatorOnEstimateItem(estimateItem: EstimateItem, skipPassLoading: boolean = false) {
    this.takeoffCalculatorEstimateItem = estimateItem;
    if (estimateItem) {
      this.takeoffCalculatorState.prepareForLoad(estimateItem.description, estimateItem.takeoffUnit);
      this.getFormulaFromEstItem(estimateItem).pipe(takeUntil(this.unsubscribe)).subscribe({ 
        next: (formula) => {
          try {
            if ( ! formula) {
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
              this.updateFormulaSelect(formula, this.createAutoFormulaFromEstItem(estimateItem), estimateItem.isAssemblyHeader || estimateItem.isAssemblyMember);
              this.initializeFromFormula(formula);
              if (!skipPassLoading) {
                // This path is used in spreadsheet takeoff
                this.passesLoaded(PassTable.loadPassesByNumber(estimateItem?.passesByNumber), null, true);
    
                const lastPass = this.passTable.passes.last();
                if (lastPass.type === PassType.New) {
                  lastPass.values = this.takeoffCalculatorValues ?? [];
                  lastPass.result = new PassValue("", this.resultUnit, 0);
                  lastPass.formulaId = estimateItem.isAssemblyHeader || estimateItem.isAssemblyMember ? '' : formula.id;
                }

                this.takeoffCalculatorState.assemblyMemberCalculationResults = [];
                if (estimateItem.isAssemblyHeader) {
                  this.takeoffCalculatorState.isAssemblyHeader = true;
                  estimateItem.childItems.forEach((member) =>
                    this.takeoffCalculatorState.assemblyMemberCalculationResults.push(
                      new FormulaResult(member.id, member.description, 0, member.takeoffUnit)
                    )
                  );
                }

                this.calculateQuantityResult(this.takeoffCalculatorValues);
              } else {
                // This path is used in 2d takeoff, the estimate item is not properly reloaded, only the passes
                this.changedCurrentPass();
              }
              
            } else {
              this.formulaId = "";
              this.formulaName = "";              
            }
          } catch (error) {
            TwineException.logException(error);
          }
        },
        error: () => {
          // Um, passing undefined will cause formulaLoaded to throw error. Is it the right way for SURE?
          // TODO: Uncomment to revise the logic
          //this.takeoffCalculatorState.formulaLoaded(undefined);
          console.log("*** TODO: Revise logic here");
          /*
        this.loadAutoFormulaOnFormulaLoadFail(estimateItem);
        this.takeoffCalculatorStatus = TakeoffCalculatorStatus.None;
        */
        }
      });
    } else {
      this.passesLoaded([], null, true);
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
    if (values) {
      this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Calculating;
      this.takeoffCalculatorState.clearErrorMessage();
      
      if (this.takeoffCalculatorEstimateItem) {
        this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
        this.getFormulasFromRepository(this.takeoffCalculatorEstimateItem).pipe(takeUntil(this.unsubscribe)).subscribe({
          next:
            (formulas) => {
              this.checkAndCalculateQuantityResult(formulas, values);
            },
          error: 
            (error) => {
              this.takeoffCalculatorState.setErrorMessage(JSON.stringify(error));
              this.takeoffCalculatorState.status = TakeoffCalculatorStatus.None;
            }
        });
      } else if (this.formula) {
        this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
        this.checkAndCalculateQuantityResult([this.formula], values);
      }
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

  checkAndCalculateQuantityResult(formulas: Formula[], values: VariableValue[]) {
    //this.takeoffCalculatorState.formulaNotFound = false;
    this.takeoffCalculatorState.errorArgs = [];

    const index = formulas.findIndex((item) => item === undefined);
    if (index > -1) {
      if (this.takeoffCalculatorEstimateItem.isAssemblyHeader || this.takeoffCalculatorEstimateItem.isAssemblyMember) {
        this.takeoffCalculatorState.formulaNotFound = true;
      }

      formulas.forEach((formula, index) => {
        if (!formula) {
          if (this.takeoffCalculatorEstimateItem.childItems) {
            const childItem = this.takeoffCalculatorEstimateItem.childItems[index - 1];
            if (childItem) {
              this.takeoffCalculatorState.errorArgs?.push(childItem.description);
            }
          }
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
      this.takeoffCalculatorState.assemblyMemberCalculationResults,
      (unit: string) => this.unitByCodeRepository.getByKey(unit)
    );

    //set result
    //this.setResultValue(this.takeoffCalculatorState.result);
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

  private formulaSelectionChanged(formula: Formula) {
    this.useSelectedFormula = true;

    this.formula = formula;
    this.takeoffCalculatorState.prepareForLoad(formula.name, formula.unit ?? "");
    this.initializeFromFormula(formula);
    this.calculateQuantityResult(this.takeoffCalculatorValues);
    
    const lastPass = this.passTable.passes.last();
    lastPass.formulaId = formula.id;
    if (lastPass.type === PassType.New) {
      lastPass.values = this.takeoffCalculatorValues ?? [];
      lastPass.result = new PassValue("", this.resultUnit, 0);
    }
  }

  onFormulaSelectSelected(selected: SuggestionSelection): void {
    const formula = this.formulaSelectSearchProvider.getSelectedObject(selected);
    this.formulaSelectionChanged(formula);
  }

  onFormulaSelectEntered(event?: string): void {
    if (this.formulaSelectLogic.hasValue) {
      const formulaName = this.formulaSelectLogic.value;
      if (formulaName) {
        let match = this.formulasForSelect.find(f => f.name === formulaName);
        if (match) {
          this.formulaSelectionChanged(match);
        } else {
          this.formulaSelectLogic.errorCode = "noMatchesFound";
        }
      }
    } 
  }

  trimAnnotationValue(value: number) {
    // TODO: revisit this to comntrol rounding better
    return Number(value.toFixed(3));
  }

  onLinkButtonClick(variable: TakeoffVariable) {
    this.linkTakeoffVariable(variable, this.selectedAnnotationGroup);
  }

  linkTakeoffVariable(variable: TakeoffVariable, annotationGroup: AnnotationGroup) {
    if (this.canLinkVariables && annotationGroup) {
      let result = this.getAnnotationValueByUnit(annotationGroup, variable.variable.unit);
      this.linkedVariableAnnotationValue = result.value;

      if (this.linkedVariableAnnotationValue) {
        if (variable.textInputLogic.hasError) {
          return;
        }
        variable.annotationId = annotationGroup.id;
        variable.drawingId = annotationGroup.drawingId;
        variable.textInputLogic.setValueDirect(this.trimAnnotationValue(this.linkedVariableAnnotationValue));

        this.onChangeVariableValue(variable); //this.onLinkingVariable.emit(true);
      } else {
        this.isInvalidLink.emit(result);
        return;
      }
    }
  }

  onUnlinkButtonClick(variable: TakeoffVariable) {
    if (this.canLinkVariables) {
      variable.annotationId = undefined;
      variable.drawingId = undefined;
      variable.textInputLogic.setValueDirect(0); //this.quantityResult.setValueDirect(0); 
      this.onChangeVariableValue(variable); //this.onLinkingVariable.emit(true); 
      variable.resetAutoLinkProgress();
      if (this.autoLinkEnabled && this.takeoffVariableIsAutoLinkable(variable)) {
        this.setVariableIsAutoLink(variable);
        this.focusHelper.requestFocusOnId(variable.id);      
      }
    }
  }

  onShowLinkButtonClick(variable: TakeoffVariable) {
    if (variable.annotationId) {
      this.annotationGroupSelected.emit(variable.annotationId);
    }
  }

  private getVariableUnitTypeName(variable: Variable): string {
    let variableUnitTypeName: string = UnitTypeTypeName.Count;
    if (this.allUnits) {
      const variableUnit = this.allUnits.find((unit) => unit.code === variable.unit);

      if (variableUnit) {
        variableUnitTypeName = variableUnit.unitTypeDisplayName;
      }
    }

    return variableUnitTypeName;
  }

  getAnnotationValueByUnit(annotationGroup: AnnotationGroup, unit: string): { value: number, unit: string, annotationUnitTypeName: string } {
    let result = { value: 0, unit: "", annotationUnitTypeName: "" };
    if (this.allUnits) {
      const unitByCode = this.allUnits.find(unitByCode => unitByCode.code === unit);
      if (unitByCode)
        result = this.getAnnotationValueByUnitTypeName(annotationGroup, unit, unitByCode.unitTypeDisplayName);
    }

    return result;
  }

  getAnnotationValueByUnitTypeName(annotationGroup: AnnotationGroup, unit: string, unitTypeDisplayName: string): { value: number, unit: string, annotationUnitTypeName: string } {
    let value: number;
    let annotationUnitTypeName = "";

    if (unit && unitTypeDisplayName) {
      if (unitTypeDisplayName === UnitTypeTypeName.Length) {
        const length = this.stateService.getAnnotationGroupLength(annotationGroup);
        if (length != undefined)
          value = this.unitRepository.doUnitConversion(length, this.stateService.getDrawingLengthUnit(), unit); 

        annotationUnitTypeName = UnitTypeTypeName.Length;
      } else if (unitTypeDisplayName === UnitTypeTypeName.Area) {
        const area = this.stateService.getAnnotationGroupArea(annotationGroup);
        if (area != undefined)
          value = this.unitRepository.doUnitConversion(area, this.stateService.getDrawingAreaUnit(), unit); 

        annotationUnitTypeName = UnitTypeTypeName.Area;
      } else if (unitTypeDisplayName === UnitTypeTypeName.Count) {
        const count = this.stateService.getAnnotationGroupCount(annotationGroup);
        if (count != undefined)
          value = this.unitRepository.doUnitConversion(count, this.stateService.getDrawingCountUnit(), unit);

        annotationUnitTypeName = UnitTypeTypeName.Count;
      }
    }

    return { value: value, unit: unit, annotationUnitTypeName: annotationUnitTypeName };
  }

  convertValue(value: number, unitFrom: string, unitTo: string): number {
    if (unitFrom != unitTo)
      value = this.unitRepository.doUnitConversion(value, unitFrom, unitTo);

    return value;
  }

  onPassPreviousClicked() {
    if (this.passTable.currentPassIndex) {
      this.passNextPrev(false);
    }
  }

  onPassNextClicked() {
    if (this.passTable.currentPassIndex+1 < this.passTable.passes.length) {
      this.passNextPrev(true);
    }
  }  

  passNextPrev(next: boolean) {
    let pass = this.passTable.currentPass;
    if (pass.type === PassType.New)
      pass.result.value = this.takeoffCalculatorState.formulaResult.value;

    this.passTable.currentPassIndex += (next ? 1 : -1);

    pass = this.passTable.currentPass;

    if (pass.type === PassType.New) {
      if (this.enableTakeoff2D) {
        // Spreadsheet mode
        this.setupTakeoffCalculatorOnEstimateItem(this.takeoffCalculatorEstimateItem);
      } else {
        // The estimate item passes are not up to date
        this.setupTakeoffCalculatorOnEstimateItem(this.takeoffCalculatorEstimateItem, true);
      }
    } else if (!pass.formulaId) { // It is possible that the previous pass had a different formula than the currently selected formula
      this.changedCurrentPass();
    } else {
      // Always pick the formula from the existing pass if available
      this.getFormulaById(pass.formulaId).pipe(takeUntil(this.unsubscribe)).subscribe((formula) => {
        if (formula) {
          this.takeoffCalculatorState.prepareForLoad(formula.name, formula.unit ?? "");
          this.initializeFromFormula(formula);
          this.changedCurrentPass();
        }
      });
    }
  }

  changedCurrentPass() {
    const pass = this.passTable.currentPass;
    this.showPassReview.emit(pass.type === PassType.New ? undefined: pass);
    // if (pass.type === PassType.New)
    //   this.showPassReview.emit(new ReviewPass(this.takeoffCalculatorEstimateItem.id, 0));
    // else
    //   this.showPassReview.emit(new ReviewPass(this.takeoffCalculatorEstimateItem.id, pass.passNumber));

    this.setupCalcControlsFromPass(pass);
    this.setupPassControls();
    this.showAddSubButtons = pass.type === PassType.New;
    this.showTakeoff2DButton = pass.type === PassType.New && this.enableTakeoff2D;      
    pass.values.forEach(passValue => {
      const tcv = this.takeoffCalculatorValues.find(tcv => tcv.name === passValue.name);
      const tv = this.variablesList.find(tv => tv.variable.name === passValue.name);
      if ( ! tv)
        console.log("passNextPrev no matching TakeoffVariable for: " + passValue.name + "' on pass '" + pass.passNumber + '"');
      else
        {
        tv.textInputLogic.setValueDirect(this.convertValue(passValue.value, passValue.unit, tv.variable.unit));
        tv.drawingId = passValue.drawingId;
        tv.annotationId = passValue.annotationId;
        }

      if ( ! tcv)
        console.log("passNextPrev no matching takeoffCalculatorValues for: " + passValue.name + "' on pass '" + pass.passNumber + '"');
      else
        {
        tcv.value = this.convertValue(passValue.value, passValue.unit, tcv.unit);
        tcv.valueName = passValue.valueName;
        tcv.drawingId = passValue.drawingId;
        tcv.annotationId = passValue.annotationId;
        }
    });
    
    this.calculationResultLogic.setValueDirect(this.convertValue(pass.result.value, pass.result.unit, this.resultUnit));
    this.passRemarkLogic.setValueDirect(pass.remark);

    this.showTakeoffVariableOutOfSyncLinks();

    if (!this.enableTakeoff2D) {
      // Get total quantity for all passes, use the takeoff unit of the estimate item if any
      const total = this.passTable.getTotal(this.takeoffCalculatorEstimateItem?.takeoffUnit ?? '',
          (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));
      this.takeoffQuantityLogic.setValueDirect(total);
    }
  }  

  setupCalcControlsFromPass(pass: Pass) {
    this.calculationResultLabel = pass.type === PassType.Edit ? this.enteredValueLabel : this.quantityResultLabel;
    this.showAddSubButtons = pass.type === PassType.New;
    this.showTakeoff2DButton = pass.type === PassType.New && this.enableTakeoff2D;      
    pass.values.forEach(passValue => {
      const tv = this.variablesList.find(tv => tv.variable.name === passValue.name);
      if ( ! tv)
        console.log("setupCalcControlsFromPass no matching TakeoffVariable for: '" + passValue.name + "' on pass '" + pass.passNumber + '"');
      else
        {
        tv.textInputLogic.setValueDirect(this.convertValue(passValue.value, passValue.unit, tv.variable.unit));
        tv.drawingId = passValue.drawingId;
        tv.annotationId = passValue.annotationId;
        }
    });
    // Need to pass updated value instead of empty value
    // this.quantityResultLogic.setValueDirect(this.convertValue(pass.result.value, pass.result.unit, this.resultUnit));
    this.passRemarkLogic.setValueDirect(pass.remark);
  }  

  setupPassControls() {
    this.disablePassPreviousButton = this.passTable.currentPassIndex === 0;
    this.disablePassNextButton = this.passTable.currentPass === this.passTable.passes.last();
    this.passNumberLabel = "";
    let pass = this.passTable.currentPass;

    this.hideVariables = pass.type === PassType.Edit;
    if (this.passTable.currentPass.type == PassType.New) {
      this.passNumberLabel = this.passNewText;
      this.showReplaceRemoveButtons = false;              
    } else {
      let passNumberTemplateText = this.passNumberTemplateText;
      const append = pass.type[0].toUpperCase() + pass.type.substring(1);
      const text = this.translation.translate("passes.passNumberTitle" + append);
      if (text)
          passNumberTemplateText = text;

      this.passNumberLabel = passNumberTemplateText.replace("[[value]]", pass.passNumber.toString());
    
      this.showReplaceRemoveButtons = true;              
    }
  }

  // TODO: test and improve
  applyVariableValueChanges(variableValues: (VariableValue| PassValue)[]) {
    let numberOfChanges = 0;
    if (variableValues) {
      variableValues?.forEach((variableValue) => {
        let takeoffVariable = this.variablesList.find(tv => tv.variable.name === variableValue.name);
        if (takeoffVariable) {
          let value = takeoffVariable.textInputLogic.floatingPointValue;
          
          // TODO - deal with converting diff units and incorrect unit types!
          const diffValue = value != variableValue.value;
          const diffUnit = takeoffVariable.variable.unit != variableValue.unit;
          const diffLink = takeoffVariable.annotationId != variableValue.annotationId || takeoffVariable.drawingId != variableValue.drawingId;
          
          if (diffValue || diffUnit || diffLink) {
            ++numberOfChanges;

            if (diffValue) {
              takeoffVariable.textInputLogic.setInitialValue(variableValue.value);
              takeoffVariable.validateValue();
              this.updateCalculatorValueChange(this.takeoffCalculatorValues, this.takeoffCalculatorState.variablesList, variableValue.name, variableValue.value, variableValue.valueName, variableValue.drawingId, variableValue.annotationId);              
            }              

            takeoffVariable.variable.unit = variableValue.unit;
            takeoffVariable.drawingId = variableValue.drawingId;
            takeoffVariable.annotationId = variableValue.annotationId;
          }
        }
      });
    }

    if (numberOfChanges) {
        let err = this.validateOtherFieldsErrorState();

        this.isTakeoffCalcValueChanged = true;
        if ( !err) {
          this.calculateQuantityResult(this.takeoffCalculatorValues);
      }      
    }
  }  

  initializeTakeoffVariables(takeoffVariables: TakeoffVariable[]) {
    // make sure initial values are set up and even calculate avalue (there might be a result even with initial values)
    if (takeoffVariables) {
      this.takeoffCalculatorValues = [];
      takeoffVariables.forEach(tv => { 
        tv.textInputLogic.setValueDirect(tv.variable.initialValue ?? 0); 
        tv.drawingId = undefined; 
        tv.annotationId = undefined;
        this.takeoffCalculatorValues.push(Variable.toVariableValue(tv.variable));
      });
      this.isTakeoffCalcValueChanged = true;
      this.calculateQuantityResult(this.takeoffCalculatorValues);
    }
  }

 
  get numberOfPassesTitle(): string {
    return this.translation.translate("passes.numberOfPassesTitle", { value: this.numberOfPasses.toString()});
  }

  get numberOfOutOfSyncPassesTitle(): string {
    return this.translation.translate("passes.numberOfOutofSyncPassesTitle", { value: this.numberOfOutOfSyncPasses.toString()});
  } 

  get currentPassTitle(): string {
    return this.translation.translate("passes.currentPassTitle", { value: this.passNumberLabel});
  } 

  get passesHeaderTitle(): string {
    return this.translation.translate("passes.header", { value: this.passNumberLabel});
  } 


  passPanelExpancCollapeClicked() {
    this.passPanelIsExpanded = !this.passPanelIsExpanded;
    if ( ! this.passPanelIsExpanded) {
      this.passTable.currentPassIndex = this.passTable.passes.length-1;
      this.changedCurrentPass();
    } 
  }

  get editingExistingPass(): boolean {
    return this.passTable && this.passTable.currentPassIndex < this.passTable.passes.length-1;
  }

  takeoffVariableIsAutoLinkable(takeoffVariable: TakeoffVariable) {
    if (takeoffVariable.annotationId)
      return false;  // already linked
    
    const unitWithCode = this.allUnits.find(unit => unit.code === takeoffVariable.variable.unit);
    if ( ! unitWithCode)
      return false; // no unit

    if (unitWithCode.dimensionTime || unitWithCode.dimensionWeight || unitWithCode.dimensionMoney)
      return false; 

    // allow count, length, or area
    return (unitWithCode.dimensionLength < 3);
  }

  // can send in -1 for start at the top
  setAutoLinkToNextVariable(currentVariableIndex: number) {
    if (this.variablesList.length <= 0)
      return;

    const takeoffVariableCurrentAutoLink = this.getCurrentAutoLinkVariable();

    while (currentVariableIndex < this.variablesList.length-1) {
      ++currentVariableIndex;
      const takeoffVariable = this.variablesList[currentVariableIndex];
      if (this.takeoffVariableIsAutoLinkable(takeoffVariable) && takeoffVariable != takeoffVariableCurrentAutoLink) {
        this.setVariableIsAutoLink(takeoffVariable);
        this.focusHelper.requestFocusOnId(takeoffVariable.id);
        break;
      }
    }

    if (takeoffVariableCurrentAutoLink) {
      takeoffVariableCurrentAutoLink.resetAutoLinkProgress();
      takeoffVariableCurrentAutoLink.isCurrentAutoLink = false;
    }
  }

  setVariableIsAutoLink(takeoffVariable: TakeoffVariable) {
    const variableUnit = this.allUnits.find((unit) => unit.code === takeoffVariable.variable.unit);
    if (variableUnit && !(variableUnit.dimensionWeight || variableUnit.dimensionTime || variableUnit.dimensionMoney)) {
      if (variableUnit.dimensionLength === 0) {
        takeoffVariable.isCurrentAutoLink = true;
        this.setCanvasTool({ name: AnnotationGroupType.manualCountTakeoff}, false);
      } else if (variableUnit.dimensionLength === 1) {
        takeoffVariable.isCurrentAutoLink = true;
        this.setCanvasTool({ name: AnnotationGroupType.lengthTakeoff}, false);
      } else if (variableUnit.dimensionLength === 2) {
        takeoffVariable.isCurrentAutoLink = true;
        this.setCanvasTool({ name: AnnotationGroupType.areaTakeoff}, false);
      } 
    }    
  }

  clearAutoLinkFromAllVariables() {
    this.variablesList.forEach(takeoffVariable => {
      takeoffVariable.isCurrentAutoLink = false;
      takeoffVariable.resetAutoLinkProgress();
    });
  }

  getCurrentAutoLinkVariable(): TakeoffVariable | undefined {
    return this.variablesList.find(takeoffVariable => takeoffVariable.isCurrentAutoLink);
  }

  onAutoLinkClicked() {
    this.setAutoLinkEnabled(!this.autoLinkEnabled);
  }

  onAutoUpdateClicked() {
    this.setAutoUpdateEnabled(!this.autoUpdateEnabled);
  }

  setAutoLinkEnabled(autoLinkEnabled: boolean) {
    if (this.autoLinkEnabled != autoLinkEnabled) {
      this.autoLinkEnabled = autoLinkEnabled;

      this.clearAutoLinkFromAllVariables();

      if (this.autoLinkEnabled) {
        this.setAutoLinkToNextVariable(-1);
      }

      this.updateLinkButtons();
      this.autoLinkEnabledChanged.emit(this.autoLinkEnabled);
    }
  }

  setAutoUpdateEnabled(autoUpdateEnabled: boolean) {
    if (this.autoUpdateEnabled != autoUpdateEnabled) {
      this.autoUpdateEnabled = autoUpdateEnabled;
      this.autoUpdateEnabledChanged.emit(this.autoUpdateEnabled);
    }
  }

  clearCanvasTool(): void {
    const emptyTool = { name: undefined} as CanvasTool;
    this.graphicalTakeoffApi.setCanvasTool(emptyTool, false);
  }

  setCanvasTool(tool: CanvasTool, isExternal: boolean): void {
    this.graphicalTakeoffApi.setCanvasTool(tool, isExternal);
  }

  annotationRunWasCancelled(result: CancelRunData) {
    if (result) {
      this.currentAnnotationGroupInProgress = undefined;

      const takeoffVariableCurrentAutoLink = this.variablesList.find(takeoffVariable => takeoffVariable.autoLinkInProgressAnnotationId === result.groupId);
      if (takeoffVariableCurrentAutoLink) {
        takeoffVariableCurrentAutoLink.resetAutoLinkProgress();
        takeoffVariableCurrentAutoLink.textInputLogic.setValueDirect(0);
        this.setVariableIsAutoLink(takeoffVariableCurrentAutoLink);
      }
    }
  }
  
  annotationWasCommitted(annotationGroup: AnnotationGroup) {

    this.currentAnnotationGroupInProgress = undefined;

    if (!this.autoLinkEnabled) {
      // before we added autolink, the two lines below is were here.  It seems like the idea is that a freshly created annotation, even though it is not 
      // actually selected, should become the "selectedAnnotationGroup" here, presumably so that the user can then link to it
      if (!this.selectedAnnotationGroup) {
        this.selectedAnnotationGroup = annotationGroup;
      }
    } else {
      if (annotationGroup) {
        const takeoffVariableCurrentAutoLink = this.getCurrentAutoLinkVariable();
        if (takeoffVariableCurrentAutoLink) {
          let result = this.getAnnotationValueByUnit(annotationGroup, takeoffVariableCurrentAutoLink.variable.unit);
          if (result.value != undefined) {
            const index = this.variablesList.indexOf(takeoffVariableCurrentAutoLink);
            this.linkTakeoffVariable(takeoffVariableCurrentAutoLink, annotationGroup);
            this.setAutoLinkToNextVariable(index);
          }
        }
      }
    }
  }

  annotationWasUpdated(annotationGroup: AnnotationGroup) {
    if (annotationGroup) {
      for (let variable of this.variablesList) {
        if (variable.annotationId === annotationGroup.id) {
          this.applyAnnotationGroupToTakeoffVariable(variable, annotationGroup);
          this.onChangeVariableValue(variable);
        }
      }
    }
  }  

  currentAnnotationGroupChanging(currentAnnotationGroup: AnnotationGroup) {
    if (currentAnnotationGroup) {
      this.currentAnnotationGroupInProgress = currentAnnotationGroup;

      const takeoffVariableCurrentAutoLink = this.getCurrentAutoLinkVariable();
      if (takeoffVariableCurrentAutoLink) {
        this.applyAnnotationGroupToTakeoffVariable(takeoffVariableCurrentAutoLink, currentAnnotationGroup);
      }
    }
  }

  applyAnnotationGroupToTakeoffVariable(takeoffVariable: TakeoffVariable, currentAnnotationGroup: AnnotationGroup) {
    let result = this.getAnnotationValueByUnit(currentAnnotationGroup, takeoffVariable.variable.unit);
    if (result.value != undefined) {
      takeoffVariable.autoLinkInProgressAnnotationId = currentAnnotationGroup.id;
      takeoffVariable.textInputLogic.setValueDirect(result.value);
      takeoffVariable.textInputLogic.isPendingNumber = false;
    } else { 
      // Special case: the annotation facade does not report incremental area, we will only get the area when the commit happens.
      // This is inconsistent with Counts and Lengths.  This will be fixed by https://jira.trimble.tools/browse/MEPTW-5791 and
      // getAnnotationValueByUnit will return an area number for result.value instead of undefined
      if (result.annotationUnitTypeName === UnitTypeTypeName.Area && this.currentCanvasTool?.name === AnnotationGroupType.areaTakeoff) {
        takeoffVariable.autoLinkInProgressAnnotationId = currentAnnotationGroup.id;
        takeoffVariable.textInputLogic.setValueDirect(0);
        takeoffVariable.textInputLogic.isPendingNumber = true;
      }
    }
  }

  canvasToolChanged(canvasTool: CanvasTool) {
    const takeoffVariable = this.getCurrentAutoLinkVariable();
    if (takeoffVariable) {
      if (!canvasTool) {
        takeoffVariable.autoLinkPlaceholderKey = "takeoffCalculator.autoLinkVariableNoToolPlaceholder";
      } else {
        takeoffVariable.autoLinkCanvasToolMismatch = !this.canVariableUseCanvasTool(takeoffVariable, canvasTool);
        if (takeoffVariable.autoLinkCanvasToolMismatch)
          takeoffVariable.autoLinkPlaceholderKey = "takeoffCalculator.autoLinkVariableMismatchToolPlaceholder";
        else
          takeoffVariable.autoLinkPlaceholderKey = this.autoLinkPlaceholderKey(canvasTool);
      }
    }

    this.currentCanvasTool = canvasTool;
  }

  autoLinkPlaceholderKey(canvasTool: CanvasTool): string {
    let key = "";
    switch( canvasTool.name) {
      case AnnotationGroupType.autoCountTakeoff:
      case AnnotationGroupType.manualCountTakeoff: {
        key = "takeoffCalculator.autoLinkCountVariablePlaceholder"
        break;
      }

      case AnnotationGroupType.lengthTakeoff: {
        key = "takeoffCalculator.autoLinkLengthVariablePlaceholder"
        break;
      }

      case AnnotationGroupType.areaTakeoff: {
        key = "takeoffCalculator.autoLinkAreaVariablePlaceholder"
        break;
      }
    }

    return key;
  }

  canVariableUseCanvasTool(takeoffVariable: TakeoffVariable, canvasTool: CanvasTool): boolean {
    let toolDimensionLength: number;
    switch( canvasTool.name) {
      case AnnotationGroupType.autoCountTakeoff:
      case AnnotationGroupType.manualCountTakeoff: {
        toolDimensionLength = 0;
        break;
      }

      case AnnotationGroupType.lengthTakeoff: {
        toolDimensionLength = 1;
        break;
      }

      case AnnotationGroupType.areaTakeoff: {
        toolDimensionLength = 2;
        break;
      }
    }

    if (toolDimensionLength == undefined)
      return false;

    const variableUnit = this.allUnits.find((unit) => unit.code === takeoffVariable.variable.unit);
    if (variableUnit && !(variableUnit.dimensionWeight || variableUnit.dimensionTime || variableUnit.dimensionMoney)) {
      return toolDimensionLength >= variableUnit.dimensionLength;
    }

    return false;
  }

  getVariableAutoLinkIcon(takeoffVariable: TakeoffVariable) {
    if (takeoffVariable.linked)
      return takeoffVariable.linkedIcon;
    
    if (takeoffVariable.isCurrentAutoLink) {
      if (!this.currentCanvasTool)
        return '';
      
      return takeoffVariable.autoLinkCanvasToolMismatch ? TakeoffVariable.linkBrokenIcon : TakeoffVariable.autoLinkIcon
    }

    return '';
  }

  getVariablePlaceholder(takeoffVariable: TakeoffVariable) {
    return !takeoffVariable.isCurrentAutoLink ? '' : this.translation.translate(takeoffVariable.autoLinkPlaceholderKey);
  }

  getVariableIsReadonly(takeoffVariable: TakeoffVariable) {
    return takeoffVariable.isCurrentAutoLink && !!takeoffVariable.autoLinkInProgressAnnotationId;
  }

  showVariableLinkButton(variable: TakeoffVariable): boolean {
    if (!(this.showLinkButtons && variable.isLinkable))
      return false;
    
    // can always unlink even in autolink mode
    if (variable.linked)
      return true;

    //cannot manually link to a selection during autolink 
    return !this.autoLinkEnabled;
  }
}

export class TakeoffCalculatorResult {
  passNumber: number;
  passRemark: string;
  formulaId: string;
  values: VariableValue[];
  formulaResults: FormulaResult[]; // an array in case this is an assembly

  constructor() {
    this.values = [];
    this.formulaResults = [];
  }
}

export enum TakeoffCalculatorMessageKey {
  Add = "takeoffCalculator.add",
  Subtract = "takeoffCalculator.subtract",
  Update = "takeoffCalculator.update",
  MoveToNextItem = "takeoffCalculator.moveToNextItem",
  ReplacePass = "takeoffCalculator.replacePass",
  RemovePass = "takeoffCalculator.removePass",
  AnnotationsChanged = "takeoffCalculator.annotationsChanged",
  PassesChanged = "takeoffCalculator.passesChanged",
  //PassReview = "takeoffCalculator.passReview"
}

// Need to find a better home for this
export class PassesChange {
  constructor (
    public estimateItemId: string,
    public passesByNumber: { [passNumberAsString: string]: Pass }) {
    }
}

// Need to find a better home for this
export class AnnotationsChange {
  constructor (
    public takeoffId: string,
    public annotationsBefore: string[],
    public annotationsAfter: string[]) {

    }
}

export class AddEstimateItemFromTakeoffCalculator {
  constructor (
    public costLibraryId: string,
    public costLibraryItemId: string,
    public costCenterId: string) {
    }
}

interface LinkUnlinkStateService {
  linkAnnotationGroup: (groupId: string, takeoffId: string) => void; 
  unlinkTakeoffs: (unlinkTakeoffIds: UnlinkTakeoffId[]) => void;  
}

// Need to find a better home for this
export class GraphicalTakeoffUtils {

  // figure out if one or more annotations were added or deleted and react appropriately
  public static annotationsChanged(stateService: LinkUnlinkStateService, changes: AnnotationsChange[]) {
    const unlinkTakeoffIds: UnlinkTakeoffId[] = [];
    const linkTakeoffIds: {annotation: string, takeoffId: string}[] = [];
  
    changes.forEach(change => {    
      if (change.annotationsBefore.length !== 0 || change.annotationsAfter.length !== 0) {
        // find annotations that are in the before list but not in the after list
        change.annotationsBefore.forEach(before => {
          if (!change.annotationsAfter.includes(before)) {
            unlinkTakeoffIds.push({ takeoffId: change.takeoffId, measurementId: before});
          }
        });
  
        // find annotations that are in the after list but not in the before list
        change.annotationsAfter.forEach(after => {
          if (!change.annotationsBefore.includes(after)) {
            linkTakeoffIds.push({annotation: after, takeoffId: change.takeoffId})
          }
        });
      }
    });
 
    if (unlinkTakeoffIds.length)
      stateService.unlinkTakeoffs(unlinkTakeoffIds);  
  
    linkTakeoffIds.forEach(linkTakeoffId => {
      stateService.linkAnnotationGroup(linkTakeoffId.annotation, linkTakeoffId.takeoffId);
    });
  }  
 
}
