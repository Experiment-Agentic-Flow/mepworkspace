import { first, Observable, of, map, withLatestFrom, switchMap, catchError, from, mergeMap, toArray } from 'rxjs';
import { inject, Injectable } from '@angular/core';
import { EstimateItem } from '../../../../data/estimate-item';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { VariableValue, Formula, FormulaTools } from '@hcworkspace/ecui/shared/formulas/model';
import { EvaluatedFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { UnitRepository, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { PassValue } from '../../../../data/pass';
import { UpdateFromOutOfSyncMeasurementsResult } from './update-from-out-of-sync-measurements-result.model';
import { EstimateItemWithOutOfSyncMeasurements } from './estimate-item-with-out-of-sync-measurements.interface';
import { PassValueWithOutOfSyncMeasurement } from './pass-value-with-out-of-sync-measurement.interface';
import { PassWithOutOfSyncMeasurements } from './pass-with-out-of-sync-measurements.interface';
import { TranslocoService } from '@jsverse/transloco';
import { StateService as ApplicationServicesStateService } from '../../../../application-services/state.service';

interface EvaluatedFormulaResultWithContext {
  result: EvaluatedFormulaResult;
  itemKey: string;
  passNumber: string;
  usedPassValues: PassValue[];
  failureReason: string | null;
}

interface FormulaWithContext {
  formula: Formula | null;
  itemKey: string;
  passNumber: string;
  failureReason: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class LinkedMeasurementsService {
  private readonly measurementsApi = inject(MeasurementsApi);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly unitRepository = inject(UnitRepository);
  private readonly translocoService = inject(TranslocoService);
  private readonly applicationServicesStateService = inject(ApplicationServicesStateService);
  private readonly assemblyFormulaRepository = inject(AssemblyFormulaRepository);

  private formulaRetrievalConcurrencyLimit: number = 5; // Define how many formulas to retrieve concurrently. Note some of the formulas will actually be available in the repository
  private formulaEvaluationConcurrencyLimit: number = 5; // Define how many formulas to evaluate concurrently. Note some of the formulas will be evaluated locally.

  public getUpdatedValuesFromOutOfSyncMeasurements(
    estimateItems: Map<string, EstimateItem>
  ): Observable<UpdateFromOutOfSyncMeasurementsResult> {
    return this.getUpdatedValuesFromOutOfSyncMeasurementOrMeasurements(estimateItems);
  }

  public getUpdatedValuesFromOneChangedMeasurement(
    estimateItems: Map<string, EstimateItem>,
    measurement: Measurement
  ): Observable<UpdateFromOutOfSyncMeasurementsResult> {
    return this.getUpdatedValuesFromOutOfSyncMeasurementOrMeasurements(estimateItems, measurement);
  }

  // Return the updated pass values corresponding to the out of sync measurements linked to the input estimate items
  // No changes are done on the estimate items themselves
  private getUpdatedValuesFromOutOfSyncMeasurementOrMeasurements(
    estimateItems: Map<string, EstimateItem>,
    onlyThisMeasurement?: Measurement
  ): Observable<UpdateFromOutOfSyncMeasurementsResult> {
    let getUnitByCode: (code: string) => UnitWithCode;
    const operationResult: UpdateFromOutOfSyncMeasurementsResult = {
      itemsWithOutOfSyncMeasurements: [],
    };

    if (estimateItems.size === 0) {
      return of(operationResult);
    }

    const allowMissingMeasurements = !!onlyThisMeasurement;
    let measurements$: Observable<Measurement[]>;
    if (onlyThisMeasurement) {
      measurements$ = of([onlyThisMeasurement]);
    } else {
      // At the moment this class only supports items from the same estimate
      const estimateId = estimateItems.values().next().value.estimateId;
      measurements$ = this.measurementsApi.getMeasurementsByEstimateId(estimateId);
    }

    return measurements$.pipe(
      withLatestFrom(this.unitRepository.getUnits()),
      first(),
      switchMap(([measurements, allUnitsWithCode]) => {
        const unitRepositoryByKey = this.unitRepository.getRepositoryByKey();
        const measurementsByIds = new Map<string, Measurement>();
        for (const measurement of measurements) {
          measurementsByIds.set(measurement.id, measurement);
        }

        getUnitByCode = (code: string) => unitRepositoryByKey.getByKey(code);
        const estimateItemsWithOutOfSyncAnnotations = this.getEstimateItemsWithOutOfSyncMeasurements(
          estimateItems,
          measurementsByIds,
          allowMissingMeasurements,
          getUnitByCode
        );

        const requiredFormulas$ = this.retrieveFormulasForOutOfSyncPasses(
          estimateItemsWithOutOfSyncAnnotations,
          this.formulaEngineManager,
          getUnitByCode
        );
        return requiredFormulas$.pipe(
          map((formulasWithContext) => ({ formulasWithContext, estimateItemsWithOutOfSyncAnnotations }))
        );
      }),
      switchMap(({ formulasWithContext, estimateItemsWithOutOfSyncAnnotations }) => {
        for (const formulaWithContext of formulasWithContext) {
          const foundItem = estimateItemsWithOutOfSyncAnnotations.get(formulaWithContext.itemKey);
          const foundPassWithOutOfSyncMeasurements = foundItem.passes.get(formulaWithContext.passNumber);
          foundPassWithOutOfSyncMeasurements.formula = formulaWithContext.formula;
          foundPassWithOutOfSyncMeasurements.failureReason = formulaWithContext.failureReason;
        }

        const formulaEvaluations$ = this.runFormulaEvaluations(
          estimateItemsWithOutOfSyncAnnotations,
          this.formulaEngineManager,
          getUnitByCode
        );
        return formulaEvaluations$.pipe(
          map((resultsWithContext) => ({ resultsWithContext, estimateItemsWithOutOfSyncAnnotations }))
        );
      }),
      map(({ resultsWithContext, estimateItemsWithOutOfSyncAnnotations }) => {
        for (const formulaEvaluationResultWithContext of resultsWithContext) {
          const currentItem = estimateItemsWithOutOfSyncAnnotations.get(formulaEvaluationResultWithContext.itemKey);
          const currentPass = currentItem.passes.get(formulaEvaluationResultWithContext.passNumber);
          const formulaResult = formulaEvaluationResultWithContext.result;
          if (formulaResult) {
            if (formulaResult.errors?.length) {
              currentPass.failureReason =
                this.translocoService.translate('updateFromLinkedMeasurements.formulaEvaluationErrors') +
                ' ' +
                formulaResult.errors.map((e) => e.message).join('; ');
            }
            if (formulaResult.userErrorMessages?.length) {
              if (!currentPass.failureReason) {
                currentPass.failureReason = '';
              } else {
                currentPass.failureReason += '. ';
              }
              currentPass.failureReason +=
                this.translocoService.translate('updateFromLinkedMeasurements.formulaEvaluationUserErrorMessages') +
                ' ' +
                formulaResult.userErrorMessages.join('; ');
            }
            if (formulaResult.userWarningMessages?.length) {
              if (!currentPass.failureReason) {
                currentPass.failureReason = '';
              } else {
                currentPass.failureReason += '. ';
              }
              currentPass.failureReason +=
                this.translocoService.translate('updateFromLinkedMeasurements.formulaEvaluationUserWarningMessages') +
                ' ' +
                formulaResult.userWarningMessages.join('; ');
            }
            if (!currentPass.failureReason) {
              currentPass.updatedPassResult = new PassValue(
                currentPass.originalPass.result?.name,
                currentPass.originalPass.result?.unit,
                formulaResult.resultVariableValue?.value,
                currentPass.originalPass.result?.valueName,
                currentPass.originalPass.result?.drawingId,
                currentPass.originalPass.result?.annotationId
              );
              currentPass.updatedPassValues = formulaEvaluationResultWithContext.usedPassValues;
            }
          } else {
            currentPass.failureReason =
              formulaEvaluationResultWithContext.failureReason ||
              this.translocoService.translate('updateFromLinkedMeasurements.formulaEvaluationUnknownError');
          }
        }

        operationResult.itemsWithOutOfSyncMeasurements = Array.from(estimateItemsWithOutOfSyncAnnotations.values());
        return operationResult;
      })
    );
  }

  private getEstimateItemsWithOutOfSyncMeasurements(
    estimateItems: Map<string, EstimateItem>,
    measurementsByIds: Map<string, Measurement>,
    allowMissingMeasurements: boolean,
    getUnitByCode: (code: string) => UnitWithCode
  ): Map<string, EstimateItemWithOutOfSyncMeasurements> {
    const estimateItemsWithOutOfSyncAnnotations = new Map<string, EstimateItemWithOutOfSyncMeasurements>();
    for (const [itemId, item] of estimateItems) {
      let outOfSyncPasses = new Map<string, PassWithOutOfSyncMeasurements>();
      for (const [passNumber, pass] of Object.entries(item.passesByNumber)) {
        let outOfSyncPassValues = new Map<string, PassValueWithOutOfSyncMeasurement>();
        for (const passValue of pass.values) {
          // There will be no cross check validation of measurements linked to pass values since it is not part of this functionality
          if (passValue.annotationId) {
            // This pass value is linked to an annotation, find the corresponding measurement
            const correspondingMeasurement: Measurement = measurementsByIds.get(passValue.annotationId);
            if (correspondingMeasurement) {
              if (correspondingMeasurement.isLinked === false) {
                // The annotation is no longer linked. The functionality is not affected, but an issue exists which led to this situation
                console.warn('The annotation itself is no longer linked', correspondingMeasurement);
              }

              const { measurementValue, failureReason } = this.getMeasurementValueByUnit(
                correspondingMeasurement,
                passValue.unit,
                getUnitByCode
              );

              if (measurementValue === passValue.value) {
                // No change
              } else {
                outOfSyncPassValues.set(passValue.name, {
                  originalPassValue: passValue,
                  updatedMeasurementValue: failureReason ? null : measurementValue,
                  failureReason: failureReason,
                });
              }
            } else if (!allowMissingMeasurements) {
              outOfSyncPassValues.set(passValue.name, {
                originalPassValue: passValue,
                updatedMeasurementValue: null,
                failureReason: this.translocoService.translate(
                  'updateFromLinkedMeasurements.linkedMeasurementNotFound'
                ),
              });
            }
          }
        }

        if (outOfSyncPassValues.size > 0) {
          let hasAtLeastOneValueToUpdate = false;
          let generalFailureReason = null;
          // If all outOfSyncPassValues have failure reasons, then there is no point in trying to evaluate the formula
          // set the failure reason to the first encountered failure. This may change later if we want to report all the issues
          for (const [passValueName, passValueWithOutOfSyncMeasurement] of outOfSyncPassValues) {
            if (!passValueWithOutOfSyncMeasurement.failureReason) {
              hasAtLeastOneValueToUpdate = true;
              generalFailureReason = null;
              break;
            } else {
              if (!generalFailureReason) {
                generalFailureReason = passValueWithOutOfSyncMeasurement.failureReason;
              }
            }
          }

          outOfSyncPasses.set(passNumber, {
            originalPass: pass,
            outOfSyncPassValues,
            formula: null,
            updatedPassResult: null,
            updatedPassValues: [],
            failureReason: generalFailureReason, // Only set if all pass values have issues retrieving the measurement value
          });
        }
      }

      if (outOfSyncPasses.size > 0) {
        estimateItemsWithOutOfSyncAnnotations.set(item.id, {
          estimateItem: item,
          passes: outOfSyncPasses,
        });
      }
    }

    return estimateItemsWithOutOfSyncAnnotations;
  }

  private retrieveFormulasForOutOfSyncPasses(
    estimateItemsWithOutOfSyncAnnotations: Map<string, EstimateItemWithOutOfSyncMeasurements>,
    formulaEngineManager: FormulaEngineManager,
    getUnitByCode: (code: string) => UnitWithCode
  ): Observable<FormulaWithContext[]> {
    const formulas$: Observable<FormulaWithContext>[] = [];

    for (const [itemId, itemWithUpdates] of estimateItemsWithOutOfSyncAnnotations.entries()) {
      let currentItemFormula$ = null; // Don't retrieve it unless needed

      for (const [passNumber, passWithOutOfSyncMeasurements] of itemWithUpdates.passes) {
        if (passWithOutOfSyncMeasurements.failureReason) {
          // No point in retrieving the formula if all pass values have issues retrieving the measurement value
          continue;
        }

        let currentPassFormula$: Observable<Formula> = currentItemFormula$;
        if (passWithOutOfSyncMeasurements.originalPass.formulaId) {
          currentPassFormula$ = LinkedMeasurementsService.getFormulaById(
            passWithOutOfSyncMeasurements.originalPass.formulaId,
            formulaEngineManager.formulaRepository,
            getUnitByCode
          );
        } else {
          if (!currentItemFormula$) {
            currentItemFormula$ = LinkedMeasurementsService.getFormulaForAssemblyEstimateItem(
              this.assemblyFormulaRepository,
              itemWithUpdates.estimateItem
            );
          }
          currentPassFormula$ = currentItemFormula$;
        }

        const formulaWithContext$ = currentPassFormula$.pipe(
          map((formula: Formula | null) => {
            return {
              formula,
              itemKey: itemId,
              passNumber: passNumber,
              failureReason: formula
                ? null
                : this.translocoService.translate('updateFromLinkedMeasurements.formulaRetrievalError'),
            };
          }),
          catchError((error) => {
            return of({
              formula: null,
              itemKey: itemId,
              passNumber: passNumber,
              failureReason: this.translocoService.translate('updateFromLinkedMeasurements.formulaRetrievalError'),
            });
          })
        );

        formulas$.push(formulaWithContext$);
      }
    }

    return from(formulas$).pipe(
      mergeMap((formula$) => formula$, this.formulaRetrievalConcurrencyLimit),
      toArray()
    );
  }

  private runFormulaEvaluations(
    estimateItemsWithOutOfSyncAnnotations: Map<string, EstimateItemWithOutOfSyncMeasurements>,
    formulaEngineManager: FormulaEngineManager,
    getUnitByCode: (code: string) => UnitWithCode
  ): Observable<EvaluatedFormulaResultWithContext[]> {
    const formulaEvaluations$: Observable<EvaluatedFormulaResultWithContext>[] = [];

    for (const [itemId, itemWithUpdates] of estimateItemsWithOutOfSyncAnnotations.entries()) {
      for (const [passNumber, passWithUpdates] of itemWithUpdates.passes) {
        const variableValues: VariableValue[] = [];
        const usedPassValues: PassValue[] = [];
        if (!passWithUpdates.formula) {
          // No formula to evaluate with, a failureReason should already be set
          continue;
        }

        for (const passValue of passWithUpdates.originalPass.values) {
          // Use the original value in case there was an issue with the linked annotation value retrieval
          // This allows for a partial update. The user can review later the failure reasons for individual pass values (not yet implemented)
          let actualPassValue = passValue.value;

          const updatedPassValue: PassValueWithOutOfSyncMeasurement | undefined =
            passWithUpdates.outOfSyncPassValues.get(passValue.name);
          if (updatedPassValue) {
            actualPassValue = updatedPassValue.updatedMeasurementValue;
          }

          const variableValue = new VariableValue(
            passValue.name,
            actualPassValue,
            passValue.unit,
            passValue.valueName,
            passValue.drawingId,
            passValue.annotationId
          );
          variableValues.push(variableValue);

          const usedPassValue = new PassValue(
            passValue.name,
            passValue.unit,
            actualPassValue,
            passValue.valueName,
            passValue.drawingId,
            passValue.annotationId
          );
          usedPassValues.push(usedPassValue);
        }

        const currentEvaluationResult$ = formulaEngineManager.evaluateFormula(
          passWithUpdates.formula,
          variableValues,
          getUnitByCode
        );

        const evaluationResultWithContext$ = currentEvaluationResult$.pipe(
          map((formulaEvaluationResult: EvaluatedFormulaResult) => ({
            result: formulaEvaluationResult,
            itemKey: itemId,
            passNumber: passNumber,
            usedPassValues: usedPassValues,
            failureReason: null,
          })),
          catchError((error) => {
            return of({
              result: null,
              itemKey: itemId,
              passNumber: passNumber,
              usedPassValues: usedPassValues,
              failureReason:
                this.translocoService.translate('updateFromLinkedMeasurements.formulaEvaluationException') +
                ' ' +
                error.message,
            });
          })
        );

        formulaEvaluations$.push(evaluationResultWithContext$);
      }
    }

    return from(formulaEvaluations$).pipe(
      mergeMap((formulaEvaluation$) => formulaEvaluation$, this.formulaEvaluationConcurrencyLimit),
      toArray()
    );
  }

  private static getFormulaForAssemblyEstimateItem(
    assemblyFormulaRepository: AssemblyFormulaRepository,
    estimateItem: EstimateItem
  ): Observable<Formula | null> {
    let result: Observable<Formula | null> = of(null);

    if (estimateItem.isAssemblyMember) {
      result = assemblyFormulaRepository.getAssemblyMemberFormulaById(
        estimateItem.assemblyHeaderId,
        estimateItem.assemblyMemberId
      );
    } else if (estimateItem.isAssemblyHeader) {
      result = assemblyFormulaRepository.getAssemblyFormulaById(estimateItem.assemblyHeaderId);
    }

    return result;
  }

  private static getFormulaById(
    formulaId: string,
    formulaRepository: FormulaRepository,
    getUnitByCode: (code: string) => UnitWithCode
  ): Observable<Formula> {
    if (Formula.isAutoFormulaId(formulaId)) {
      const formula = FormulaTools.createAutoFormulaFromFormulaId(formulaId, getUnitByCode);
      return of(formula);
    } else {
      return formulaRepository.getById(formulaId);
    }
  }

  private getMeasurementValueByUnit(
    measurement: Measurement,
    unit: string,
    getUnitByCode: (code: string) => UnitWithCode
  ): { measurementValue: number; failureReason?: string } {
    const unitWithCode = getUnitByCode(unit);
    if (!unitWithCode) {
      return {
        measurementValue: 0,
        failureReason: this.translocoService.translate('updateFromLinkedMeasurements.passUnitNotRecognized'),
      };
    }

    let unitTypeDisplayName = unitWithCode.unitTypeDisplayName;
    let measurementValue = 0;
    let measurementFromValue = 0;
    let fromUnit: string;

    if (unitTypeDisplayName === UnitTypeTypeName.Length) {
      // the AnnotationQuantityProcessor rounds lengths to 2 decimal places this way so we do that here for consistency
      measurementFromValue = Number(measurement.length.toFixed(2));
      if (measurementFromValue !== 0) {
        fromUnit = this.getDrawingLengthUnit();
      }
    } else if (unitTypeDisplayName === UnitTypeTypeName.Area) {
      // the AnnotationQuantityProcessor rounds areas to 2 decimal places this way so we do that here for consistency
      measurementFromValue = Number(measurement.area.toFixed(2));
      if (measurementFromValue !== 0) {
        fromUnit = this.getDrawingAreaUnit();
      }
    } else if (unitTypeDisplayName === UnitTypeTypeName.Count) {
      measurementFromValue = measurement.count;
      if (measurementFromValue !== 0) {
        fromUnit = this.getDrawingCountUnit();
      }
    }

    if (measurementFromValue) {
      const fromUnitwithCode = getUnitByCode(fromUnit);
      measurementValue = UnitRepository.doUnitConversion(measurementFromValue, fromUnitwithCode, unitWithCode);
    }

    let failureReason: string = null;
    if (!measurementValue) {
      failureReason =
        this.translocoService.translate('updateFromLinkedMeasurements.measurementUnitDoesntMatchPass') +
        ` ${unitTypeDisplayName}`;
    }

    return { measurementValue, failureReason };
  }

  private getDrawingAreaUnit(): string {
    return this.applicationServicesStateService.getDrawingAreaUnit();
  }

  private getDrawingLengthUnit(): string {
    return this.applicationServicesStateService.getDrawingLengthUnit();
  }

  private getDrawingCountUnit(): string {
    return this.applicationServicesStateService.getDrawingCountUnit();
  }
}
