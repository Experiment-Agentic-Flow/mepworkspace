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
  OnInit,
} from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Formula, FormulaResult, FormulaTools, Variable, VariableValue} from '@hcworkspace/ecui/shared/formulas/model';
import { TakeoffVariable } from './takeoffVariable';
import { TextInputLogicMode, TextInputLogic, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType } from '@hcworkspace/ecui/ui-common';
import {
  FocusHelper,
  FormatParse,
  RepositoryByKey,
  TranslationLanguageChanged,
  TwineException,
} from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem';
import { FormulaEngineManager } from 'libs/ecui/shared/estimates/feature/src/lib/components/estimate/view/formulaengine-manager';
import { TakeoffCalculatorState } from './takeoff-calculator-state';
import { forkJoin, Observable, of, Subject, Subscription } from 'rxjs';
import { AssemblyFormulaRepository, FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitRepository, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { StateService } from '../../application-services/state.service';
import { AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
//import { TakeoffCalculatorService } from '../../services/takeoff-calculator.service';
import { takeUntil } from 'rxjs/operators';
import { Pass, PassTable, PassType, PassValue } from "libs/ecui/shared/estimates/feature/src/lib/data/pass";
import { FormulaEngineService } from "@hcworkspace/ecui/shared/formula-engine/data-access";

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
export class TakeoffCalculatorComponent implements AfterViewChecked, OnDestroy, OnInit {
  readonly linkedValueDifferentErrorCode = "linkedValueDifferent";
  showInputConsoleMessages = true;
  variablesList: TakeoffVariable[] = [];
  hideVariables = false;
  quantityResultLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V6:Z-");
  passRemarkLogic = new TextInputLogic();
  closeButtonId = "closeButton";
  //variable: Variable[];
  //annotationLength: number;
  //annotationCount: { counted: number; totalCount: number };
  //variableKey = 'variable';
  //unlinkKey = 'unlink';

  public formulaId = "";
  public formulaName = "";

  // This appears to be the last linked variable, not sure why we keep track of this
  // Multiple variables can be linked to different annotations or even the same annotation
  // TODO: DineshDanDiscuss remove?
  linkedVariable: TakeoffVariable;
  linkedVariableAnnotationValue: number;

  @Input() canLinkVariables: boolean;
  //@Input() showAddSubButtons: boolean = true;
  public showAddSubButtons: boolean = true;
  public showTakeoff2DButton = false;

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

  // It made sense to allow input of status when the takeoff calculator was simpler, maybe a refactor someday will make this useful again
  /*
  @Input("status") set status(newStatus: TakeoffCalculatorStatus) {
    if (newStatus !== this.currentStatus) {
      if (newStatus === TakeoffCalculatorStatus.Calculating) {
        //this.statusText = this.statusTextCalculating;
        this.quantityResultLogic.setValueDirect(0);
        //this.quantityResult.isPendingNumber = true;
      } else if (newStatus === TakeoffCalculatorStatus.Loading) {
        //this.statusText = this.statusTextLoading;
        this.quantityResultLogic.setValueDirect(0);
        //this.quantityResult.isPendingNumber = true;
      } //else {
        //this.statusText = this.statusTextNone;
        //this.quantityResult.isPendingNumber = false;
      //}
    }

    this.currentStatus = newStatus;
  }
  */

  resultUnit: string;

  // @Input("variablesList") set set_variablesList(variables: Variable[]) {
  //   this.setVariablesList(variables);
  // }

  setVariablesList(variables: Variable[]) {
    this.quantityResultLogic.value = "";
    this.variablesList = [];
    variables?.forEach((variable) => {
      let variableUnitTypeName = this.getVariableUnitTypeName(variable);
      let linkable = variableUnitTypeName == UnitTypeTypeName.Count || variableUnitTypeName == UnitTypeTypeName.Length || variableUnitTypeName == UnitTypeTypeName.Area;
      let takeoffVariable = new TakeoffVariable(variable, linkable);

      //this.prepareVariableLinkValue(variable, takeoffVariable);
      this.variablesList.push(takeoffVariable);
    });
  }

  // allow consumer of the takeoff calculator to push new values (including links) into the calculator
  @Input("variableValues") set setPassValuesList(variableValues: (VariableValue| PassValue)[]) {
    this.applyVariableValueChanges(variableValues);
  }
/*
  private prepareVariableLinkValue(variable: Variable, takeoffVariable: TakeoffVariable) {
    Object.keys(this.takeoffCalculatorEstimateItem.canvasLinks).forEach((key) => {
      let variableUnitTypeName = this.getVariableUnitTypeName(takeoffVariable);
      let variableName = key;
      // let parts = CanvasLink.decomposeKey(key);
      // let variableName = parts.variableName;
      // let passNumber = parts.passNumber;

      if (variable.name == variableName) {
        let canvasLink = this.takeoffCalculatorEstimateItem.canvasLinks[key];
        //takeoffVariable.linked = canvasLink.annotationId != null;

        if (this.selectedAnnotationGroup && this.canLinkVariable) {
          if (this.selectedAnnotationGroup.id === canvasLink.annotationId) {
            let annotationValue = this.getAnnotationValue(variableUnitTypeName);
            annotationValue = this.convertAnnotationValue(annotationValue, variableUnitTypeName, variable);

            takeoffVariable.textInputLogic.setValueDirect(annotationValue);
          } else {
            //takeoffVariable.linked = false;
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
*/
/*
  @Input("unlinkDetails") set setUnlinkDetails(unlinkDetails: {itemId: string, annotationGroupId: string}) {
    // if (unlinkDetails?.itemId) {
    //   let itemId = unlinkDetails.itemId;
    //   this.takeoffCalculatorService.clear(this.unlinkKey);

    //   let value = JSON.stringify({ unlinkItemId: itemId, deletedAnnotationGroupId: unlinkDetails.annotationGroupId });
    //   this.takeoffCalculatorService.store(this.unlinkKey, { value });
    // }
  }

  @Input("variableLinkStatus") set setVariableLinkStatus(canvasLinks: { [variableName: string]: CanvasLink }) {
    if (canvasLinks) {
      this.variablesList.forEach((variable) => {
        Object.values(canvasLinks).forEach((canvasLink) => {
          if (variable.variable.name == canvasLink.variableName) {
            //variable.linked = canvasLink.annotationId != null;
            this.linkedVariable = variable;
          }
        })
      });

      this.changeDetectionRef.detectChanges();
    }
  }
*/
  // It made sense to allow input of status when the takeoff calculator was simpler, maybe a refactor someday will make this useful again
  /*
  @Input("result") set set_resultValue(result: FormulaResult) {
      this.setResultValue(result)
  }
  */

  setResultValue(result: FormulaResult) {

    let value = 0;
    let unit = "";
    if (result) {
      value = result.value;
      unit = result.unit;
    }

    if (!isNaN(value)) {
      this.quantityResultLogic.setValueDirect(value);
    } else {
      this.quantityResultLogic.setValueDirect(0);
    }

    this.resultUnit = unit;
  }

  @Input("estimateItem") set set_estimateItem(estimateItem: EstimateItem) {
    const newItem = (estimateItem == undefined && this.takeoffCalculatorEstimateItem != undefined || estimateItem != undefined && this.takeoffCalculatorEstimateItem == undefined || this.takeoffCalculatorEstimateItem?.id != estimateItem?.id);
    if (this.showInputConsoleMessages)
      console.log("Recieved item.  New: " + newItem);

    if (newItem) {
      this.takeoffCalculatorState.clear();
      this.takeoffCalculatorEstimateItem = estimateItem;
      this.initialPassIndex = -1;

      this.setupTakeoffCalculatorOnEstmateItem(this.takeoffCalculatorEstimateItem);
    // } else {
    //   const passes = PassTable.loadPassesByNumber(estimateItem?.passesByNumber);
    //   this.passesLoaded(passes);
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

    this.passesLoaded(passesArray);
  }

  passesLoaded(passes: Pass[]) {
    if (passes.length && passes[0].type === PassType.Initial)
      this.passTable.passes = passes.slice(1);
    else
      this.passTable.passes = passes;

    //console.log("passesLoaded: " + JSON.stringify(passes));
    
    this.initializeTakeoffVariables(this.variablesList);

    this.numberOfPasses = passes.length;
    if (this.passPanelIsExpanded)
      this.numberOfOutOfSyncPasses = this.getNumberOfOutOfSyncPasses();

    // add a "new" pass at the end, this makes it easier to review passes.  This will not be saved off anywhere, it is just for UI
    this.passTable.createNewPass(PassType.New, "", this.takeoffCalculatorValues ?? [], new PassValue("", this.takeoffCalculatorState.result.unit, 0));
    
    // set ourself to the New Pass state
    if (this.initialPassIndex < 0)
      this.passTable.currentPassIndex = this.passTable.passes.length-1;
    else
      this.passTable.currentPassIndex = this.initialPassIndex;

    this.reviewPass.emit(this.passTable.currentPass.type === PassType.New ? undefined: this.passTable.currentPass);

    this.setupCalcControls();
    this.setupPassControls();
  } 

  @Input("selectedAnnotationGroup") set set_selectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
    this.setSelectedAnnotationGroup(selectedAnnotationGroup);
  }
  
  setSelectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    //this.setVariablesList(this.takeoffCalculatorState.variablesList);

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
  //assemblyMemberCalculationResults: FormulaResult[] = [];
  takeoffCalculatorValues: VariableValue[] = []; // keeps track of values generated from Takeoff calc locally

  showLinkButtons = false;

  isAHeaderRow = false;
  @Input() isAnEmptyRow = false;
  @Input() enableTakeoff2D: boolean;
  @Input() itemTitleVisible = false;
  @Output() onAdd = new EventEmitter<TakeoffCalculatorResult>();
  @Output() onSubtract = new EventEmitter<TakeoffCalculatorResult>();
  @Output() onReplacePass = new EventEmitter<TakeoffCalculatorResult>();
  @Output() onRemovePass = new EventEmitter<TakeoffCalculatorResult>();
  @Output() updatePass = new EventEmitter<Pass>();
  @Output() reviewPass = new EventEmitter<Pass>();
  @Output() onValueChanged = new EventEmitter();
  @Output() takeoff2DButtonClicked = new EventEmitter();
  // @Output() onLinkingVariable = new EventEmitter();
  // @Output() onVariableLink = new EventEmitter();
  @Output() isInvalidLink = new EventEmitter<boolean>();
  @Output() selectAnnotationGroup = new EventEmitter<string>()
  
  @ViewChild("variableField") variableField: ElementRef;
  @ViewChild("addSubtract") addSubtract: ElementRef;

  public currentStatus = TakeoffCalculatorStatus.None;
  public isActiveState = false;
  private focusHelper = new FocusHelper();
  //public statusText = "";
  //public statusTextNone = "";
  public statusTextLoading = "";
  public statusTextCalculating = "";

  // this is just some early playing around with passes
  public passTable = new PassTable();
  public disablePassPreviousButton = true;
  public disablePassNextButton = true;
  public showPassPreviousButton = true;
  public showPassNextButton = true;
  public showPassControls = true;
  public passNumberTemplateText = "";
  public passNewText = "";
  public passNumberLabel: string;
  public showReplaceRemoveButtons = false;
  public initialPassIndex = -1;
  public numberOfOutOfSyncPasses = 0;
  public numberOfPasses = 0;
  public passPanelIsExpanded = false;
  public passRemark: string = "";
  public showPassRemark = true; 
  public resultLabel: string;
  public calculationResultLabel: string;
  public enteredValueLabel: string;
  public quantityResultLabel: string;

  private translationLanguageChanged: TranslationLanguageChanged;
  private unsubscribe = new Subject();
  private formulaCalculationCompleteSubscription: Subscription;

  // not sure why we need this, but it probably should be translated
  public missingUnitPlaceholderText = " ";
  selectedAnnotationGroup: AnnotationGroup;
  annotationGroups: AnnotationGroup[];
  allUnits: UnitWithCode[];

  constructor(
    private translation: TranslocoService,
    private changeDetectionRef: ChangeDetectorRef,
    private readonly formulaRepository: FormulaRepository,
    private readonly assemblyFormulaRepository: AssemblyFormulaRepository,
    private formulaEngineService: FormulaEngineService,
    //public takeoffCalculatorService: TakeoffCalculatorService,
    public snackbarService: SnackbarService,
    public stateService: StateService,
    public readonly unitRepository: UnitRepository,
  ) {
    this.currentStatus = TakeoffCalculatorStatus.Loading;

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.unitRepository.getUnits().subscribe(results => {
      this.allUnits = results ?? [];
    });

    this.formulaEngineManager = new FormulaEngineManager(
      formulaRepository,
      assemblyFormulaRepository,
      formulaEngineService
    );

    // this.stateService.annotationLength$.pipe(takeUntil(this.unsubscribe)).subscribe((length) => {
    //   this.annotationLength = length;
    // });

    // this.stateService.annotationCount$.pipe(takeUntil(this.unsubscribe)).subscribe((count) => {
    //   this.annotationCount = count;
    // });

    this.stateService.annotationGroups$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
      this.showTakeoffVariableOutOfSyncLinks();
      this.numberOfOutOfSyncPasses = this.getNumberOfOutOfSyncPasses();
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

    this.formulaCalculationCompleteSubscription = this.takeoffCalculatorState.formulaCalculationComplete$.subscribe((change) => {
      if (this.formulaId === change.formulaId)
        this.setResultValue(this.takeoffCalculatorState.result);      
        this.currentStatus =  TakeoffCalculatorStatus.None;
    });


    this.languageChanged();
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

  // linkCommandIcon(takeoffVariable: TakeoffVariable): string {
  //   let icon = "";
  //   const selectedId = this.selectedAnnotationGroup?.id ?? "";
  //   if (takeoffVariable.annotationId) {
  //     if (takeoffVariable.annotationId === selectedId)
  //       icon = "link_remove";
  //     else {
  //       if ( ! selectedId)
  //         icon = "link"; // show LinkCommand
  //       else 
  //         icon = "link_add";
  //     }
  //   } 


  //   if (this.selectedAnnotationGroup) {
  //     if ( ! takeoffVariable.annotationId || takeoffVariable.annotationId !== this.selectedAnnotationGroup.id)
  //       icon = "link_add";
  //     else if (takeoffVariable.annotationId === this.selectedAnnotationGroup.id)
  //       icon = "link_remove";
  //     else if (takeoffVariable.annotationId && takeoffVariable.annotationId !== this.selectedAnnotationGroup.id)
  //       icon = "link";
  //   } else {

  //   }

  //     if (takeoffVariable.isLinkable) {
  //       if ( ! takeoffVariable.linked)
  //         icon = "link_add";
  //     else if (takeoffVariable.linked)
  //       icon = "link_remove"
  //     }
  //   }

  //   return icon;
  // }

  // onTakeoffVariableMoreMenu(key: string, variable: TakeoffVariable) {
  //   if ( ! this.canLinkVariables)
  //     return;

  //   if (key === "link") {
  //     let variableUnitTypeName: string = this.getVariableUnitTypeName(variable.variable);

  //     this.linkedVariableAnnotationValue = this.getAnnotationValue(variableUnitTypeName);
  //     this.linkedVariableAnnotationValue = this.convertAnnotationValue(this.linkedVariableAnnotationValue, variableUnitTypeName, variable.variable);

  //     if (this.linkedVariableAnnotationValue) {
  //       if (variable.textInputLogic.hasError) {
  //         return;
  //       }
  //       variable.annotationId = this.selectedAnnotationGroup.id;
  //       variable.drawingId = this.selectedAnnotationGroup.drawingId;
  //       variable.textInputLogic.setValueDirect(this.trimAnnotationValue(this.linkedVariableAnnotationValue));

  //       this.onChangeVariableValue(variable);
  //     } else {
  //       this.isInvalidLink.emit(true);
  //       return;
  //     }
  //   } else if (key === "unlink") {
  //     variable.annotationId = undefined;
  //     variable.drawingId = undefined;
  //     variable.textInputLogic.setValueDirect(0); //this.quantityResult.setValueDirect(0);
  //     this.onChangeVariableValue(variable); //this.onLinkingVariable.emit(true);
  //   } else if (key === "select") {
  //     if (variable.annotationId)
  //       this.stateService.setSelectedAnnotations(variable.annotationId, []);
  //   }
  // }

  // takeoffVariableMoreMenuItems(takeoffVariable: TakeoffVariable): DropdownItem[] {
  //   const moreMenuItems: DropdownItem[] = [];
  //   const selectedId = this.selectedAnnotationGroup?.id ?? "";

  //   if (takeoffVariable.annotationId) {
  //     moreMenuItems.push(new DropdownItem("Unlink", "unlink"));
  //   }

  //   if (selectedId) {
  //     const unitTypeName = this.getVariableUnitTypeName(takeoffVariable.variable)

  //     if (this.selectedAnnotationGroupHasLength && unitTypeName === UnitTypeTypeName.Length ||
  //         this.selectedAnnotationGroupHasArea && unitTypeName === UnitTypeTypeName.Area ||
  //         this.selectedAnnotationGroupHasCount && unitTypeName === UnitTypeTypeName.Count) {
  //       moreMenuItems.push(new DropdownItem("Link", "link"));
  //     }
  //   }

  //   if (takeoffVariable.annotationId && takeoffVariable.annotationId != selectedId) {
  //     moreMenuItems.push(new DropdownItem("Select Linked Annotation", "select"));
  //   }

  //   return moreMenuItems;
  // } 

  // takeoffVariableMoreMenuDisabled(takeoffVariable: TakeoffVariable): boolean {
  //   return false;
  // }

  // linkCommandIcon(takeoffVariable: TakeoffVariable): string {
  //   let icon = "";
  //   const selectedId = this.selectedAnnotationGroup?.id ?? "";
  //   if (takeoffVariable.annotationId) {
  //     if (takeoffVariable.annotationId === selectedId)
  //       icon = "link_remove";
  //     else {
  //       if ( ! selectedId)
  //         icon = "link"; // show LinkCommand
  //       else 
  //         icon = "link_add";
  //     }
  //   } 


  //   if (this.selectedAnnotationGroup) {
  //     if ( ! takeoffVariable.annotationId || takeoffVariable.annotationId !== this.selectedAnnotationGroup.id)
  //       icon = "link_add";
  //     else if (takeoffVariable.annotationId === this.selectedAnnotationGroup.id)
  //       icon = "link_remove";
  //     else if (takeoffVariable.annotationId && takeoffVariable.annotationId !== this.selectedAnnotationGroup.id)
  //       icon = "link";
  //   } else {

  //   }

  //     if (takeoffVariable.isLinkable) {
  //       if ( ! takeoffVariable.linked)
  //         icon = "link_add";
  //     else if (takeoffVariable.linked)
  //       icon = "link_remove"
  //     }
  //   }

  //   return icon;
  // }

  showTakeoffVariableOutOfSyncLinks() {
    const pass = this.passTable.currentPass;
    if (pass && pass.values) {
      pass.values.forEach(pv => {
        const takeoffVariable = this.variablesList.firstOrDefault(tv => tv.variable.name == pv.name);
        if (takeoffVariable) {
          takeoffVariable.linkedIcon = TakeoffVariable.linkedIcon;

          if (takeoffVariable.textInputLogic.errorCode === this.linkedValueDifferentErrorCode)
            takeoffVariable.textInputLogic.errorCode = "";

          if (pv.annotationId) {
            const annotation = this.annotationGroups.firstOrDefault(ag => ag.id === pv.annotationId);
            if ( ! annotation)
              takeoffVariable.linkedIcon = TakeoffVariable.linkBrokenIcon;
            else {
              const value = this.getAnnotationValueByUnit(annotation, pv.unit);
              if (value == undefined ||  ! this.isNearlyEqual(value, pv.value)) {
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
    this.passTable.passes.forEach(pass => {
      const outOfSync = pass.values.any(pv => {
        if (pv.annotationId) {
          const annotation = this.annotationGroups.firstOrDefault(ag => ag.id === pv.annotationId);
          if (annotation) {
            const value = this.getAnnotationValueByUnit(annotation, pv.unit);
            if (value == undefined ||  ! this.isNearlyEqual(value, pv.value)) {
              return true;
            }
          }
        }
        
        return false;
      });

      if (outOfSync)
        ++numberOf;
    });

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
    this.passNumberTemplateText = this.translation.translate("passes.passNumberTitle");
    this.passNewText = this.translation.translate("passes.passNewTitle");
  
    this.calculationResultLabel = this.translation.translate("takeoffCalculator.quantityResult");
    this.enteredValueLabel = this.translation.translate("passes.enteredValueLabel");
    this.quantityResultLabel = this.calculationResultLabel;

    this.loadStatusLabels();
    this.quantityResultLogic.localeChanged();

    this.variablesList?.forEach((variable) => {
      variable.textInputLogic.localeChanged();
    });
  }

  ngOnInit() {
    this.showTakeoff2DButton = this.enableTakeoff2D;
    this.updateShowLinkButtons();
    
    if (this.currentStatus === TakeoffCalculatorStatus.Loading)
      this.currentStatus = TakeoffCalculatorStatus.None;

  /* moved this to EcuiTakeoffCalculatorComponent
    this.takeoffCalculatorService.changes$.subscribe((change) => {
      if (change)
        this.processTakeoffCalculatorServiceChange(change.key, change.value);
    });
  */
  }

  ngOnChanges(changes: SimpleChanges) {
    const propName = "errorMessage";
    if (changes[propName] && changes[propName].currentValue) {
      this.takeoffCalculatorState.setErrorMessage(changes[propName].currentValue);
    }
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    if (this.formulaCalculationCompleteSubscription)
      this.formulaCalculationCompleteSubscription.unsubscribe();
  }

  updateShowLinkButtons() {
    this.showLinkButtons = this.canLinkVariables;
    if ( ! this.showLinkButtons && this.variablesList) {
      this.showLinkButtons = this.variablesList.any(takeoffVariable =>  { return !!takeoffVariable.annotationId; });
    }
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

  get isLoading(): boolean {
    return this.currentStatus === TakeoffCalculatorStatus.Loading || this.takeoffCalculatorState.status === TakeoffCalculatorStatus.Loading;
  }

  get disabledAddSubtract(): boolean {
    let isDisabled = false;
    let isDisablingError =
      this.variablesList.any(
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
    // while the user is changeing text, blank out the result
    this.quantityResultLogic.setValueDirect(0);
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
          const choice = variable.variable.choices.firstOrDefault(c => c.code == value);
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
      const pass = this.passTable.currentPass;
      if (pass.type == PassType.New) {
        const passValue = pass.values.firstOrDefault(pv => pv.name === variableName);
        if (passValue) {
          passValue.value = value;
          passValue.valueName = valueName;
          passValue.drawingId = drawingId;
          passValue.annotationId = annotationId;
        }
      }

      this.isTakeoffCalcValueChanged = true;
    }
    if (this.isTakeoffCalcValueChanged && !otherFieldsHasError) {
      this.quantityResultLogic.setValueDirect(0);
      this.calculateQuantityResult(this.takeoffCalculatorValues);
    }
  }

  updateCalculatorValueChange(values: VariableValue[], variables: Variable[], name: string, value: number, valueName: string, drawingId: string, annotationId: string): boolean {
    let changed = false;
    const existingValue = values.firstOrDefault((v) => v.name === name);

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
      const variable = variables.firstOrDefault((v) => v.name === name);
      if (variable) {
        values.push(new VariableValue(variable.name, value, variable.unit, valueName, drawingId, annotationId));
        changed = true;
      }
    }
    return changed;
  }
/*
  onAddClicked() {
*/
  onAddOrSubtractClicked(subtract: boolean) {
    if (!this.calculationNotComplete) {
      const result = new FormulaResult(this.takeoffCalculatorEstimateItem.id, "", this.quantityResultLogic.floatingPointValue, this.resultUnit);
      const values = this.takeoffCalculatorValues.map(tcv => new VariableValue(tcv.name, tcv.value, tcv.unit, tcv.valueName, tcv.drawingId, tcv.annotationId));
      const memberResults = this.takeoffCalculatorState.assemblyMemberCalculationResults.map(r => new FormulaResult(r.id, r.name, r.value, r.unit));
      const valuesAndResults: TakeoffCalculatorResult = { passNumber: 0, passRemark: this.passRemark, values: values, results: [result, ...memberResults] };
      const snackBarMessageKey = subtract ? "passes.subtractPassSnackbar" : "passes.addPassSnackbar";
      const valueTrimmed = Number(this.quantityResultLogic.floatingPointValue.toFixed(3));
      const snackBarMessageArg = FormatParse.getFormattedNumberText(valueTrimmed, "") + " " + this.resultUnit;

      this.initialPassIndex = -1;

      if (subtract) {
        this.onSubtract.emit(valuesAndResults);
      } else {
        this.onAdd.emit(valuesAndResults);
      }

      if (this.snackbarService) {
        const message = this.translation.translate(snackBarMessageKey).replace("[[value]]", snackBarMessageArg);
        this.snackbarService.show("takeoffCalc", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
      }

      this.initializeTakeoffVariables(this.variablesList);
      
      this.quantityResultLogic.setValueDirect(0);
      this.passRemark = "";
      this.passRemarkLogic.setValueDirect(this.passRemark);
    }
    //else {
    // TODO: some sort of error state?
    //}
  }

  onAddClicked() {
    this.onAddOrSubtractClicked(false);
  }

  onSubtractClicked() {
    this.onAddOrSubtractClicked(true);
  }

  onReplaceClicked() {
    if (!this.calculationNotComplete) {
      const passNumber = this.passTable.currentPass.passNumber;
      const result = new FormulaResult(this.takeoffCalculatorEstimateItem.id, "", this.quantityResultLogic.floatingPointValue, this.resultUnit);
      const valuesAndResults: TakeoffCalculatorResult = { passNumber: passNumber, passRemark: this.passRemark, values: this.takeoffCalculatorValues, results: [result, ...this.takeoffCalculatorState.assemblyMemberCalculationResults] };

      this.initialPassIndex = this.passTable.currentPassIndex;

      this.onReplacePass.emit(valuesAndResults);

      if (this.snackbarService) {
        const message = this.translation.translate("passes.replacePassSnackbar").replace("[[value]]", passNumber.toString());
        this.snackbarService.show("takeoffCalc", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
      }

    }
    //else {
    // TODO: some sort of error state?
    //}
  }

  onRemoveClicked() {
    if (!this.calculationNotComplete) {
      const passNumber = this.passTable.currentPass.passNumber;
      const valuesAndResults: TakeoffCalculatorResult = { passNumber: passNumber, passRemark: this.passRemark, values: undefined, results: [] };

      this.initialPassIndex = this.passTable.currentPassIndex;

      this.onRemovePass.emit(valuesAndResults);

      if (this.snackbarService) {
        const message = this.translation.translate("passes.removePassSnackbar").replace("[[value]]", passNumber.toString());
        this.snackbarService.show("takeoffCalc", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
      }
    }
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

  onFocusVariable(variable: TakeoffVariable) {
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
    if (estimateItem && !(estimateItem.isAssemblyHeader || estimateItem.isNormalItem)) 
      estimateItem = undefined;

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
              this.formulaId = formula.id;
              this.formulaName = formula.name;
              this.takeoffCalculatorState.autoFormulaLoaded = formula.formulaMetaData?.isAutoFormula ?? false;
              this.takeoffCalculatorState.formulaLoaded(formula);
              if (formula.variables)
                this.takeoffCalculatorValues = formula.variables.map(
                  (v) => Variable.toVariableValue(v)
                );

              this.setVariablesList(this.takeoffCalculatorState.variablesList);

              this.passesLoaded(PassTable.loadPassesByNumber(estimateItem?.passesByNumber));
  
              let lastPass = this.passTable.passes.last();
              if (lastPass.type === PassType.New) {
                lastPass.values = this.takeoffCalculatorValues ?? [];
                lastPass.result = new PassValue("", this.resultUnit, 0);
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
              this.formulaId = "";
              this.formulaName = "";              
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
      this.passesLoaded([]);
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
      this.currentStatus = TakeoffCalculatorStatus.Calculating;
      this.takeoffCalculatorState.clearErrorMessage();
      this.takeoffCalculatorState.status = TakeoffCalculatorStatus.Loading;
      this.getFormulasFromRepository(this.takeoffCalculatorEstimateItem).subscribe(
        (formulas) => {
          this.checkAndCalculateQuantityResult(formulas, values);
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

  checkAndCalculateQuantityResult(formulas: Formula[], values: VariableValue[]) {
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

  public getDrawingAreaUnit(): string {
    // Since we only support imperial, we always have only 'sqft' from canvas.
    return "sqft";
  }

  public getDrawingLengthUnit(): string {
    // Since we only support imperial, we always have only 'ft' from canvas.
    return "ft";
  }

  trimAnnotationValue(value: number) {
    // TODO: revisit this to comntrol rounding better
    return Number(value.toFixed(3));
  }

  // onLinkButtonClick(variable: TakeoffVariable) {
  //   if (this.canLinkVariables) {
  //     let linkedSelectedAnnotation = this.selectedAnnotationGroup.annotations.find(a => a.takeoffId !== null);
      
  //     if (!variable.linked) {
  //       this.linkedVariable = variable;
  //       let variableUnitTypeName: string = this.getVariableUnitTypeName(variable.variable);

  //       this.linkedVariableAnnotationValue = this.getAnnotationValue(variableUnitTypeName);
  //       this.linkedVariableAnnotationValue = this.convertAnnotationValue(this.linkedVariableAnnotationValue, variableUnitTypeName, variable.variable);

  //       if (this.linkedVariableAnnotationValue) {
  //         if (variable.textInputLogic.hasError) {
  //           return;
  //         }
  //         variable.annotationId = this.selectedAnnotationGroup.id;
  //         variable.drawingId = this.selectedAnnotationGroup.drawingId;
  //         variable.textInputLogic.setValueDirect(this.trimAnnotationValue(this.linkedVariableAnnotationValue));

  //         // if (linkedSelectedAnnotation?.takeoffId) {
  //         //   this.takeoffCalculatorEstimateItem.takeoffId = linkedSelectedAnnotation.takeoffId;
  //         // } 
  //         //
  //         // this.stateService.linkAnnotationGroup(
  //         //   this.selectedAnnotationGroup.id,
  //         //   this.takeoffCalculatorEstimateItem.takeoffId
  //         // );
  //         this.onChangeVariableValue(variable); //this.onLinkingVariable.emit(true);
  //       } else {
  //         this.isInvalidLink.emit(true);
  //         return;
  //       }
  //     } else {
  //       //variable.linked = false;
  //       variable.annotationId = undefined;
  //       variable.drawingId = undefined;
  //       variable.textInputLogic.setValueDirect(0); //this.quantityResult.setValueDirect(0);
  //       this.onChangeVariableValue(variable); //this.onLinkingVariable.emit(true);
  //     }

  //     // this.takeoffCalculatorService.clear(this.variableKey);

  //     // let value = JSON.stringify({ variable, takeoffId: this.takeoffCalculatorEstimateItem.takeoffId });
  //     // this.takeoffCalculatorService.store(this.variableKey, { value });
  //   }
  // }

  onLinkButtonClick(variable: TakeoffVariable) {
    if (this.canLinkVariables && this.selectedAnnotationGroup) {
      //let linkedSelectedAnnotation = this.selectedAnnotationGroup.annotations.find(a => a.takeoffId !== null);
      
      let variableUnitTypeName: string = this.getVariableUnitTypeName(variable.variable);

      this.linkedVariableAnnotationValue = this.getAnnotationValueByUnit(this.selectedAnnotationGroup, variable.variable.unit);
      //this.linkedVariableAnnotationValue = this.convertAnnotationValue(this.linkedVariableAnnotationValue, variableUnitTypeName, variable.variable);

      if (this.linkedVariableAnnotationValue) {
        if (variable.textInputLogic.hasError) {
          return;
        }
        variable.annotationId = this.selectedAnnotationGroup.id;
        variable.drawingId = this.selectedAnnotationGroup.drawingId;
        variable.textInputLogic.setValueDirect(this.trimAnnotationValue(this.linkedVariableAnnotationValue));

        // if (linkedSelectedAnnotation?.takeoffId) {
        //   this.takeoffCalculatorEstimateItem.takeoffId = linkedSelectedAnnotation.takeoffId;
        // } 
        //
        // this.stateService.linkAnnotationGroup(
        //   this.selectedAnnotationGroup.id,
        //   this.takeoffCalculatorEstimateItem.takeoffId
        // );
        this.onChangeVariableValue(variable); //this.onLinkingVariable.emit(true);
      } else {
        this.isInvalidLink.emit(true);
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
      }
  }

  onShowLinkButtonClick(variable: TakeoffVariable) {
    if (variable.annotationId) {
      //this.stateService.setSelectedAnnotations(variable.annotationId, [])
      this.selectAnnotationGroup.emit(variable.annotationId);
    }
  }

  private getVariableUnitTypeName(variable: Variable): string {
    let variableUnitTypeName: string = UnitTypeTypeName.Count;
    if (this.allUnits) {
      const variableUnit = this.allUnits.firstOrDefault((unit) => unit.code === variable.unit);

      if (variableUnit) {
        variableUnitTypeName = variableUnit.unitTypeDisplayName;
      }
    }

    // TODO: DineshDanDiscuss - not sure what this was for:
    // if (variable.name == UnitTypeTypeName.Number) {
    //   variableUnitTypeName = UnitTypeTypeName.Count;
    // }
    //
    // TODO: DineshDanDiscuss - not sure what this was for:
    // if (!variable.name) {
    //   variable.name = variableUnitTypeName;
    // }
    
    return variableUnitTypeName;
  }
  getAnnotationValueByUnit(annotationGroup: AnnotationGroup, unit: string): number {
    let value: number;
    if (this.allUnits) {
      const unitByCode = this.allUnits.firstOrDefault(unitByCode => unitByCode.code === unit);
      if (unitByCode)
        value = this.getAnnotationValueByUnitTypeName(annotationGroup, unit, unitByCode.unitTypeDisplayName);
    }

    return value;
  }

  getAnnotationValueByUnitTypeName(annotationGroup: AnnotationGroup, unit: string, unitTypeDisplayName: string): number {
    let value: number;
    if (unit && unitTypeDisplayName) {
      if (unitTypeDisplayName === UnitTypeTypeName.Length) {
        const length = this.stateService.getAnnotationGroupLength(annotationGroup);
        if (length != undefined)
          value = this.unitRepository.doUnitConversion(length, this.getDrawingLengthUnit(), unit); 
      } else if (unitTypeDisplayName === UnitTypeTypeName.Area) {
        const area = this.stateService.getAnnotationGroupArea(annotationGroup);
        if (area)
          value = this.unitRepository.doUnitConversion(area, this.getDrawingAreaUnit(), unit); 
      } else if (unitTypeDisplayName === UnitTypeTypeName.Count) {
        const count = this.stateService.getAnnotationGroupCount(annotationGroup);
        if (count != undefined)
          value = this.unitRepository.doUnitConversion(count, "each", unit); 
      }
    }

    return value;
  }

  convertValue(value: number, unitFrom: string, unitTo: string): number {
    if (unitFrom != unitTo)
      value = this.unitRepository.doUnitConversion(value, unitFrom, unitTo);

    return value;
  }

/*
  getAnnotationValue(variableUnitTypeName: string): number {
    if (variableUnitTypeName === UnitTypeTypeName.Length) {
      if (this.annotationLength) {
        return this.annotationLength;
      } else if (this.selectedAnnotationGroup.annotations[0].length && !this.annotationCount) {
        return this.selectedAnnotationGroup.annotations[0].length ?? 0;
      }
    }

    if (this.annotationCount && variableUnitTypeName === UnitTypeTypeName.Count) {
      return this.annotationCount.counted;
    }

    if (variableUnitTypeName === UnitTypeTypeName.Area) {
      if (this.selectedAnnotationGroup.annotations[0].area && !this.annotationCount) {
        return this.selectedAnnotationGroup.annotations[0].area ?? 0;
      }
    }

    return undefined;
  }
*/  
/*
  private convertAnnotationValue(annotationValue: number, variableUnitTypeName: string, variable: Variable): number {
    if (variableUnitTypeName === UnitTypeTypeName.Area || variableUnitTypeName === UnitTypeTypeName.Length) {
      const fromUnit = variableUnitTypeName === UnitTypeTypeName.Area ? this.getDrawingAreaUnit() : this.getDrawingLengthUnit();
  
      annotationValue = this.unitRepository.doUnitConversion(annotationValue, fromUnit, variable.unit);
    }

    return annotationValue;
  }
*/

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
      pass.result.value = this.takeoffCalculatorState.result.value;

    this.passTable.currentPassIndex += (next ? 1 : -1);
    this.changedCurrentPass();
  }

  changedCurrentPass() {
    const pass = this.passTable.currentPass;
    this.reviewPass.emit(pass.type === PassType.New ? undefined: pass);
    // if (pass.type === PassType.New)
    //   this.reviewPass.emit(new ReviewPass(this.takeoffCalculatorEstimateItem.id, 0));
    // else
    //   this.reviewPass.emit(new ReviewPass(this.takeoffCalculatorEstimateItem.id, pass.passNumber));

    this.setupCalcControls();
    this.setupPassControls();
    this.showAddSubButtons = pass.type === PassType.New;
    this.showTakeoff2DButton = pass.type === PassType.New && this.enableTakeoff2D;      
    pass.values.forEach(passValue => {
      const tcv = this.takeoffCalculatorValues.firstOrDefault(tcv => tcv.name === passValue.name);
      const tv = this.variablesList.firstOrDefault(tv => tv.variable.name === passValue.name);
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
    
    this.quantityResultLogic.setValueDirect(this.convertValue(pass.result.value, pass.result.unit, this.resultUnit));
    this.passRemarkLogic.setValueDirect(pass.remark);

    this.showTakeoffVariableOutOfSyncLinks();
  }  

  setupCalcControls() {
    let pass = this.passTable.currentPass;

    this.quantityResultLabel = pass.type === PassType.Edit ? this.enteredValueLabel : this.calculationResultLabel;
    this.showAddSubButtons = pass.type === PassType.New;
    this.showTakeoff2DButton = pass.type === PassType.New && this.enableTakeoff2D;      
    pass.values.forEach(passValue => {
      const tv = this.variablesList.firstOrDefault(tv => tv.variable.name === passValue.name);
      if ( ! tv)
        console.log("setupCalcControls no matching TakeoffVariable for: '" + passValue.name + "' on pass '" + pass.passNumber + '"');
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

  /* moved this to EcuiTakeoffCalculatorComponent
  public processTakeoffCalculatorServiceChange(key: string, value: any) {
    if (key === TakeoffQuantityResultKey.AnnotationsChanged) {
      if (value) {
        let result: {takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]};
        if (typeof value === "string")
            result = JSON.parse(value) as {takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]};
        else
            result = value;

        this.annotationsChanged(result.takeoffId, result.annotationsBefore, result.annotationsAfter);
      }
    }
  }

  // figure out if one or more annotations were added or deleted and react appropriately
  public annotationsChanged(takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]) {
    if (annotationsBefore.length !== 0 || annotationsAfter.length !== 0) {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [];

      // find annotations that are in the before list but not in the after list
      annotationsBefore.forEach(before => {
        if ( ! annotationsAfter.includes(before)) {
          unlinkTakeoffIds.push({ takeoffId: takeoffId, groupId: before});
        }
      });

      if (unlinkTakeoffIds.length)
        this.stateService.unlinkTakeoffs(unlinkTakeoffIds);    

      // find annotations that are in the after list but not in the before list
      annotationsAfter.forEach(after => {
        if ( ! annotationsBefore.includes(after)) {
          this.stateService.linkAnnotationGroup(after, takeoffId);
        }
      });
    }
  }
  */

  // TODO: test and improve
  applyVariableValueChanges(variableValues: (VariableValue| PassValue)[]) {
    let numberOfChanges = 0;
    if (variableValues) {
      variableValues?.forEach((variableValue) => {
        let takeoffVariable = this.variablesList.firstOrDefault(tv => tv.variable.name === variableValue.name);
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
      let recalc = true;
      this.takeoffCalculatorValues = [];
      takeoffVariables.forEach(tv => { 
        tv.textInputLogic.setValueDirect(tv.variable.initialValue ?? 0); 
        tv.drawingId = undefined; 
        tv.annotationId = undefined;
        this.takeoffCalculatorValues.push(Variable.toVariableValue(tv.variable));
      });

      if (recalc) {
        this.isTakeoffCalcValueChanged = true;
        this.calculateQuantityResult(this.takeoffCalculatorValues);
      }
    }
  }

 
  get numberOfPassesTitle(): string {
    return this.translation.translate("passes.numberOfPassesTitle").replace("[[value]]", this.numberOfPasses.toString());
  }

  get numberOfOutOfSyncPassesTitle(): string {
    return this.translation.translate("passes.numberOfOutofSyncPassesTitle").replace("[[value]]", this.numberOfOutOfSyncPasses.toString());
  } 

  get currentPassTitle(): string {
    return this.translation.translate("passes.currentPassTitle").replace("[[value]]", this.passNumberLabel);
  } 

  get passesHeaderTitle(): string {
    return this.translation.translate("passes.header").replace("[[value]]", this.passNumberLabel);
  } 


  passPanelExpancCollapeClicked() {
    this.passPanelIsExpanded = !this.passPanelIsExpanded;
    if ( ! this.passPanelIsExpanded) {
      this.passTable.currentPassIndex = this.passTable.passes.length-1;
      this.changedCurrentPass();
    } else {
      this.numberOfOutOfSyncPasses = this.getNumberOfOutOfSyncPasses();      
    }
  }

}

export class TakeoffCalculatorResult {
  passNumber: number;
  passRemark: string;
  values: VariableValue[];
  results: FormulaResult[]; // an array in case this is an assembly

  constructor() {
    this.values = [];
    this.results = [];
  }
}

export enum TakeoffCalculatorMessageKey {
  Add = "takeoffCalculator.add",
  Subtract = "takeoffCalculator.subtract",
  UpdatePass = "takeoffCalculator.updatePass",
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
          if ( ! change.annotationsAfter.includes(before)) {
            unlinkTakeoffIds.push({ takeoffId: change.takeoffId, groupId: before});
          }
        });
  
        // find annotations that are in the after list but not in the before list
        change.annotationsAfter.forEach(after => {
          if ( ! change.annotationsBefore.includes(after)) {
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
 
  // static getAnnotationGroupLength(annotationGroup: AnnotationGroup, annotationQuantityProcessor: AnnotationQuantityProcessor): number {
  //   let result: number;
  //   const groupType = annotationGroup?.annotations[0].groupType;
  //   const { GROUP_TYPE } = AnnotationsConstants;
    
  //   if (groupType === GROUP_TYPE.dimensionLine || groupType === GROUP_TYPE.connectedLine) {
  //     const qtys = annotationQuantityProcessor.getGroupQuantities(annotationGroup);
  //     result = qtys.countedLength;
  //   } else {
  //     const annotationArea = annotationGroup.annotations.firstOrDefault(a => a.area && a.area !== 0);
  //     if (annotationArea)
  //       result = annotationArea.length ?? 0;      
  //   }

  //   return result;
  // }

  // static getAnnotationGroupCount(annotationGroup: AnnotationGroup, annotationQuantityProcessor: AnnotationQuantityProcessor, annotationObjectInfo: AnnotationObjectInfo): number {
  //   let result: number;
    
  //   if (annotationObjectInfo.isCountable(annotationGroup?.annotations[0])) {
  //     const qtys = annotationQuantityProcessor.getGroupQuantities(annotationGroup);
  //     result = qtys.countedCount;
  //   }

  //   return result;
  // }

  // static getAnnotationGroupArea(annotationGroup: AnnotationGroup, annotationQuantityProcessor: AnnotationQuantityProcessor, annotationObjectInfo: AnnotationObjectInfo): number {
  //   let result: number;
    
  //   if (annotationObjectInfo.isCountable(annotationGroup?.annotations[0])) {
  //     const qtys = annotationQuantityProcessor.getGroupQuantities(annotationGroup);
  //     result = qtys.countedCount;
  //   }

  //   return result;
  // }

}