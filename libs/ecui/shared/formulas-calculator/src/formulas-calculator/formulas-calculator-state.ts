import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';

import { Formula, FormulaResult, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { ErrorMessageUtils, TwineException } from '@hcworkspace/ecui/utils-common';

export enum FormulasCalculatorStatus {
  None = 'none',
  Loading = 'loading',
  Calculating = 'calculating',
}

export class FormulasCalculatorState {
  public readonly messageSeparator = '\r\n\r\n';

  public formulaResult: FormulaResult = new FormulaResult();
  public formulaUnit = '';
  public status = FormulasCalculatorStatus.None;

  public errorArgs: string[] | undefined;
  public formulaNotFound = false;

  private itemDescription = '';
  private itemUnit = '';

  private primaryErrorMessage = '';
  private primaryWarningMessage = '';

  public readonly formulaCalculationCompleteSubject = new Subject<{ formulaId: string }>();
  public readonly formulaCalculationComplete$ = this.formulaCalculationCompleteSubject.asObservable();

  constructor(
    private readonly translation: TranslocoService,
    private readonly formulaEngineManager: FormulaEngineManager,
    private readonly canConvertUnits: (unit1: string, unit2: string) => boolean
  ) {}

  static getErrorMessageFromHttpErrorResponse(translation: TranslocoService, error: HttpErrorResponse): string {
    const status = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(translation, error);
    if (status) {
      const errorMessage = translation.translate('errorMessageForServiceFailures.errorFormulaService');
      return errorMessage + ': ' + status;
    }

    return error.message;
  }

  clear(): void {
    this.formulaResult = new FormulaResult();
    this.clearErrorMessage();
    this.status = FormulasCalculatorStatus.None;
    this.errorArgs = undefined;
    this.formulaNotFound = false;
  }

  prepareForLoad(itemDescription: string, itemUnit: string): void {
    this.itemDescription = itemDescription ?? '';
    this.itemUnit = itemUnit ?? '';
    this.formulaUnit = '';
    this.status = FormulasCalculatorStatus.None;
    this.formulaNotFound = false;
    this.errorArgs = undefined;
    this.primaryErrorMessage = '';
    this.primaryWarningMessage = '';
  }

  formulaLoaded(formula: Formula): void {
    try {
      this.formulaUnit = formula.unit;
      this.formulaResult = new FormulaResult(formula.id, formula.name, 0, formula.unit);
      this.status = FormulasCalculatorStatus.None;

      // Unit mismatch is not surfaced in the dedicated formula test calculator.
      // Keeping the computation path here avoids surprises if it becomes needed later.
      void this.canConvertUnits(this.formulaUnit, this.itemUnit);

      this.primaryErrorMessage = '';
      this.primaryWarningMessage = '';
      this.formulaResult.value = 0;
    } catch (error) {
      TwineException.logException(error);
    }
  }

  private translate(key: string): string {
    return this.translation.translate('takeoffCalculator.' + key);
  }

  private appendToMessage(message: string, append: string): string {
    if (message) {
      message += this.messageSeparator;
    }

    message += append;
    return message;
  }

  get warningMessage(): string {
    let warningMessage = '';

    if (this.formulaNotFound) {
      const message = this.translate('memberItemDeleted');
      warningMessage = this.appendToMessage(warningMessage, message.replace('[[0]]', this.errorArgs?.join(', ') ?? ''));
    }

    if (this.primaryWarningMessage) {
      warningMessage = this.appendToMessage(warningMessage, this.primaryWarningMessage);
    }

    return warningMessage;
  }

  get errorMessage(): string {
    return this.primaryErrorMessage ?? '';
  }

  setErrorMessage(text: string): void {
    this.primaryErrorMessage = text ?? '';
  }

  clearErrorMessage(): void {
    this.primaryErrorMessage = '';
  }

  calculateQuantityResultSingle(
    formula: Formula,
    values: VariableValue[],
    getUnitByKey: (unit: string) => UnitWithCode
  ): void {
    try {
      if (!formula) {
        TwineException.logException({});
        this.status = FormulasCalculatorStatus.None;
        return;
      }

      if (!formula.formulaDefinition) {
        const result = this.formulaEngineManager.emptyFormulaEvaluateResult(formula);
        this.formulaResult = new FormulaResult(
          formula.id,
          formula.name,
          result.resultVariableValue.value ?? 0,
          result.resultVariableValue.unit ?? ''
        );
        this.formulaCalculationCompleteSubject.next({ formulaId: formula.id });
        return;
      }

      this.status = FormulasCalculatorStatus.Calculating;
      this.primaryErrorMessage = '';
      this.primaryWarningMessage = '';

      this.formulaEngineManager.evaluateFormula(formula, values, getUnitByKey).subscribe({
        next: (result) => {
          this.status = FormulasCalculatorStatus.None;
          if (!result) return;

          if (result.errors?.length) {
            this.primaryErrorMessage = this.appendToMessage(
              this.primaryErrorMessage,
              result.errors.map((e) => e.message).join(this.messageSeparator)
            );
          }

          if (result.userErrorMessages?.length) {
            this.primaryErrorMessage = this.appendToMessage(
              this.primaryErrorMessage,
              result.userErrorMessages.join(this.messageSeparator)
            );
          }

          if (result.userWarningMessages?.length) {
            this.primaryWarningMessage = this.appendToMessage(
              this.primaryWarningMessage,
              result.userWarningMessages.join(this.messageSeparator)
            );
          }

          this.formulaResult = new FormulaResult(
            formula.id,
            formula.name,
            result.resultVariableValue?.value ?? 0,
            result.resultVariableValue?.unit ?? formula.unit
          );

          this.formulaCalculationCompleteSubject.next({ formulaId: formula.id });
        },
        error: (error) => {
          this.status = FormulasCalculatorStatus.None;
          if (error && error.name === 'HttpErrorResponse' && typeof error.status === 'number') {
            this.primaryErrorMessage = FormulasCalculatorState.getErrorMessageFromHttpErrorResponse(this.translation, error);
          } else {
            this.primaryErrorMessage = JSON.stringify(error);
          }
        },
      });
    } catch (error) {
      TwineException.logException(error);
      this.status = FormulasCalculatorStatus.None;
    }
  }
}
