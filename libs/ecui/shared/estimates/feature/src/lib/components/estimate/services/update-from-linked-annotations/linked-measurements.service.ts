import { first, Observable, of, map, withLatestFrom, switchMap, catchError, throwError, finalize, tap, from, mergeMap, toArray } from 'rxjs';
import { inject, Injectable } from '@angular/core';
import { EstimateItem } from '../../../../data/EstimateItem';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FormulaEngineManager } from '../../view/formulaengine-manager';
import { VariableValue, Formula, FormulaTools } from '@hcworkspace/ecui/shared/formulas/model';
import { EvaluatedFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitRepository, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { PassValue } from '../../../../data/pass';
import { EstimateItemWithOutOfSyncMeasurements, PassValueWithOutOfSyncMeasurement, PassWithOutOfSyncMeasurements, UpdateFromOutOfSyncMeasurementsResult } from './update-from-out-of-sync-measurements-result.model';

interface EvaluatedFormulaResultWithContext {
  result: EvaluatedFormulaResult,
  itemKey: string,
  passNumber: string,
  usedPassValues: PassValue[],
  failureReason: string | null
}

interface FormulaWithContext {
  formula: Formula | null,
  itemKey: string,
  passNumber: string,
  failureReason: string | null
}

@Injectable({
  providedIn: 'root',
})
export class LinkedMeasurementsService {
  private readonly measurementsApi = inject(MeasurementsApi);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly unitRepository = inject(UnitRepository);
  private formulaRetrievalConcurrencyLimit: number = 5; // Define how many formulas to retrieve concurrently. Note some of the formulas will actually be available in the repository
  private formulaEvaluationConcurrencyLimit: number = 5; // Define how many formulas to evaluate concurrently. Note some of the formulas will be evaluated locally.

  constructor() {
    console.log(`[${new Date().toLocaleTimeString()}]`, 'LinkedMeasurementsService instantiated');
  }

  // Return the updated pass values corresponding to the out of sync measurements linked to the input estimate items
  // No changes are done on the estimate items themselves
  public getUpdatedValuesFromOutOfSyncMeasurements(estimateItems: Map<string,EstimateItem>): Observable<UpdateFromOutOfSyncMeasurementsResult> {
    const operationResult: UpdateFromOutOfSyncMeasurementsResult = { 
      itemsWithOutOfSyncMeasurements: []
    };

    if (estimateItems.size === 0) {
      return of(operationResult);
    }

    // At the moment this class only supports items from the same estimate
    const estimateId = estimateItems.values().next().value.estimateId;

    return this.measurementsApi.getMeasurementsByEstimateId(estimateId).pipe(
      withLatestFrom(this.unitRepository.getUnits()),
      first(),
      catchError(error => {
        console.error(`Failed to retrieve measurements or units for estimate id ${estimateId}:`, error); // TODOSS - remove logging
        return throwError(() => error); // TODOSS - remove
      }),
      switchMap(([measurements, allUnitsWithCode]) => {
        console.log(`[${new Date().toLocaleTimeString()}] Retrieved measurements for the estimate:`, measurements); // TODOSS - remove

        const measurementsByIds = new Map<string, Measurement>();
        for (const measurement of measurements) {
          measurementsByIds.set(measurement.id, measurement);
        }

        const estimateItemsWithOutOfSyncAnnotations = this.getEstimateItemsWithOutOfSyncMeasurements(estimateItems, measurementsByIds, allUnitsWithCode);

        const requiredFormulas$ = this.retrieveFormulasForOutOfSyncPasses(estimateItemsWithOutOfSyncAnnotations, this.formulaEngineManager, allUnitsWithCode, this.unitRepository.getRepositoryByKey());
        return requiredFormulas$.pipe(
          map(formulasWithContext => ({ formulasWithContext, estimateItemsWithOutOfSyncAnnotations }))
        );
      }),
      switchMap(({formulasWithContext, estimateItemsWithOutOfSyncAnnotations}) => {
        console.log(`[${new Date().toLocaleTimeString()}] All required formulas are retrieved!`); // TODOSS remove logging

        for (const formulaWithContext of formulasWithContext) {
          const foundItem = estimateItemsWithOutOfSyncAnnotations.get(formulaWithContext.itemKey);
          const foundPassWithOutOfSyncMeasurements = foundItem.passes.get(formulaWithContext.passNumber);
          foundPassWithOutOfSyncMeasurements.formula = formulaWithContext.formula;
          foundPassWithOutOfSyncMeasurements.failureReason = formulaWithContext.failureReason;
        }

        const formulaEvaluations$ = this.runFormulaEvaluations(estimateItemsWithOutOfSyncAnnotations, this.formulaEngineManager, this.unitRepository.getRepositoryByKey());
        return formulaEvaluations$.pipe(
          map(resultsWithContext => ({ resultsWithContext, estimateItemsWithOutOfSyncAnnotations }))
        );
      }),
      map(({resultsWithContext, estimateItemsWithOutOfSyncAnnotations}) => {   
        console.log(`[${new Date().toLocaleTimeString()}] All calculations are finished!`); // TODOSS remove logging         

        for (const formulaEvaluationResultWithContext of resultsWithContext) {
          console.log(`Result for Item '${formulaEvaluationResultWithContext.itemKey}', Pass #${formulaEvaluationResultWithContext.passNumber} is:`, formulaEvaluationResultWithContext.result);

          const currentItem = estimateItemsWithOutOfSyncAnnotations.get(formulaEvaluationResultWithContext.itemKey);
          const currentPass = currentItem.passes.get(formulaEvaluationResultWithContext.passNumber);
          const formulaResult = formulaEvaluationResultWithContext.result;
          if (formulaResult) {
            // Partially copied from TakeoffCalculatorState
            if (formulaResult.errors?.length) {
              currentPass.failureReason = 'Encountered formula evaluation errors: ' + formulaResult.errors.map(e => e.message).join('; '); // TODOSS - translation
            }
            if (formulaResult.userErrorMessages?.length) {
              if (!currentPass.failureReason) {
                currentPass.failureReason = '';
              } else {
                currentPass.failureReason += '. ';
              }
              currentPass.failureReason += 'Encountered formula evaluation user error messages: ' + formulaResult.userErrorMessages.join('; '); // TODOSS - translation
            }
            if (formulaResult.userWarningMessages?.length) {
              if (!currentPass.failureReason) {
                currentPass.failureReason = '';
              } else {
                currentPass.failureReason += '. ';
              }
              currentPass.failureReason += 'Encountered formula evaluation user warning messages: ' + formulaResult.userWarningMessages.join('; '); // TODOSS - translation
            }
            if (!currentPass.failureReason) {
              currentPass.updatedPassResult = new PassValue(
                currentPass.originalPass.result?.name,
                currentPass.originalPass.result?.unit, 
                formulaResult.resultVariableValue?.value, 
                currentPass.originalPass.result?.valueName,
                currentPass.originalPass.result?.drawingId,
                currentPass.originalPass.result?.annotationId,
              );
              currentPass.updatedPassValues = formulaEvaluationResultWithContext.usedPassValues;
            }
          } else {
            currentPass.failureReason = formulaEvaluationResultWithContext.failureReason || 'Unknown error during formula evaluation'; // TODOSS - translation
          }
        }
        operationResult.itemsWithOutOfSyncMeasurements = Array.from(estimateItemsWithOutOfSyncAnnotations.values());
        return operationResult;
      }),
      finalize(() => {
        console.log(`[${new Date().toLocaleTimeString()}] finalize`); // TODOSS remove logging
      })
    );
  }
  
  private getEstimateItemsWithOutOfSyncMeasurements(
    estimateItems: Map<string, EstimateItem>, 
    measurementsByIds: Map<string, Measurement>, 
    allUnitsWithCode: UnitWithCode[]
  ): Map<string,EstimateItemWithOutOfSyncMeasurements> {
    const estimateItemsWithOutOfSyncAnnotations = new Map<string,EstimateItemWithOutOfSyncMeasurements>();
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

              const {measurementValue, failureReason} = this.getMeasurementValueByUnit(this.unitRepository, allUnitsWithCode, correspondingMeasurement, passValue.unit);
              console.log(`Pass value '${passValue.name}' is linked to measurement '${correspondingMeasurement.id}'. Measurement value for unit '${passValue.unit}' is:`, measurementValue, ' failureReason:', failureReason); // TODOSS - remove logging

              if (measurementValue === passValue.value) {
                // No change
              } else {
                outOfSyncPassValues.set(passValue.name, {
                  originalPassValue: passValue,
                  updatedMeasurementValue: failureReason ? null : measurementValue,
                  failureReason: failureReason
                });
              }
            } else {
              outOfSyncPassValues.set(passValue.name, {
                  originalPassValue: passValue,
                  updatedMeasurementValue: null,
                  failureReason: 'The linked annotation was not found' // TODOSS - translation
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
            failureReason: generalFailureReason // Only set if all pass values have issues retrieving the measurement value
          });
        }
      }

      if (outOfSyncPasses.size > 0) {
        estimateItemsWithOutOfSyncAnnotations.set(item.id, {
          estimateItem: item,
          passes: outOfSyncPasses
        });
      }
    }

    return estimateItemsWithOutOfSyncAnnotations;
  }

  private retrieveFormulasForOutOfSyncPasses(
    estimateItemsWithOutOfSyncAnnotations: Map<string, EstimateItemWithOutOfSyncMeasurements>, 
    formulaEngineManager: FormulaEngineManager, 
    allUnitsWithCode: UnitWithCode[], unitWithCodeRepository: RepositoryByKey<UnitWithCode>
  ) : Observable<FormulaWithContext[]> {
    const formulas$: Observable<FormulaWithContext>[] = [];
    
    for (const [itemId, itemWithUpdates] of estimateItemsWithOutOfSyncAnnotations.entries()) {
      let currentItemFormula$ = null; // Don't retrieve it unless needed

      for (const [passNumber, passWithOutOfSyncMeasurements] of itemWithUpdates.passes) {
        if (passWithOutOfSyncMeasurements.failureReason) {
          // No point in retrieving the formula if all pass values have issues retrieving the measurement value
          continue;
        }

        console.log(`Retrieving formula for Item '${itemId}', Pass #${passNumber}...`); // TODOSS remove logging
        console.log('passWithOutOfSyncMeasurements.formula', passWithOutOfSyncMeasurements.formula); // TODOSS remove logging
        console.log('passWithOutOfSyncMeasurements.failureReason', passWithOutOfSyncMeasurements.failureReason); // TODOSS remove logging
        for (const [passValueName, passValueWithOutOfSyncMeasurement] of passWithOutOfSyncMeasurements.outOfSyncPassValues) {
          console.log('  outOfSyncPassValue', passValueName, passValueWithOutOfSyncMeasurement); // TODOSS remove logging
        }

        let currentPassFormula$ : Observable<Formula> = currentItemFormula$;
        if (passWithOutOfSyncMeasurements.originalPass.formulaId) {
          currentPassFormula$ = LinkedMeasurementsService.getFormulaForPass(
            passWithOutOfSyncMeasurements.originalPass.formulaId, 
            formulaEngineManager.formulaRepository, allUnitsWithCode, unitWithCodeRepository);        
        } else {
          if (!currentItemFormula$) {
            currentItemFormula$ = LinkedMeasurementsService.getFormulaForEstimateItem(formulaEngineManager, itemWithUpdates.estimateItem);            
          }
          currentPassFormula$ = currentItemFormula$; 
        }

        const formulaWithContext$ = currentPassFormula$.pipe(
          map((formula: Formula | null) => {
            return {
              formula,
              itemKey: itemId,
              passNumber: passNumber,
              failureReason: formula ? null : 'Failed to retrieve the formula to compute the pass value.' // TODOSS - translation
            };
          }),
          tap((fc) => {
            console.log(`Retrieved formula for Item '${itemId}', Pass #${passNumber}:`, fc.formula); // TODOSS remove logging
          }),
          catchError(error => {
            console.error(`Failed to retrieve formula for Item '${itemId}', Pass #${passNumber}:`, error); // TODOSS remove logging
            return of({
              formula: null,
              itemKey: itemId,
              passNumber: passNumber,
              failureReason: 'Failed to retrieve the formula to compute the pass value.' // TODOSS - error format, translation
            });
          })
        );

        formulas$.push(formulaWithContext$);
      }
    }

    return from(formulas$).pipe(
      mergeMap(formula$ => formula$, this.formulaRetrievalConcurrencyLimit),
      toArray()
    );
  }

  private runFormulaEvaluations(
    estimateItemsWithOutOfSyncAnnotations: Map<string,EstimateItemWithOutOfSyncMeasurements>,
    formulaEngineManager: FormulaEngineManager,
    unitByCodeRepository: RepositoryByKey<UnitWithCode>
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

          const updatedPassValue : PassValueWithOutOfSyncMeasurement | undefined = passWithUpdates.outOfSyncPassValues.get(passValue.name);
          if (updatedPassValue) {
            actualPassValue = updatedPassValue.updatedMeasurementValue;
          }

          const variableValue = new VariableValue(passValue.name, actualPassValue, passValue.unit, passValue.valueName, passValue.drawingId, passValue.annotationId);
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

        const currentEvaluationResult$ = formulaEngineManager.evaluateFormula(passWithUpdates.formula, variableValues, (code: string) => unitByCodeRepository.getByKey(code));

        const evaluationResultWithContext$ = currentEvaluationResult$.pipe(
          map((formulaEvaluationResult : EvaluatedFormulaResult) => ({
            result: formulaEvaluationResult,
            itemKey: itemId, 
            passNumber: passNumber,
            usedPassValues: usedPassValues,
            failureReason: null
          })),
          catchError(error => {
            console.error(`Failed to evaluate formula for Item '${itemId}', Pass #${passNumber}:`, error); // TODOSS remove logging
            return of({
              result: null,
              itemKey: itemId, 
              passNumber: passNumber,
              usedPassValues: usedPassValues,
              failureReason: 'Failed to evaluate the formula to compute the pass value.' // TODOSS - error format, translation
            });
          })
        );

        formulaEvaluations$.push(evaluationResultWithContext$);
      }
    }

    return from(formulaEvaluations$).pipe(
      mergeMap(formulaEvaluation$ => formulaEvaluation$, this.formulaEvaluationConcurrencyLimit),
      toArray()
    );
  }

  // TODOSS - partially copied from takeoff-calculator.component
  private static getFormulaForEstimateItem(formulaEngineManager: FormulaEngineManager, estimateItem: EstimateItem): Observable<Formula | null>
  {
    let result: Observable<Formula | null> = of(null);

    if (estimateItem.isAssemblyMember) {
      result = formulaEngineManager.assemblyFormulaRepository.getAssemblyMemberFormulaById(
        estimateItem.assemblyHeaderId,
        estimateItem.assemblyMemberId
      );
    } else if (estimateItem.isAssemblyHeader) {
      result = formulaEngineManager.assemblyFormulaRepository.getAssemblyFormulaById(estimateItem.assemblyHeaderId);
    }

    return result;
  }

  // TODOSS - copied from takeoff-calculator.component
  private static getFormulaForPass(
    formulaId: string, 
    formulaRepository: FormulaRepository, 
    allUnitsWithCode: UnitWithCode[], 
    unitByCodeRepository: RepositoryByKey<UnitWithCode>
  ): Observable<Formula> {
    if (Formula.isAutoFormulaId(formulaId)) {
      const formula = LinkedMeasurementsService.createAutoFormulaFromFormulaId(formulaId, allUnitsWithCode, unitByCodeRepository);
      return of(formula);
    } else {
      return formulaRepository.getById(formulaId);
    }
  }

  // TODOSS - copied from takeoff-calculator.component
  private static createAutoFormulaFromFormulaId(formulaId: string, allUnitsWithCode: UnitWithCode[], unitByCodeRepository: RepositoryByKey<UnitWithCode>): Formula {
    let formula: Formula = undefined;
    let unit = Formula.decomposeAutoFormulaId(formulaId);
    const unitNumber = allUnitsWithCode.find((unitWithCode) => unitWithCode.code === '');
    const unitTypeNameOfNumber = unitNumber?.unitTypeDisplayName;
    formula = FormulaTools.createAutoFormula(
      unit,
      (code: string) => unitByCodeRepository.getByKey(code),
      unitTypeNameOfNumber
    );

    return formula;
  }

  private getMeasurementValueByUnit(
    unitRepository: UnitRepository, 
    allUnitsWithCode: UnitWithCode[], 
    measurement: Measurement, 
    unit: string
  ): {measurementValue: number, failureReason?: string} {
    const unitByCode = allUnitsWithCode.find(unitByCode => unitByCode.code === unit);
    if (unitByCode) {
      return this.getMeasurementValueByUnitTypeName(unitRepository, measurement, unit, unitByCode.unitTypeDisplayName);
    }

    return {measurementValue: 0, failureReason: 'Pass unit is not recognized'}; // TODOSS - translation
  }

  private getMeasurementValueByUnitTypeName(unitRepository: UnitRepository, measurement: Measurement, 
    unit: string, unitTypeDisplayName: string    
  ): {measurementValue: number, failureReason?: string} {
    let measurementValue = 0;

    if (unitTypeDisplayName === UnitTypeTypeName.Length) {
      const length = measurement.length;
      if (length !== 0) {
        measurementValue = unitRepository.doUnitConversion(length, this.getDrawingLengthUnit(), unit); 
      }
    } else if (unitTypeDisplayName === UnitTypeTypeName.Area) {
      const area = measurement.area;
      if (area !== 0) {
        measurementValue = unitRepository.doUnitConversion(area, this.getDrawingAreaUnit(), unit);
      }
    } else if (unitTypeDisplayName === UnitTypeTypeName.Count) {
      const count = measurement.count;
      if (count !== 0) {
        measurementValue = unitRepository.doUnitConversion(count, this.getDrawingCountUnit(), unit);
        console.log(`Count measurement value for unit '${unit}' is:`, measurementValue); // TODOSS - remove logging
        console.log('The count measurement is:', count); // TODOSS - remove logging
      }
    }
    let failureReason: string = null;
    if (!measurementValue) {
      failureReason = `The measurement value could not be retrieved for the expected pass unit type ${unitTypeDisplayName}`; // TODOSS - translation
    }

    return {measurementValue, failureReason};
  }

  // TODOSS - copied from takeoff-calculator.component
  private getDrawingAreaUnit(): string {
    // Since we only support imperial, we always have only 'sqft' from canvas.
    return 'sqft';
  }

  // TODOSS - copied from takeoff-calculator.component
  private getDrawingLengthUnit(): string {
    // Since we only support imperial, we always have only 'ft' from canvas.
    return 'ft';
  }

  // TODOSS - copied from takeoff-calculator.component
  private getDrawingCountUnit(): string {
    return 'each';
  }
}