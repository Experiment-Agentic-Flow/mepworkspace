import { first, Observable, of, map, withLatestFrom, forkJoin, Subject, switchMap, catchError, throwError, finalize, tap } from 'rxjs';
import { inject, Injectable } from '@angular/core';
import { EstimateItem } from '../../../data/EstimateItem';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FormulaEngineManager } from '../view/formulaengine-manager';
import { Variable, VariableValue, Formula, FormulaTools } from '@hcworkspace/ecui/shared/formulas/model';
import { EvaluatedFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitRepository, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { Pass, PassValue } from '../../../data/pass';

export interface PassValueWithUpdatedAnnotation
{
  originalPassValue: PassValue,
  updatedPassValue: PassValue,
  failureReason?: string, // if conversion or other reason
}

export interface PassWithUpdatedAnnotations
{
  originalPass: Pass,
  updatedPassValues: Map<string, PassValueWithUpdatedAnnotation>, // key is pass value name
  formula: Formula,
  updatedPassResult: PassValue | null, // null if not calculated yet - TODOSS - maybe keep only the value itself (number)
  usedVariableValues: VariableValue[],
  failureReason?: string, // if formula evaluation or other reason
}

export interface EstimateItemWithUpdatedAnnotations
{
  selectedEstimateItem: EstimateItem,
  updatedPasses: Map<string, PassWithUpdatedAnnotations>,
  updatedTakeoffQuantity: number | null,
  failureReason?: string, // if formula evaluation or other reason
}

export interface UpdateFromLinkedAnnotationResult {
  selectedEstimateItems: EstimateItem[],
  updatedEstimateItems: EstimateItemWithUpdatedAnnotations[],
}

interface EvaluatedFormulaResultWithContext {
  result: EvaluatedFormulaResult,
  itemKey: string,
  passNumber: string,
  usedVariableValues: VariableValue[],
}

interface GatheredFormulaWithContext {
  formula: Formula,
  itemKey: string,
  passNumber: string
}

@Injectable({
  providedIn: 'root',
})
export class UpdateEstimateItemsFromLinkedAnnotationsService {
  private readonly measurementsApi = inject(MeasurementsApi);
  private readonly formulaEngineManager = inject(FormulaEngineManager);
  private readonly unitRepository = inject(UnitRepository);

  constructor() {
    console.log(`[${new Date().toLocaleTimeString()}]`, 'UpdateEstimateItemsFromLinkedAnnotationsService instantiated');
  }

  public updateFromLinkedAnnotations(selectedEstimateItems: EstimateItem[]): Observable<UpdateFromLinkedAnnotationResult> {
    const operationResult: UpdateFromLinkedAnnotationResult = { 
      selectedEstimateItems: selectedEstimateItems,
      updatedEstimateItems: []
    };
    // TODOSS: Start spinner

    if (selectedEstimateItems.length === 0) {
      return of(operationResult);
    }

    const estimateId = selectedEstimateItems[0].estimateId; // TODOSS - Assume all items are from the same estimate
    const allItems = this.getAllIndividualEstimateItems(selectedEstimateItems);

    return this.measurementsApi.getMeasurementsByEstimateId(estimateId).pipe(
      withLatestFrom(this.unitRepository.getUnits()),
      first(),
      catchError(err => {
        console.error('ERROR getting measurements or units:', err);
        // Re-throw a new, more specific error to be caught by the final subscriber - TODOSS
        return throwError(() => new Error('Failed to retrieve initial measurement data.'));
      }),
      switchMap(([measurements, allUnitsWithCode]) => {
        console.log(`[${new Date().toLocaleTimeString()}] Measurements for the estimate:`, measurements);

        const measurementsByIds = new Map<string, Measurement>();
        for (const measurement of measurements) {
          measurementsByIds.set(measurement.id, measurement);
        }

        const estimateItemsWithUpdatedLinkedAnnotations = this.getEstimateItemsWithUpdatedAnnotations(
          allItems, measurementsByIds, allUnitsWithCode, 
          this.unitRepository.getRepositoryByKey());

        const requiredFormulas$ = this.gatherFormulasForUpdatedPasses(estimateItemsWithUpdatedLinkedAnnotations, this.formulaEngineManager, allUnitsWithCode, this.unitRepository.getRepositoryByKey());
        return requiredFormulas$.pipe(
          catchError(err => {
            console.error('ERROR gathering formulas:', err);
            // Stop the process by throwing a new error
            return throwError(() => new Error('Could not retrieve calculation formulas.'));
          }),
          tap(() => console.log(`[${new Date().toLocaleTimeString()}] All required formulas are retrieved!`)),
          map(formulasWithContext => ({ formulasWithContext, estimateItemsWithUpdatedLinkedAnnotations }))
        );
      }),
      switchMap(({formulasWithContext, estimateItemsWithUpdatedLinkedAnnotations}) => {
        console.log("All formulas are retrieved!");

        for (const formulaWithContext of formulasWithContext) {
          console.log(`Formula for Item '${formulaWithContext.itemKey}', Pass #${formulaWithContext.passNumber} is:`, formulaWithContext.formula);

          const itemWithUpdates = estimateItemsWithUpdatedLinkedAnnotations.get(formulaWithContext.itemKey);
          const passWithUpdates = itemWithUpdates.updatedPasses.get(formulaWithContext.passNumber);
          passWithUpdates.formula = formulaWithContext.formula;
        }

        const formulaEvaluations$ = this.runFormulaEvaluations(estimateItemsWithUpdatedLinkedAnnotations, this.formulaEngineManager, this.unitRepository.getRepositoryByKey());
        return formulaEvaluations$.pipe(
          catchError(err => {
            console.error('ERROR during formula evaluation:', err);
            return throwError(() => new Error('A calculation error occurred.'));
          }),
          map(resultsWithContext => ({ resultsWithContext, estimateItemsWithUpdatedLinkedAnnotations }))
        );
      }),
      map(({resultsWithContext, estimateItemsWithUpdatedLinkedAnnotations}) => {            
        console.log("All calculations are finished!");

        for (const formulaEvaluationResultWithContext of resultsWithContext) {
          console.log(`Result for Item '${formulaEvaluationResultWithContext.itemKey}', Pass #${formulaEvaluationResultWithContext.passNumber} is:`, formulaEvaluationResultWithContext.result);
          // Now you can update the correct item/pass in your UI or data model

          const itemWithUpdates = estimateItemsWithUpdatedLinkedAnnotations.get(formulaEvaluationResultWithContext.itemKey);
          const passWithUpdates = itemWithUpdates.updatedPasses.get(formulaEvaluationResultWithContext.passNumber);
          const formulaResult = formulaEvaluationResultWithContext.result;
          if (formulaResult) {
            if (formulaResult.errors?.length) {
              console.log('result.errors', formulaResult.errors);
            }

            if (formulaResult.userErrorMessages?.length) {
              console.log('result.userErrorMessages', formulaResult.userErrorMessages);
            }

            if (formulaResult.userWarningMessages?.length) {
              console.log('result.userWarningMessages', formulaResult.userWarningMessages);
            }

            console.log('result.resultVariableValue', formulaResult.resultVariableValue);
            if (formulaResult.resultVariableValue) {
              passWithUpdates.updatedPassResult = new PassValue(
                formulaResult.resultVariableValue.name, 
                formulaResult.resultVariableValue.unit, 
                formulaResult.resultVariableValue.value, 
                passWithUpdates.originalPass.result?.valueName,
                passWithUpdates.originalPass.result?.drawingId,
                passWithUpdates.originalPass.result?.annotationId,
              );
              passWithUpdates.usedVariableValues = formulaEvaluationResultWithContext.usedVariableValues;
            }
          }
        }
        operationResult.updatedEstimateItems = Array.from(estimateItemsWithUpdatedLinkedAnnotations.values());
        return operationResult;
      }),
      finalize(() => {
        console.log(`[${new Date().toLocaleTimeString()}] finalize`);
        // TODOSS: Stop spinner
      })
    );
  }

  private getAllIndividualEstimateItems(selectedEstimateItems: EstimateItem[]) : Map<string, EstimateItem> {
    const allItems: Map<string, EstimateItem> = new Map();

    // Gather all the items from child items recursively - mainly intended for assemblies
    // TODOSS - check how this works for combined like items, combined totals item etc. 
    const collectItemsRecursively = (item: EstimateItem): void => {
      allItems.set(item.id, item);
      if (item.childItems && item.childItems.length > 0) {
        for (const childItem of item.childItems) {
          collectItemsRecursively(childItem);
        }
      }
    };
    for (const item of selectedEstimateItems) {
      collectItemsRecursively(item);
    }
    return allItems;
  }
  
  private gatherFormulasForUpdatedPasses(
    estimateItemsWithUpdatedLinkedAnnotations: Map<string, EstimateItemWithUpdatedAnnotations>, 
    formulaEngineManager: FormulaEngineManager, 
    allUnitsWithCode: UnitWithCode[], unitWithCodeRepository: RepositoryByKey<UnitWithCode>) : Observable<GatheredFormulaWithContext[]> {
    const formulas$: Observable<GatheredFormulaWithContext>[] = [];
    
    for (const [itemId, itemWithUpdates] of estimateItemsWithUpdatedLinkedAnnotations.entries()) {
      let currentItemFormula$ = null; // Don't retrieve it unless needed

      for (const [passNumber, passWithUpdates] of itemWithUpdates.updatedPasses) {
        let currentPassFormula$ : Observable<Formula> = currentItemFormula$;
        if (passWithUpdates.originalPass.formulaId) {
          // TODOSS - handle the situation where the formula doesn't exist anymore. This is known only later.
          currentPassFormula$ = UpdateEstimateItemsFromLinkedAnnotationsService.getFormulaForPass(
            passWithUpdates.originalPass.formulaId, 
            formulaEngineManager.formulaRepository, allUnitsWithCode, unitWithCodeRepository);        
        } else {
          if (!currentItemFormula$) {
            currentItemFormula$ = UpdateEstimateItemsFromLinkedAnnotationsService.getFormulaForEstimateItem(formulaEngineManager, itemWithUpdates.selectedEstimateItem);            
          }
          currentPassFormula$ = currentItemFormula$; 
        }

        const formulaWithContext$ = currentPassFormula$.pipe(
          tap((formula) => {
            console.log(`Retrieved formula for Item '${itemId}', Pass #${passNumber}:`, formula);
          }),
          map((formula : Formula) => ({
            formula: formula,
            itemKey: itemId, 
            passNumber: passNumber
          }))
        );

        formulas$.push(formulaWithContext$);
      }
    }

    return forkJoin(formulas$); // TODOSS - error handling, maybe use mergeMap, maybe group calls by item to avoid too many parallel calls
  }

  private runFormulaEvaluations(
    estimateItemsWithUpdatedLinkedAnnotations: Map<string,EstimateItemWithUpdatedAnnotations>,
    formulaEngineManager: FormulaEngineManager,
    unitByCodeRepository: RepositoryByKey<UnitWithCode>
  ): Observable<EvaluatedFormulaResultWithContext[]> {
    const formulaEvaluations$: Observable<EvaluatedFormulaResultWithContext>[] = [];

    for (const [itemId, itemWithUpdates] of estimateItemsWithUpdatedLinkedAnnotations.entries()) {
      for (const [passNumber, passWithUpdates] of itemWithUpdates.updatedPasses) {
        const variableValues: VariableValue[] = [];

        for (const passValue of passWithUpdates.originalPass.values) {        
          let actualPassValue = passValue.value;

          const updatedPassValue : PassValueWithUpdatedAnnotation | undefined = passWithUpdates.updatedPassValues.get(passValue.name);
          if (updatedPassValue) {
            actualPassValue = updatedPassValue.updatedPassValue.value;
          }

          const variableValue = new VariableValue(passValue.name, actualPassValue, passValue.unit, passValue.valueName, passValue.drawingId, passValue.annotationId);
          variableValues.push(variableValue);
        }

        const evaluationResult$ = formulaEngineManager.evaluateFormula(passWithUpdates.formula, variableValues, (code: string) => unitByCodeRepository.getByKey(code));

        const evaluationResultWithContext$ = evaluationResult$.pipe(
          map((formulaEvaluationResult : EvaluatedFormulaResult) => ({
            result: formulaEvaluationResult,
            itemKey: itemId, 
            passNumber: passNumber,
            usedVariableValues: variableValues
          }))
        );

        formulaEvaluations$.push(evaluationResultWithContext$);
      }
    }

    return forkJoin(formulaEvaluations$); // TODOSS - error handling, maybe use mergeMap, maybe group calls by item to avoid too many parallel calls
  }

  private getEstimateItemsWithUpdatedAnnotations(
    selectedEstimateItems: Map<string, EstimateItem>, 
    measurementsByIds: Map<string, Measurement>, allUnitsWithCode: UnitWithCode[], unitByCodeRepository: RepositoryByKey<UnitWithCode>
  ): Map<string,EstimateItemWithUpdatedAnnotations> {
    const estimateItemsWithUpdatedLinkedAnnotations = new Map<string,EstimateItemWithUpdatedAnnotations>();
    for (const [itemId, item] of selectedEstimateItems) {
      let passesWithUpdates = new Map<string, PassWithUpdatedAnnotations>();
      for (const [passNumber, pass] of Object.entries(item.passesByNumber)) {
        let passValuesWithUpdatedAnnotations = new Map<string, PassValueWithUpdatedAnnotation>();
        for (const passValue of pass.values) {
          if (passValue.annotationId) { 
            // This pass value is linked to an annotation
            // Find the corresponding measurement
            const correspondingMeasurement: Measurement = measurementsByIds.get(passValue.annotationId);
            if (correspondingMeasurement) {
              if (correspondingMeasurement.isLinked === false) {
                // TODOSS - the annotation is no longer linked, what to do?
                console.error('The annotation itself is no longer linked', correspondingMeasurement);
              }

              // TODOSS - cross check if the unit still matches?
              const measurementValue = this.getAnnotationValueByUnit(this.unitRepository, allUnitsWithCode, correspondingMeasurement, passValue.unit).value;

              if (measurementValue === passValue.value) {
                // No change
              } else {
                passValuesWithUpdatedAnnotations.set(passValue.name, {
                  originalPassValue: passValue,
                  updatedPassValue: new PassValue( // TODOSS - check consistency for other properties
                    passValue.name,
                    passValue.unit,
                    measurementValue,
                    passValue.valueName,
                    passValue.drawingId,
                    passValue.annotationId
                  )
                });
              }

            } else {
              // TODOSS - the annotation doesn't exist anymore
            }
          } else {
            // TODOSS - cross check if we have annotations which are linked but for which the items / passes are gone?
          }
        }

        if (passValuesWithUpdatedAnnotations.size > 0) {
          passesWithUpdates.set(passNumber, {
            originalPass: pass,
            updatedPassValues: passValuesWithUpdatedAnnotations,
            formula: null,
            updatedPassResult: null,
            usedVariableValues: [],
          });
        }
      }

      if (passesWithUpdates.size > 0) {
        estimateItemsWithUpdatedLinkedAnnotations.set(item.id, {
          selectedEstimateItem: item,
          updatedPasses: passesWithUpdates,
          updatedTakeoffQuantity: null,
        });
      }
    }

    return estimateItemsWithUpdatedLinkedAnnotations;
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
      const formula = UpdateEstimateItemsFromLinkedAnnotationsService.createAutoFormulaFromFormulaId(formulaId, allUnitsWithCode, unitByCodeRepository);
      return of(formula);
    } else {
      return formulaRepository.getById(formulaId);
    }
  }

  // TODOSS - copied from takeoff-calculator.component
  private static createAutoFormulaFromFormulaId(formulaId: string, allUnitsWithCode: UnitWithCode[], unitByCodeRepository: RepositoryByKey<UnitWithCode>): Formula {
    let formula: Formula = undefined;
    let unit = Formula.decomposeAutoFormulaId(formulaId);
    const unitNumber = allUnitsWithCode.find((unitWithCode) => unitWithCode.code === "");
    const unitTypeNameOfNumber = unitNumber?.unitTypeDisplayName;
    formula = FormulaTools.createAutoFormula(
      unit,
      (code: string) => unitByCodeRepository.getByKey(code),
      unitTypeNameOfNumber
    );

    return formula;
  }

  // TODOSS - copied from takeoff-calculator.component
  private getAnnotationValueByUnit(unitRepository: UnitRepository, allUnitsWithCode: UnitWithCode[], measurement: Measurement, unit: string): { value: number, unit: string, annotationUnitTypeName: string } {
    let result = { value: 0, unit: "", annotationUnitTypeName: "" };
    
    const unitByCode = allUnitsWithCode.find(unitByCode => unitByCode.code === unit);
    if (unitByCode) {
      result = this.getAnnotationValueByUnitTypeName(unitRepository, measurement, unit, unitByCode.unitTypeDisplayName);
    }

    return result;
  }

  // TODOSS - copied from takeoff-calculator.component
  private getAnnotationValueByUnitTypeName(unitRepository: UnitRepository, measurement: Measurement, unit: string, unitTypeDisplayName: string): { value: number, unit: string, annotationUnitTypeName: string } {
    let value: number;
    let annotationUnitTypeName = "";

    if (unit && unitTypeDisplayName) {
      if (unitTypeDisplayName === UnitTypeTypeName.Length) {
        const length = measurement.length;
        if (length !== 0)
          value = unitRepository.doUnitConversion(length, this.getDrawingLengthUnit(), unit); 

        annotationUnitTypeName = UnitTypeTypeName.Length;
      } else if (unitTypeDisplayName === UnitTypeTypeName.Area) {
        const area = measurement.area;
        if (area !== 0)
          value = unitRepository.doUnitConversion(area, this.getDrawingAreaUnit(), unit);

        annotationUnitTypeName = UnitTypeTypeName.Area;
      } else if (unitTypeDisplayName === UnitTypeTypeName.Count) {
        const count = measurement.count;
        if (count !== 0)
          value = unitRepository.doUnitConversion(count, this.getDrawingCountUnit(), unit);

        annotationUnitTypeName = UnitTypeTypeName.Count;
      }
    }

    return { value: value, unit: unit, annotationUnitTypeName: annotationUnitTypeName };
  }

  // TODOSS - copied from takeoff-calculator.component
  private getDrawingAreaUnit(): string {
    // Since we only support imperial, we always have only 'sqft' from canvas.
    return "sqft";
  }

  // TODOSS - copied from takeoff-calculator.component
  private getDrawingLengthUnit(): string {
    // Since we only support imperial, we always have only 'ft' from canvas.
    return "ft";
  }

  // TODOSS - copied from takeoff-calculator.component
  private getDrawingCountUnit(): string {
    return "each";
  }
}