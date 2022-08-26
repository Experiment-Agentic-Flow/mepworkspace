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
import { FormulaResult, Variable } from '@hcworkspace/ecui/twine-persist';
import { TakeoffVariable } from './takeoffVariable';
import { TextInputLogicMode, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';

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
  //variableListTextInputLogics : TextInputLogic[];
  closeButtonId = "closeButton";
  variable: Variable[];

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
      this.variablesList.push(new TakeoffVariable(variable));
    });
    // this.variablesList?.forEach((item, index)=>{
    //   this.variableListTextInputLogics = [];
    //   this.variableListTextInputLogics[index] = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    //   console.log(this.variableListTextInputLogics);
    // })
  }
  @Input("result") set setResultValue(result: FormulaResult) {
    let value = 0;
    let unit = "";
    if (result) {
      value = result.value;
      unit = result.unit;
    }

    if(!isNaN(value)) {
      this.quantityResult.setValueDirect(value);
    } else {
      this.quantityResult.setValueDirect(0);
    }
    
    this.formulaUnit = unit;
  }

  @Input() errorMessage: string;
  @Input() warningMessage: string;
  @Input() formulaNotFound = false;
  @Input() isAHeaderRow = false;
  @Input() isAnEmptyRow = false;
  @Input() enable2DTakeOff: boolean;
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onAdd = new EventEmitter();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onSubtract = new EventEmitter();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onValueChanged = new EventEmitter();
  @Output() twoDTakeoffButtonClicked = new EventEmitter();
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

  // not sure why we need this, but it probably should be translated
  public missingUnitPlaceholderText = "Unit";


  constructor(private translation: TranslocoService, private changeDetectionRef: ChangeDetectorRef) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadStatusLabels();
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
      this.errorMessage = changes[propName].currentValue;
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
      ) || this.errorMessage
    )
      isDisabled = true;

    return isDisabled;
  }

  onChangeVariableValue(variable: TakeoffVariable) {
    if (!variable.textInputLogic.hasError) {
      variable.validateValue();
      if (variable.textInputLogic.errorCode === "" || variable.textInputLogic.errorCode === "valueBelowMinError"
          // errorCode is never undefined
        || variable.textInputLogic.errorCode === "valueAboveMaxError") {
        this.onValueChange(variable.variable.name, variable.textInputLogic.floatingPointValue, this.validateOtherFieldsErrorState());
      }
    }
  }

  validateOtherFieldsErrorState(): boolean {
    let isError: boolean;
    // Validate other fileds error state
    for (let i = 0; i < this.variablesList.length; i++) {
      if (this.variablesList[i].textInputLogic.errorCode !== "" && this.variablesList[i].textInputLogic.errorCode !== "valueBelowMinError"
        // errorCode is never undefined
        && this.variablesList[i].textInputLogic.errorCode != "valueAboveMaxError") {
        isError = true;
        break;
      } else isError = false;
    }
    return isError;
  }

  onValueChange(variableName: string, value: string | number, otherFieldsHasError: boolean) {
    this.onValueChanged.emit({ name: variableName, value: value, otherFieldsHasError: otherFieldsHasError });
  }

  onAddClicked() {
    if (!this.calculationNotComplete)
      this.onAdd.emit(this.quantityResult.floatingPointValue);
    //else {
      // TODO: some sort of error state?
    //}
  }

  onSubtractClicked() {
    if (!this.calculationNotComplete)
      this.onSubtract.emit(this.quantityResult.floatingPointValue);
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

  on2DTakeoffClicked(){
    this.twoDTakeoffButtonClicked.emit(this.variable);
  }
}
