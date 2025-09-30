import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FormulaEngineManager } from '../../view/formulaengine-manager';
import { UnitDto, UnitOfMeasureAndMetadata, UnitRepository, UnitService, UnitSystemDto, UnitTypeDto, UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { EvaluatedFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { PassValue } from '../../../../data/pass';
import { EstimateItem } from '../../../../data/EstimateItem';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('LinkedMeasurementsService (real UnitRepository)', () => {
  let service: LinkedMeasurementsService;

  let measurementsApiMock: jasmine.SpyObj<MeasurementsApi>;
  let formulaRepoMock: jasmine.SpyObj<FormulaRepository>;
  let unitServiceMock: jasmine.SpyObj<UnitService>;
  let formulaEngineManagerMock: {
    formulaRepository: FormulaRepository;
    assemblyFormulaRepository: {
      getAssemblyMemberFormulaById: jasmine.Spy;
      getAssemblyFormulaById: jasmine.Spy;
    };
    evaluateFormula: jasmine.Spy;
  };

  beforeEach(() => {
    measurementsApiMock = jasmine.createSpyObj<MeasurementsApi>('MeasurementsApi', ['getMeasurementsByEstimateId']);
    formulaRepoMock = jasmine.createSpyObj<FormulaRepository>('FormulaRepository', ['getById']);
    unitServiceMock = jasmine.createSpyObj<UnitService>('UnitService', ['getUnitsMetaData']);

    const unitOfMeasureAndMetadata : UnitOfMeasureAndMetadata = {
        uom: [
          {
            "id": "222c01eb-d9cf-459a-8fa4-fe3119aae280",
            "name": "Count",
            "code": "count",
            "unitSystemId": "8fc22d2e-2fe1-44da-b095-511117c2a3b7",
            "unitSystemIndex": 0,
            "unitTypeId": "cf78f8e9-4391-478b-ad4f-f344f665eca2",
            "defaultConversionUnitCode": "",
            "aliasCodes": "cnt",
            "definition": "",
            "convertMultiply": 1.0,
            "convertDivide": 1.0,
            "dimensionLength": 0,
            "dimensionTime": 0,
            "dimensionWeight": 0,
            "dimensionMoney": 0,
            "isDefault": true,
            "isDeleted": false,
            "isBaseUnit": true,
          },
          {
            "id": "a13bde1f-057b-4537-8d3e-cbdc9e4d4a8f",
            "name": "Feet",
            "code": "ft",
            "unitSystemId": "03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d",
            "unitSystemIndex": 2,
            "unitTypeId": "b977471c-fe25-41ad-aab5-7f7af8dff7b2",
            "defaultConversionUnitCode": "m",
            "aliasCodes": "FT",
            "definition": "0.3048*m",
            "convertMultiply": 0.3048,
            "convertDivide": 1.0,
            "dimensionLength": 1,
            "dimensionTime": 0,
            "dimensionWeight": 0,
            "dimensionMoney": 0,
            "isDefault": true,
            "isDeleted": false,
            "isBaseUnit": false
          },
          {
            "id": "44c45139-123c-431d-8e92-013f3aed2a44",
            "name": "Square Feet",
            "code": "sqft",
            "unitSystemId": "03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d",
            "unitSystemIndex": 2,
            "unitTypeId": "22c80a4c-4d3b-49b8-80ec-3abc898e9a54",
            "defaultConversionUnitCode": "m2",
            "aliasCodes": "sf, SF",
            "definition": "1*ft^2",
            "convertMultiply": 0.09290304,
            "convertDivide": 1.0,
            "dimensionLength": 2,
            "dimensionTime": 0,
            "dimensionWeight": 0,
            "dimensionMoney": 0,
            "isDefault": true,
            "isDeleted": false,
            "isBaseUnit": false,
          },
        ],
        unitType: [
          {
            "id": "cf78f8e9-4391-478b-ad4f-f344f665eca2",
            "typeName": "Count",
            "localizedTypeName": "Count",
            "iconName": "hashtag",
            "dimensionLength": 0,
            "dimensionTime": 0,
            "dimensionWeight": 0,
            "dimensionMoney": 0
          },
          {
            "id": "b977471c-fe25-41ad-aab5-7f7af8dff7b2",
            "typeName": "Length",
            "localizedTypeName": "Length",
            "iconName": "measure-vertical",
            "dimensionLength": 1,
            "dimensionTime": 0,
            "dimensionWeight": 0,
            "dimensionMoney": 0,
          },
          {
            "id": "22c80a4c-4d3b-49b8-80ec-3abc898e9a54",
            "typeName": "Area",
            "localizedTypeName": "Area",
            "iconName": "design",
            "dimensionLength": 2,
            "dimensionTime": 0,
            "dimensionWeight": 0,
            "dimensionMoney": 0
          },
        ],
        unitSystem: 
        [
          {
            "id": "8fc22d2e-2fe1-44da-b095-511117c2a3b7",
            "systemIndex": 0,
            "systemName": "None",
            "localizedSystemName": "None",
          },
          {
            "id": "2f5de8bb-60bc-4357-b993-2c7ed877225d",
            "systemIndex": 1,
            "systemName": "Metric",
            "localizedSystemName": "Metric",
          },
          {
            "id": "03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d",
            "systemIndex": 2,
            "systemName": "US Customary",
            "localizedSystemName": "US Customary"
          }
        ]
      };
    unitServiceMock.getUnitsMetaData.and.returnValue(of(unitOfMeasureAndMetadata)); // Default to empty units, override in tests as needed

    formulaRepoMock.getById.and.returnValue(of(null));
    formulaRepoMock.getById.withArgs('formula-1').and.returnValue(of({ id: 'formula-1', name: 'F1' } as unknown as Formula));
    formulaRepoMock.getById.withArgs('formula-2').and.returnValue(of({ id: 'formula-2', name: 'F2' } as unknown as Formula));
    formulaRepoMock.getById.withArgs('formula-3').and.returnValue(of({ id: 'formula-3', name: 'F3' } as unknown as Formula));

    formulaEngineManagerMock = {
      formulaRepository: formulaRepoMock,
      assemblyFormulaRepository: {
        getAssemblyMemberFormulaById: jasmine.createSpy('getAssemblyMemberFormulaById'),
        getAssemblyFormulaById: jasmine.createSpy('getAssemblyFormulaById')
      },
      evaluateFormula: jasmine.createSpy('evaluateFormula')
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        LinkedMeasurementsService,
        { provide: MeasurementsApi, useValue: measurementsApiMock },
        { provide: FormulaEngineManager, useValue: formulaEngineManagerMock },
        // use the actual unit repository since it is easier to mock the units service (it actually returns copies of the real units)
        UnitRepository,
        { provide: UnitService, useValue: unitServiceMock }        
      ]
    });

    service = TestBed.inject(LinkedMeasurementsService);
  });

  it('should return empty result when no estimate items provided', (done) => {
    service.getUpdatedValuesFromOutOfSyncMeasurements(new Map()).subscribe(result => {
      expect(result.itemsWithOutOfSyncMeasurements.length).toBe(0);
      done();
    });
  });

  fit('should compute updated pass values and result when measurement changed', (done) => {
    // Arrange
    const estimateId = 'est-1';
    const passValue = new PassValue('L1', 'ft', 10, 'Length', 'drawing-1', 'm1');
    const estimateItem: EstimateItem = {
      id: 'item-1',
      estimateId,
      passesByNumber: {
        ['1']: {
          values: [passValue],
            formulaId: 'formula-1',
            result: null
          }
        },
        isAssemblyMember: false,
        isAssemblyHeader: false,
        assemblyHeaderId: null,
        assemblyMemberId: null
    } as unknown as EstimateItem;
    const estimateItemsById = new Map<string, EstimateItem>([[estimateItem.id, estimateItem]]);

    const measurement: Measurement = {
      id: 'm1',
      length: 15,
      area: 0,
      count: 0,
      isLinked: true
    } as unknown as Measurement;

    measurementsApiMock.getMeasurementsByEstimateId.and.returnValue(of([measurement]));

    const evalResult: EvaluatedFormulaResult = {
      resultVariableValue: { value: 20 },
      errors: [],
      userErrorMessages: [],
      userWarningMessages: []
    } as any;
    formulaEngineManagerMock.evaluateFormula.and.returnValue(of(evalResult));

    // Act
    service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe(result => {
      try {
        // Assert
        expect(result.itemsWithOutOfSyncMeasurements.length).toBe(1);
        const itemResult = result.itemsWithOutOfSyncMeasurements[0];
        expect(itemResult.estimateItem.id).toBe('item-1');

        const pass = itemResult.passes.get('1');
        expect(pass).toBeTruthy();

        // Pass value should be detected as out-of-sync (10 -> 15)
        expect(pass.outOfSyncPassValues.size).toBe(1);
        const updatedPv = pass.outOfSyncPassValues.get('L1');
        expect(updatedPv.originalPassValue.value).toBe(10);
        
        for (const [passNumber, pass] of result.itemsWithOutOfSyncMeasurements[0].passes) {
          console.log('passNumber:', passNumber);
          for (const [pvName, pv] of pass.outOfSyncPassValues) {
            console.log(`  pvName: ${pvName}, updatedMeasurementValue: ${pv.updatedMeasurementValue}, failureReason: ${pv.failureReason}`);
          }
          console.log('pass.updatedPassResult:', pass.updatedPassResult);
          console.log('pass.updatedPassValues:', pass.updatedPassValues);
        }
        console.log('updatedPv:', updatedPv);

        expect(updatedPv.updatedMeasurementValue).toBe(15);
        expect(updatedPv.failureReason).toBeFalsy();

        // Formula eval result applied
        expect(pass.updatedPassResult).toBeTruthy();
        expect(pass.updatedPassResult.value).toBe(20);
        expect(pass.failureReason).toBeFalsy();

        // Used pass values (variable list)
        expect(pass.updatedPassValues.length).toBe(1);
        expect(pass.updatedPassValues[0].value).toBe(15);

        // Mocks invoked
        expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalledWith(estimateId);
        expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
        expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalled();

        done();
      } catch (error) {
        done.fail(error);
      }
    });
  });

  // it('should handle multiple items and passes with various formulas', (done) => {
  //   // Reset spies
  //   measurementsApiMock.getMeasurementsByEstimateId.calls.reset();
  //   formulaRepoMock.getById.calls.reset();
  //   formulaEngineManagerMock.evaluateFormula.calls.reset();
  //   unitsServiceMock.getUnitsMetaData.calls.reset();

  //   const estimateId = 'est-multi';
  //   // Item 1
  //   const item1Id = 'item-1';
  //   const item1Pass1Value = new PassValue('L1', 'ft', 10, 'Length', 'drawing-1', 'm1');
  //   const item1Pass2Value = new PassValue('L2', 'ft', 5, 'Length', 'drawing-1', 'm2');
  //   const item1: EstimateItem = {
  //     id: item1Id,
  //     estimateId,
  //     passesByNumber: {
  //       '1': { values: [item1Pass1Value], formulaId: 'formula-1', result: null },
  //       '2': { values: [item1Pass2Value], result: null } // assembly-level
  //     },
  //     isAssemblyMember: false,
  //     isAssemblyHeader: true,
  //     assemblyHeaderId: 'ah-1',
  //     assemblyMemberId: null
  //   } as unknown as EstimateItem;
  //   // Item 2
  //   const item2Id = 'item-2';
  //   const item2Pass1Value = new PassValue('L3', 'ft', 3, 'Length', 'drawing-1', 'm3'); // unchanged
  //   const item2Pass2Value = new PassValue('L4', 'ft', 8, 'Length', 'drawing-1', 'm4'); // will change
  //   const item2: EstimateItem = {
  //     id: item2Id,
  //     estimateId,
  //     passesByNumber: {
  //       '1': { values: [item2Pass1Value], formulaId: 'formula-2', result: null },
  //       '2': { values: [item2Pass2Value], formulaId: 'formula-2', result: null }
  //     },
  //     isAssemblyMember: false,
  //     isAssemblyHeader: false,
  //     assemblyHeaderId: null,
  //     assemblyMemberId: null
  //   } as unknown as EstimateItem;

  //   const estimateItemsMap = new Map<string, EstimateItem>([
  //     [item1Id, item1],
  //     [item2Id, item2]
  //   ]);

  //   const measurements = [
  //     { id: 'm1', length: 15, area: 0, count: 0, isLinked: true },
  //     { id: 'm2', length: 7,  area: 0, count: 0, isLinked: true },
  //     { id: 'm3', length: 3,  area: 0, count: 0, isLinked: true },
  //     { id: 'm4', length: 9,  area: 0, count: 0, isLinked: true }
  //   ] as Measurement[];

  //   const units: UnitWithCode[] = [{ code: 'ft', unitTypeDisplayName: UnitTypeTypeName.Length } as any];
  //   unitsServiceMock.getUnitsMetaData.and.returnValue(of(units));
  //   measurementsApiMock.getMeasurementsByEstimateId.and.returnValue(of(measurements));

  //   const formula1: Formula = { id: 'formula-1' } as any;
  //   const formula2: Formula = { id: 'formula-2' } as any;
  //   const assemblyFormula: Formula = { id: 'assembly-formula' } as any;

  //   formulaRepoMock.getById.and.callFake((id: string) => {
  //     if (id === 'formula-1') return of(formula1);
  //     if (id === 'formula-2') return of(formula2);
  //     return of(null);
  //   });
  //   formulaEngineManagerMock.assemblyFormulaRepository.getAssemblyFormulaById.and.returnValue(of(assemblyFormula));

  //   formulaEngineManagerMock.evaluateFormula.and.callFake((f: Formula) => {
  //     let value = 0;
  //     switch (f?.id) {
  //       case 'formula-1': value = 100; break;
  //       case 'formula-2': value = 200; break;
  //       case 'assembly-formula': value = 300; break;
  //     }
  //     const r: EvaluatedFormulaResult = {
  //       resultVariableValue: { value },
  //       errors: [],
  //       userErrorMessages: [],
  //       userWarningMessages: []
  //     } as any;
  //     return of(r);
  //   });

  //   service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsMap).subscribe(result => {
  //     try {
  //       expect(result.itemsWithOutOfSyncMeasurements.length).toBe(2);
  //       const byId = new Map(result.itemsWithOutOfSyncMeasurements.map(i => [i.estimateItem.id, i]));

  //       const item1Result = byId.get(item1Id);
  //       expect(item1Result.passes.size).toBe(2);
  //       const item1Pass1 = item1Result.passes.get('1');
  //       const item1Pass2 = item1Result.passes.get('2');
  //       expect(item1Pass1.outOfSyncPassValues.get('L1').updatedMeasurementValue).toBe(15);
  //       expect(item1Pass1.updatedPassResult.value).toBe(100);
  //       expect(item1Pass2.outOfSyncPassValues.get('L2').updatedMeasurementValue).toBe(7);
  //       expect(item1Pass2.updatedPassResult.value).toBe(300);

  //       const item2Result = byId.get(item2Id);
  //       expect(item2Result.passes.size).toBe(1);
  //       const item2Pass2 = item2Result.passes.get('2');
  //       expect(item2Pass2.outOfSyncPassValues.get('L4').updatedMeasurementValue).toBe(9);
  //       expect(item2Pass2.updatedPassResult.value).toBe(200);
  //       expect(item2Result.passes.get('1')).toBeUndefined();

  //       expect(formulaRepoMock.getById.calls.allArgs().flat()).toContain('formula-1');
  //       expect(formulaRepoMock.getById.calls.allArgs().flat()).toContain('formula-2');
  //       expect(formulaEngineManagerMock.assemblyFormulaRepository.getAssemblyFormulaById).toHaveBeenCalledWith('ah-1');
  //       expect(formulaEngineManagerMock.evaluateFormula.calls.count()).toBe(3);
  //       done();
  //     } catch (e) {
  //       done.fail(e);
  //     }
  //   });
  // });
});