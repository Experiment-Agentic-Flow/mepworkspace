import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FormulaRepository, FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { UnitOfMeasureAndMetadata, UnitRepository, UnitService } from '@hcworkspace/ecui/shared/units/data-access';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EvaluatedFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { Pass, PassType, PassValue } from '../../../../data/pass';
import { EstimateItem } from '../../../../data/estimate-item';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UpdateFromOutOfSyncMeasurementsResult } from './update-from-out-of-sync-measurements-result.model';
import { PassValueWithOutOfSyncMeasurement } from './pass-value-with-out-of-sync-measurement.interface';
import { PassWithOutOfSyncMeasurements } from './pass-with-out-of-sync-measurements.interface';
import { StateService as ApplicationServicesStateService } from '../../../../application-services/state.service';
import { MockService } from 'ng-mocks';

describe('LinkedMeasurementsService', () => {
  let service: LinkedMeasurementsService;

  let measurementsApiMock: jest.Mocked<MeasurementsApi>;
  let formulaRepoMock: jest.Mocked<FormulaRepository>;
  let unitServiceMock: jest.Mocked<UnitService>;
  let formulaEngineManagerMock: {
    formulaRepository: FormulaRepository;
    evaluateFormula: jest.SpyInstance;
  };
  let assemblyFormulaRepository: jest.Mocked<AssemblyFormulaRepository>;

  let applicationServicesStateService = MockService(ApplicationServicesStateService);

  applicationServicesStateService.getDrawingAreaUnit = () => {
    return 'sqft';
  };
  applicationServicesStateService.getDrawingLengthUnit = () => {
    return 'ft';
  };
  applicationServicesStateService.getDrawingCountUnit = () => {
    return 'each';
  };

  beforeEach(() => {
    measurementsApiMock = { getMeasurementsByEstimateId: jest.fn() } as jest.Mocked<MeasurementsApi>;
    formulaRepoMock = { getById: jest.fn() } as jest.Mocked<FormulaRepository>;
    unitServiceMock = { getUnitsMetaData: jest.fn() } as jest.Mocked<UnitService>;

    const unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata = {
      uom: [
        {
          id: '222c01eb-d9cf-459a-8fa4-fe3119aae280',
          name: 'Count',
          code: 'count',
          unitSystemId: '8fc22d2e-2fe1-44da-b095-511117c2a3b7',
          unitSystemIndex: 0,
          unitTypeId: 'cf78f8e9-4391-478b-ad4f-f344f665eca2',
          defaultConversionUnitCode: '',
          aliasCodes: 'cnt',
          definition: '',
          convertMultiply: 1.0,
          convertDivide: 1.0,
          dimensionLength: 0,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
          isDefault: true,
          isDeleted: false,
          isBaseUnit: true,
        },
        {
          id: '2a872d8b-fa05-42f8-90b2-e2bb5f30e80a',
          name: 'Each',
          code: 'each',
          unitSystemId: '8fc22d2e-2fe1-44da-b095-511117c2a3b7',
          unitSystemIndex: 0,
          unitTypeId: 'cf78f8e9-4391-478b-ad4f-f344f665eca2',
          defaultConversionUnitCode: '',
          aliasCodes: 'ea, EA',
          definition: '1*count',
          convertMultiply: 1.0,
          convertDivide: 1.0,
          dimensionLength: 0,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
          isDefault: true,
          isDeleted: false,
          isBaseUnit: false,
        },
        {
          id: 'a13bde1f-057b-4537-8d3e-cbdc9e4d4a8f',
          name: 'Feet',
          code: 'ft',
          unitSystemId: '03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d',
          unitSystemIndex: 2,
          unitTypeId: 'b977471c-fe25-41ad-aab5-7f7af8dff7b2',
          defaultConversionUnitCode: 'm',
          aliasCodes: 'FT',
          definition: '0.3048*m',
          convertMultiply: 0.3048,
          convertDivide: 1.0,
          dimensionLength: 1,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
          isDefault: true,
          isDeleted: false,
          isBaseUnit: false,
        },
        {
          id: '44c45139-123c-431d-8e92-013f3aed2a44',
          name: 'Square Feet',
          code: 'sqft',
          unitSystemId: '03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d',
          unitSystemIndex: 2,
          unitTypeId: '22c80a4c-4d3b-49b8-80ec-3abc898e9a54',
          defaultConversionUnitCode: 'm2',
          aliasCodes: 'sf, SF',
          definition: '1*ft^2',
          convertMultiply: 0.09290304,
          convertDivide: 1.0,
          dimensionLength: 2,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
          isDefault: true,
          isDeleted: false,
          isBaseUnit: false,
        },
      ],
      unitType: [
        {
          id: 'cf78f8e9-4391-478b-ad4f-f344f665eca2',
          typeName: 'Count',
          localizedTypeName: 'Count',
          iconName: 'hashtag',
          dimensionLength: 0,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
        },
        {
          id: 'b977471c-fe25-41ad-aab5-7f7af8dff7b2',
          typeName: 'Length',
          localizedTypeName: 'Length',
          iconName: 'measure-vertical',
          dimensionLength: 1,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
        },
        {
          id: '22c80a4c-4d3b-49b8-80ec-3abc898e9a54',
          typeName: 'Area',
          localizedTypeName: 'Area',
          iconName: 'design',
          dimensionLength: 2,
          dimensionTime: 0,
          dimensionWeight: 0,
          dimensionMoney: 0,
        },
      ],
      unitSystem: [
        {
          id: '8fc22d2e-2fe1-44da-b095-511117c2a3b7',
          systemIndex: 0,
          systemName: 'None',
          localizedSystemName: 'None',
        },
        {
          id: '2f5de8bb-60bc-4357-b993-2c7ed877225d',
          systemIndex: 1,
          systemName: 'Metric',
          localizedSystemName: 'Metric',
        },
        {
          id: '03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d',
          systemIndex: 2,
          systemName: 'US Customary',
          localizedSystemName: 'US Customary',
        },
      ],
    };
    unitServiceMock.getUnitsMetaData.mockReturnValue(of(unitOfMeasureAndMetadata)); // Default to empty units, override in tests as needed

    formulaRepoMock.getById.mockReturnValue(of(null));

    formulaEngineManagerMock = {
      formulaRepository: formulaRepoMock,
      evaluateFormula: jest.fn(),
    };

    assemblyFormulaRepository = {
      getAssemblyMemberFormulaById: jest.fn(),
      getAssemblyFormulaById: jest.fn(),
    } as jest.Mocked<AssemblyFormulaRepository>;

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
        { provide: ApplicationServicesStateService, useValue: applicationServicesStateService },
        { provide: MeasurementsApi, useValue: measurementsApiMock },
        { provide: FormulaEngineManager, useValue: formulaEngineManagerMock },
        { provide: AssemblyFormulaRepository, useValue: assemblyFormulaRepository },
        // use the actual unit repository since it is easier to mock the units service (it actually returns copies of the real units)
        UnitRepository,
        { provide: UnitService, useValue: unitServiceMock },
      ],
    });

    service = TestBed.inject(LinkedMeasurementsService);
  });

  describe('getUpdatedValuesFromOutOfSyncMeasurements', () => {
    it('should return empty result when no estimate items are provided', fakeAsync(() => {
      let actualResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map()).subscribe((result) => {
        actualResult = result;
      });
      expect(actualResult.itemsWithOutOfSyncMeasurements.length).toBe(0);
    }));

    it('should compute updated pass values when one pass measurement is out of sync', fakeAsync(() => {
      const estimateItem = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'm1')])
      );

      const estimateItemsById = new Map<string, EstimateItem>([[estimateItem.id, estimateItem]]);

      const measurement: Measurement = { id: 'm1', length: 15, area: 0, count: 0, isLinked: true } as Measurement;

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 20, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 15 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of([measurement]));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1', name: 'F1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(of(createFormulaResult(20, 'ft')));

      let actualResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);

      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalled();
    }));

    it('should compute updated pass values for two passes in the same item', fakeAsync(() => {
      // Item with two passes, both have one pass value linked to different measurements
      const estimateItem = createEstimateItem(
        'i1',
        createPass('formula-1', 11 + 5, 'ft', [new PassValue('L1', 'ft', 11, 'Length', 'drawing1', 'm1')]),
        createPass('formula-2', 22 + 5, 'ft', [new PassValue('L2', 'ft', 22, 'Length', 'drawing1', 'm2')])
      );

      const estimateItemsById = new Map<string, EstimateItem>([[estimateItem.id, estimateItem]]);

      const measurements: Measurement[] = [
        { id: 'm1', length: 111, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'm2', length: 222, area: 0, count: 0, isLinked: true } as Measurement,
      ];

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) => {
        if (id === 'formula-1') return of({ id: 'formula-1', name: 'F1' } as unknown as Formula);
        if (id === 'formula-2') return of({ id: 'formula-2', name: 'F2' } as unknown as Formula);
        return EMPTY;
      });
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        if (formula.id === 'formula-1') return of(createFormulaResult(111 + 5, 'ft'));
        if (formula.id === 'formula-2') return of(createFormulaResult(222 + 5, 'ft'));
        return EMPTY;
      });

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 111 + 5, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 111 }],
                } as PassWithOutOfSyncMeasurements,
              ],
              [
                '2',
                {
                  updatedPassResult: { value: 222 + 5, unit: 'ft' },
                  updatedPassValues: [{ name: 'L2', value: 222 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      let actualResult: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);
      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-2');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(2);
    }));

    it('should compute updated pass values for one pass with multiple pass values in the same item', fakeAsync(() => {
      const estimateItem = createEstimateItem(
        'i1',
        createPass('formula-1', 100, 'count', [
          new PassValue('L1', 'ft', 11, 'Length', 'drawing1', 'm1'),
          new PassValue('C1', 'count', 22, 'Count', 'drawing1', 'm1'), // Reuses the same annotation
          new PassValue('L2', 'ft', 33, 'Length', 'drawing1', 'm2'),
          new PassValue('C2', 'count', 44, 'Count', 'drawing1', 'm2'), // Reuses the same annotation
          new PassValue('A1', 'area', 55, 'Area', 'drawing1', 'm3'),
        ])
      );

      const estimateItemsById = new Map<string, EstimateItem>([[estimateItem.id, estimateItem]]);

      const measurements: Measurement[] = [
        { id: 'm1', length: 111, area: 0, count: 22, isLinked: true } as Measurement, // Length changes, count
        { id: 'm2', length: 33, area: 0, count: 444, isLinked: true } as Measurement, // Length stays the same, count changes
        { id: 'm3', length: 666, area: 555, count: 0, isLinked: true } as Measurement, // Area changes, the length was not linked
      ];

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1', name: 'F1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) =>
        formula.id === 'formula-1' ? of(createFormulaResult(1000, 'count')) : EMPTY
      );

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 1000, unit: 'count' },
                  updatedPassValues: [
                    { name: 'L1', value: 111 },
                    { name: 'C1', value: 22 },
                    { name: 'L2', value: 33 },
                    { name: 'L2', value: 444 },
                    { name: 'A1', value: 555 },
                  ],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      let actualResult: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);
      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should compute updated pass values for one pass in each of two items', fakeAsync(() => {
      const estimateItem1 = createEstimateItem(
        '1',
        createPass('formula-1', 11 + 5, 'ft', [new PassValue('L1', 'ft', 11, 'Length', 'drawing1', 'm1')])
      );
      const estimateItem2 = createEstimateItem(
        'i2',
        createPass('formula-2', 22 + 5, 'sqft', [new PassValue('A1', 'sqft', 22, 'Area', 'drawing1', 'm2')])
      );

      const estimateItemsById = new Map<string, EstimateItem>([
        [estimateItem1.id, estimateItem1],
        [estimateItem2.id, estimateItem2],
      ]);

      const measurements: Measurement[] = [
        { id: 'm1', length: 111, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'm2', length: 0, area: 222, count: 0, isLinked: true } as Measurement,
      ];

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) => {
        if (id === 'formula-1') return of({ id: 'formula-1', name: 'F1' } as unknown as Formula);
        if (id === 'formula-2') return of({ id: 'formula-2', name: 'F2' } as unknown as Formula);
        return EMPTY;
      });
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        if (formula.id === 'formula-1') return of(createFormulaResult(111 + 5, 'ft'));
        if (formula.id === 'formula-2') return of(createFormulaResult(222 + 5, 'sqft'));
        return EMPTY;
      });

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: estimateItem1,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 111 + 5, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 111 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: estimateItem2,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 222 + 5, unit: 'sqft' },
                  updatedPassValues: [{ name: 'A1', value: 222 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      let actualResult: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);
      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-2');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(2);
    }));

    it('should compute updated pass values only for changed passes (two items, two passes each, one unchanged)', fakeAsync(() => {
      // Item 1: Pass 1 changes, Pass 2 unchanged
      const item1 = createEstimateItem(
        'i1',
        createPass('formula-1', 111 + 5, 'ft', [new PassValue('L1', 'ft', 111, 'Length', 'drawing1', 'm1')]),
        createPass('formula-2', 112 + 5, 'ft', [new PassValue('L2', 'ft', 112, 'Length', 'drawing1', 'm2')])
      );
      // Item 2: Pass 1 unchanged, Pass 2 changes
      const item2 = createEstimateItem(
        'i2',
        createPass('formula-3', 221 + 5, 'sqft', [new PassValue('A1', 'sqft', 221, 'Area', 'drawing1', 'm3')]),
        createPass('formula-4', 222 + 5, 'sqft', [new PassValue('A2', 'sqft', 222, 'Area', 'drawing1', 'm4')])
      );

      const estimateItemsById = new Map<string, EstimateItem>([
        [item1.id, item1],
        [item2.id, item2],
      ]);

      // Measurements: m1 length updated, m2 area same (so pass 2 of item1 should not appear),
      // m3 count same (pass1 item2 should not appear), m4 area updated (pass2 item2 should appear)
      const measurements: Measurement[] = [
        { id: 'm1', length: 1110, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'm2', length: 112, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'm3', length: 0, area: 221, count: 0, isLinked: true } as Measurement,
        { id: 'm4', length: 0, area: 2220, count: 0, isLinked: true } as Measurement,
      ];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) => {
        if (id === 'formula-1') return of({ id: 'formula-1', name: 'F1' } as unknown as Formula);
        if (id === 'formula-4') return of({ id: 'formula-4', name: 'F4' } as unknown as Formula);
        return EMPTY;
      });
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        if (formula.id === 'formula-1') return of(createFormulaResult(1110 + 5, 'ft'));
        if (formula.id === 'formula-4') return of(createFormulaResult(2220 + 5, 'sqft'));
        return EMPTY;
      });

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item1,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 1110 + 5, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 1110 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: item2,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '2',
                {
                  updatedPassResult: { value: 2220 + 5, unit: 'sqft' },
                  updatedPassValues: [{ name: 'A2', value: 2220 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      let actualResult: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);
      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaRepoMock.getById).not.toHaveBeenCalledWith('formula-2');
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-4');
      expect(formulaRepoMock.getById).not.toHaveBeenCalledWith('formula-3');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(2);
    }));

    it('should retrieve assembly formula for header and update member passes', fakeAsync(() => {
      // Simulate assembly header (no formulaId on pass, relies on assemblyFormulaRepository)
      const header = createAssemblyHeader(
        'header1',
        'assembly1',
        createPass(null, 11 + 5, 'ft', [new PassValue('Lh1', 'ft', 11, 'Length', 'drawing1', 'mh1')])
      );
      const member1 = createAssemblyMember(
        'member1',
        'assembly1',
        'assembly1-member1',
        createPass(null, 22 + 5, 'ft', [new PassValue('Lm1', 'ft', 22, 'Length', 'drawing1', 'mm1')])
      );
      const member2 = createAssemblyMember(
        'member2',
        'assembly1',
        'assembly1-member2',
        createPass(null, 33 + 5, 'sqft', [new PassValue('Am2', 'sqft', 33, 'Area', 'drawing1', 'mm2')])
      );

      const estimateItemsById = new Map<string, EstimateItem>([
        [header.id, header],
        [member1.id, member1],
        [member2.id, member2],
      ]);

      const measurements: Measurement[] = [
        { id: 'mh1', length: 111, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'mm1', length: 222, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'mm2', length: 0, area: 333, count: 0, isLinked: true } as Measurement,
      ];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));

      // Assembly header formula retrieval via assemblyFormulaRepository
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(
        of({ id: 'assembly1-formula', name: 'Assembly1Formula' } as unknown as Formula)
      );
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockImplementation(
        (_assemblyId: string, memberId: string) => {
          if (memberId === 'assembly1-member1')
            return of({ id: 'assembly1-member1-formula', name: 'Assembly1Member1Formula' } as unknown as Formula);
          if (memberId === 'assembly1-member2')
            return of({ id: 'assembly1-member2-formula', name: 'Assembly1Member2Formula' } as unknown as Formula);
          return EMPTY;
        }
      );

      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        if (formula.id === 'assembly1-formula') return of(createFormulaResult(111 + 5, 'ft'));
        if (formula.id === 'assembly1-member1-formula') return of(createFormulaResult(222 + 5, 'ft'));
        if (formula.id === 'assembly1-member2-formula') return of(createFormulaResult(333 + 5, 'sqft'));
        return EMPTY;
      });

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: header,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 111 + 5, unit: 'ft' },
                  updatedPassValues: [{ name: 'Lh1', value: 111 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: member1,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 222 + 5, unit: 'ft' },
                  updatedPassValues: [{ name: 'Lm1', value: 222 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: member2,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 333 + 5, unit: 'sqft' },
                  updatedPassValues: [{ name: 'Am2', value: 333 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      let actualResult: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);
      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(assemblyFormulaRepository.getAssemblyFormulaById).toHaveBeenCalledWith('assembly1');
      expect(assemblyFormulaRepository.getAssemblyMemberFormulaById).toHaveBeenCalledWith(
        'assembly1',
        'assembly1-member1'
      );
      expect(assemblyFormulaRepository.getAssemblyMemberFormulaById).toHaveBeenCalledWith(
        'assembly1',
        'assembly1-member2'
      );
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(3);
    }));

    it('should return empty result when items have no linked annotations', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 10)]),
        createPass('formula-1', 20, 'ft', [new PassValue('L2', 'ft', 20)])
      );
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of([]));
      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();
      expect(result.itemsWithOutOfSyncMeasurements.length).toBe(0);
      expect(formulaEngineManagerMock.evaluateFormula).not.toHaveBeenCalled();
    }));

    it('should propagate error when measurements retrieval fails', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'mx')])
      );
      const retrievalError = new Error('measurements failed');
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(throwError(() => retrievalError));
      let receivedError: any;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe({
        next: () => fail('unexpected, the error should be propagated'),
        error: (e) => (receivedError = e),
      });
      tick();
      expect(receivedError).toBe(retrievalError);
    }));

    it('should mark pass value with failure when linked annotation measurement is missing', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 100, 'ft', [
          new PassValue('L1', 'ft', 11, 'Length', 'drawing1', 'm-missing'),
          new PassValue('L2', 'ft', 22, 'Length', 'drawing1', 'm2'),
        ]),
        createPass('formula-2', 100, 'ft', [new PassValue('L3', 'ft', 33, 'Length', 'drawing1', 'm-missing')])
      );
      // Return measurements that do NOT include m-missing
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([
          { id: 'other', length: 5, area: 0, count: 0, isLinked: true } as Measurement,
          { id: 'm2', length: 222, area: 0, count: 0, isLinked: true } as Measurement,
        ])
      );
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1', name: 'F1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) =>
        formula.id === 'formula-1' ? of(createFormulaResult(150, 'ft')) : EMPTY
      );

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 150, unit: 'ft' },
                  updatedPassValues: [
                    { name: 'L1', value: 11 },
                    { name: 'L2', value: 222 },
                  ],
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    [
                      'L1',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.linkedMeasurementNotFound',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                    ['L2', { updatedMeasurementValue: 222, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: null,
                } as PassWithOutOfSyncMeasurements,
              ],
              [
                '2',
                {
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    [
                      'L3',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.linkedMeasurementNotFound',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.linkedMeasurementNotFound',
                  updatedPassResult: null,
                  updatedPassValues: null,
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      let actualResult: UpdateFromOutOfSyncMeasurementsResult;
      service
        .getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]]))
        .subscribe((r) => (actualResult = r));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);

      expect(measurementsApiMock.getMeasurementsByEstimateId).toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaRepoMock.getById).not.toHaveBeenCalledWith('formula-2');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should still process measurement even if isLinked is false (console warning)', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 15, area: 0, count: 0, isLinked: false } as Measurement];
      jest.spyOn(console, 'warn');
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1', name: 'F1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(of(createFormulaResult(20, 'ft')));

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      expect(console.warn).toHaveBeenCalled();
      expect(result.itemsWithOutOfSyncMeasurements.length).toBe(1);
      const passEntry = result.itemsWithOutOfSyncMeasurements[0].passes.get('1');
      expect(passEntry.updatedPassValues.find((v) => v.name === 'L1').value).toBe(15);
    }));

    it('should set failureReason when pass unit is unknown', fakeAsync(() => {
      // Create an item with a pass value whose unit is not in metadata. Can happen if the unit is renamed or deleted.
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'missingUnit', 10, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 25, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));

      // Since the unit is unknown, value retrieval will fail -> outOfSyncPassValues has failureReason and pass skipped from evaluation
      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    [
                      'L1',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.passUnitNotRecognized',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.passUnitNotRecognized',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expectedResult, result);

      expect(formulaRepoMock.getById).not.toHaveBeenCalledWith('formula-1');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(0);
    }));

    it('should set failureReason when expected measurements have zero value', fakeAsync(() => {
      // length pass value, measurement length = 0 triggers zero-value failure
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [
          new PassValue('L1', 'ft', 11, 'Length', 'drawing1', 'm1'),
          new PassValue('A1', 'sqft', 22, 'Area', 'drawing1', 'm1'),
          new PassValue('C1', 'count', 33, 'Count', 'drawing1', 'm1'), // No updates, has value
          new PassValue('C2', 'count', 44, 'Count', 'drawing1', 'm2'),
        ])
      );
      const measurements: Measurement[] = [
        { id: 'm1', length: 0, area: 0, count: 33, isLinked: true } as Measurement,
        { id: 'm2', length: 1, area: 2, count: 0, isLinked: true } as Measurement,
      ];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1', name: 'F1' } as unknown as Formula) : EMPTY
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    [
                      'L1',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.measurementUnitDoesntMatchPass Length',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                    [
                      'A1',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.measurementUnitDoesntMatchPass Area',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                    [
                      'C2',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.measurementUnitDoesntMatchPass Count',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.measurementUnitDoesntMatchPass Length',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expectedResult, result);

      expect(formulaRepoMock.getById).not.toHaveBeenCalledWith('formula-1');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(0);
    }));

    it('should set failureReason when formula repository getById errors', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-err', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 25, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-err' ? throwError(() => new Error('Formula retrieval exception')) : EMPTY
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    ['L1', { updatedMeasurementValue: 25, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.formulaRetrievalError',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).not.toHaveBeenCalled();
    }));

    it('should set failureReason when assembly header or member formula retrieval errors with partial success', fakeAsync(() => {
      const header = createAssemblyHeader(
        'header1',
        'assembly1',
        createPass(null, 100, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'mh1')])
      );
      const member1 = createAssemblyMember(
        'member1',
        'assembly1',
        'assembly1-member1',
        createPass(null, 100, 'ft', [new PassValue('L1', 'ft', 20, 'Length', 'drawing1', 'mm1')])
      );
      const member2 = createAssemblyMember(
        'member2',
        'assembly1',
        'assembly1-member2',
        createPass(null, 100, 'ft', [new PassValue('L1', 'ft', 20, 'Length', 'drawing1', 'mm1')])
      );
      const member3 = createAssemblyMember(
        'member3',
        'assembly1',
        'assembly1-member3',
        createPass(null, 100, 'ft', [new PassValue('L1', 'ft', 20, 'Length', 'drawing1', 'mm1')])
      );
      const measurements: Measurement[] = [
        { id: 'mh1', length: 50, area: 0, count: 0, isLinked: true } as Measurement,
        { id: 'mm1', length: 60, area: 0, count: 0, isLinked: true } as Measurement,
      ];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(
        throwError(() => new Error('header retrieval fail'))
      );
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockImplementation(
        (_assemblyId: string, memberId: string) => {
          if (memberId === 'assembly1-member1') return throwError(() => new Error('member retrieval fail'));
          if (memberId === 'assembly1-member2')
            return of({ id: 'assembly-member2-formula', name: 'AssemblyMember2Formula' } as unknown as Formula);
          if (memberId === 'assembly1-member3') return of(null as unknown as Formula); // Return null instead of throwing
          return EMPTY;
        }
      );
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) =>
        formula.id === 'assembly-member2-formula' ? of(createFormulaResult(150, 'sqft')) : EMPTY
      );

      const items = new Map<string, EstimateItem>([
        [header.id, header],
        [member1.id, member1],
        [member2.id, member2],
        [member3.id, member3],
      ]);

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(items).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: header,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    ['L1', { updatedMeasurementValue: 50, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.formulaRetrievalError',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: member1,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    ['L1', { updatedMeasurementValue: 60, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.formulaRetrievalError',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: member2,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 150, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 60 }],
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    ['L1', { updatedMeasurementValue: 60, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: null,
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: member3,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    ['L1', { updatedMeasurementValue: 60, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.formulaRetrievalError',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should set failureReason when evaluation throws', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 50, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(
        throwError(() => new Error('Formula evaluation exception'))
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    ['L1', { updatedMeasurementValue: 50, failureReason: null } as PassValueWithOutOfSyncMeasurement],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationException Formula evaluation exception',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should set failureReason when formula evaluation result has errors', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 55, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(
        of(createFormulaResultWithErrors({ value: 999, unit: 'ft', errors: [{ message: 'E1' }] }))
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationErrors E1',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should set failureReason when only user errors are present', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 60, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(
        of(createFormulaResultWithErrors({ value: 999, unit: 'ft', userErrors: ['UE1', 'UE2'] }))
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationUserErrorMessages UE1; UE2',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should set failureReason when only user warning messages are present', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 65, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(
        of(createFormulaResultWithErrors({ value: 123, unit: 'ft', userWarnings: ['W1'] }))
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationUserWarningMessages W1',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should set failureReason when evaluation emits null result', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 70, area: 0, count: 0, isLinked: true } as Measurement];

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(of(null));

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationUnknownError',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should concatenate errors, user errors and warnings in failureReason', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')])
      );
      const measurements: Measurement[] = [{ id: 'm1', length: 90, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1' } as unknown as Formula) : EMPTY
      );

      formulaEngineManagerMock.evaluateFormula.mockReturnValue(
        of(
          createFormulaResultWithErrors({ errors: [{ message: 'E1' }], userErrors: ['UE'], userWarnings: ['W1', 'W2'] })
        )
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  updatedPassValues: null,
                  failureReason:
                    'updateFromLinkedMeasurements.formulaEvaluationErrors E1. updateFromLinkedMeasurements.formulaEvaluationUserErrorMessages UE. updateFromLinkedMeasurements.formulaEvaluationUserWarningMessages W1; W2',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should retrieve formulas for more passes than concurrency limit ', fakeAsync(() => {
      const size = 11;
      const passes: Pass[] = [];
      for (let i = 1; i <= size; i++) {
        passes.push(
          createPass('formula-' + i, 10 * i, 'ft', [new PassValue('L' + i, 'ft', i, 'Length', 'drawing1', 'm' + i)])
        );
      }
      const item = createEstimateItem('i1', ...passes);

      const measurements: Measurement[] = [];
      for (let i = 1; i <= size; i++) {
        measurements.push({ id: 'm' + i, length: 100 + i, area: 0, count: 0, isLinked: true } as Measurement);
      }
      formulaRepoMock.getById.mockImplementation((id: string) => {
        const match = id.match(/^formula-(\d+)$/);
        if (match) return of({ id } as unknown as Formula);
        return EMPTY;
      });
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        const match = (formula.id as string).match(/^formula-(\d+)$/);
        if (match) return of(createFormulaResult(200 + parseInt(match[1]), 'ft'));
        return EMPTY;
      });
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      // Expect one item
      expect(result.itemsWithOutOfSyncMeasurements.length).toBe(1);
      const passesMap = result.itemsWithOutOfSyncMeasurements[0].passes;
      expect(passesMap.size).toBe(size);

      for (let i = 1; i <= size; i++) {
        const p = passesMap.get(i.toString());
        expect(p.failureReason).toBeFalsy();
        expect(p.updatedPassResult?.value).toBe(200 + i);
        expect(p.updatedPassValues.length).toBe(1);
        expect(p.updatedPassValues[0].value).toBe(100 + i);
      }
      expect(formulaRepoMock.getById).toHaveBeenCalledTimes(size);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(size);
    }));

    it('should handle interleaved retrieval and evaluation failures under concurrency', fakeAsync(() => {
      // Pass pattern:
      // 1: success
      // 2: formula retrieval failure
      // 3: evaluation failure (throws)
      // 4: success
      // 5: evaluation result with errors
      // 6: success
      const size = 6;
      const passes: Pass[] = [];
      for (let i = 1; i <= size; i++) {
        passes.push(
          createPass('formula-' + i, 10 * i, 'ft', [new PassValue('L' + i, 'ft', i, 'Length', 'drawing1', 'm' + i)])
        );
      }
      const item = createEstimateItem('item', ...passes);
      const measurements: Measurement[] = [];
      for (let i = 1; i <= size; i++) {
        measurements.push({ id: 'm' + i, length: 40 + i, area: 0, count: 0, isLinked: true } as Measurement);
      }
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));

      // Retrieval: make formula-2 fail, others succeed
      formulaRepoMock.getById.mockImplementation((id: string) => {
        if (id === 'formula-2') return throwError(() => new Error('formula retrieval failure'));
        if (['formula-1', 'formula-3', 'formula-4', 'formula-5', 'formula-6'].includes(id))
          return of({ id } as unknown as Formula);
        return EMPTY;
      });

      // Evaluations
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        // 1 success
        if (formula.id === 'formula-1') return of(createFormulaResult(500, 'ft'));
        // 3 throws
        if (formula.id === 'formula-3') return throwError(() => new Error('eval fail'));
        // 4 success
        if (formula.id === 'formula-4') return of(createFormulaResult(600, 'ft'));
        // 5 result with errors
        if (formula.id === 'formula-5') return of(createFormulaResult(0, 'ft', [{ message: 'E5' }]));
        // 6 success
        if (formula.id === 'formula-6') return of(createFormulaResult(700, 'ft'));
        return EMPTY;
      });

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const passesMap = result.itemsWithOutOfSyncMeasurements[0].passes;
      expect(passesMap.size).toBe(6);
      // Pass 2 retrieval failure
      expect(passesMap.get('2').failureReason).toBe('updateFromLinkedMeasurements.formulaRetrievalError');
      expect(passesMap.get('2').updatedPassResult).toBeNull();
      // Pass 3 evaluation failure
      expect(passesMap.get('3').failureReason).toBe(
        'updateFromLinkedMeasurements.formulaEvaluationException eval fail'
      );
      // Pass 5 evaluation result errors
      expect(passesMap.get('5').failureReason).toBe('updateFromLinkedMeasurements.formulaEvaluationErrors E5');
      // Success passes 1,4,6
      ['1', '4', '6'].forEach((id) => {
        const p = passesMap.get(id);
        expect(p.failureReason).toBeFalsy();
        expect(p.updatedPassResult).toBeTruthy();
      });
    }));

    it('should create and evaluate auto formula when pass has auto formula id', fakeAsync(() => {
      const autoFormulaId = '~autoformula:ft';
      const pass = createPass(autoFormulaId, 0, 'ft', [new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm1')]);
      const item = createEstimateItem('i1', pass);

      const measurements: Measurement[] = [{ id: 'm1', length: 50, area: 0, count: 0, isLinked: true } as Measurement];
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of(measurements));
      formulaEngineManagerMock.evaluateFormula.mockImplementation(
        (formula: Formula, variableValues: any, findUnitByCode: (code: string) => any) => {
          const unit = findUnitByCode('ft'); // Should return a valid unit
          expect(unit).toBeTruthy();
          expect(unit.code).toBe('ft');
          expect(unit.name).toBe('Feet');

          expect(formula.id).toBe(autoFormulaId);
          return of(createFormulaResult(500, 'ft'));
        }
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 500, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 50 }],
                  failureReason: null,
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalledTimes(1);
    }));

    it('should set failureReason when auto formula evaluation throws', fakeAsync(() => {
      const autoFormulaId = '~autoformula:ft';
      const pass = createPass(autoFormulaId, 0, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'm1')]);
      const item = createEstimateItem('auto-throw', pass);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([{ id: 'm1', length: 70, area: 0, count: 0, isLinked: true } as Measurement])
      );
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: any) => {
        expect(formula.id).toBe(autoFormulaId);
        return throwError(() => new Error('Auto evaluation failed'));
      });

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(new Map([[item.id, item]])).subscribe((r) => (result = r));
      tick();

      const passResult = result.itemsWithOutOfSyncMeasurements[0].passes.get('1');
      expect(passResult.failureReason).toBe(
        'updateFromLinkedMeasurements.formulaEvaluationException Auto evaluation failed'
      );
      expect(passResult.updatedPassResult).toBeNull();
    }));

    it('member formula retrieval fails while header succeeds', fakeAsync(() => {
      const assemblyHeaderId = 'assembly1';
      const headerItem = createAssemblyHeader(
        'header',
        assemblyHeaderId,
        createPass(null as unknown as string, 15, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'mh')])
      );
      const memberItem = createAssemblyMember(
        'member',
        assemblyHeaderId,
        'assembly1-member1',
        createPass(null as unknown as string, 35, 'ft', [new PassValue('L2', 'ft', 30, 'Length', 'drawing1', 'mm')])
      );
      const estimateItemsById = new Map([
        [headerItem.id, headerItem],
        [memberItem.id, memberItem],
      ]);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([
          { id: 'mh', length: 20, area: 0, count: 0, isLinked: true } as Measurement,
          { id: 'mm', length: 50, area: 0, count: 0, isLinked: true } as Measurement,
        ])
      );
      const headerFormula = { id: 'header-formula' } as unknown as Formula;
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(of(headerFormula));
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockReturnValue(
        throwError(() => new Error('member retrieval failure'))
      );
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) =>
        formula === headerFormula ? of(createFormulaResult(25, 'ft')) : EMPTY
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: headerItem,
            passes: new Map([
              [
                '1',
                {
                  updatedPassResult: { value: 25, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 20 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: memberItem,
            passes: new Map([
              [
                '1',
                {
                  failureReason: 'updateFromLinkedMeasurements.formulaRetrievalError',
                  updatedPassValues: [{ name: 'L2', value: 50 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };
      checkResultMatchesExpected(expected, result);
    }));

    it('header evaluation fails while member succeeds', fakeAsync(() => {
      const assemblyHeaderId = 'assembly1';
      const headerItem = createAssemblyHeader(
        'J2-header',
        assemblyHeaderId,
        createPass(null as unknown as string, 40, 'ft', [new PassValue('L1', 'ft', 35, 'Length', 'drawing1', 'mh')])
      );
      const memberItem = createAssemblyMember(
        'J2-member',
        assemblyHeaderId,
        'assembly1-member1',
        createPass(null as unknown as string, 60, 'ft', [new PassValue('L2', 'ft', 55, 'Length', 'drawing1', 'mm')])
      );
      const estimateItemsById = new Map([
        [headerItem.id, headerItem],
        [memberItem.id, memberItem],
      ]);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([
          { id: 'mh', length: 45, area: 0, count: 0, isLinked: true } as Measurement,
          { id: 'mm', length: 65, area: 0, count: 0, isLinked: true } as Measurement,
        ])
      );
      const headerFormula = { id: 'header-formula' } as unknown as Formula;
      const memberFormula = { id: 'member-formula' } as unknown as Formula;
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(of(headerFormula));
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockReturnValue(of(memberFormula));
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        if (formula === headerFormula) return throwError(() => new Error('header eval fail'));
        if (formula === memberFormula) return of(createFormulaResult(70, 'ft'));
        return EMPTY;
      });

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: headerItem,
            passes: new Map([
              [
                '1',
                {
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationException header eval fail',
                  updatedPassValues: [{ name: 'L1', value: 45 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: memberItem,
            passes: new Map([
              [
                '1',
                {
                  updatedPassResult: { value: 70, unit: 'ft' },
                  updatedPassValues: [{ name: 'L2', value: 65 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };
      checkResultMatchesExpected(expected, result);
    }));

    it('only member returned when header unchanged', fakeAsync(() => {
      const assemblyHeaderId = 'assembly1';
      const headerItem = createAssemblyHeader(
        'header',
        assemblyHeaderId,
        createPass(null as unknown as string, 105, 'ft', [new PassValue('L1', 'ft', 100, 'Length', 'drawing1', 'mh')])
      );
      const memberItem = createAssemblyMember(
        'member',
        assemblyHeaderId,
        'assembly1-member1',
        createPass(null as unknown as string, 55, 'ft', [new PassValue('L2', 'ft', 50, 'Length', 'drawing1', 'mm')])
      );
      const estimateItemsById = new Map([
        [headerItem.id, headerItem],
        [memberItem.id, memberItem],
      ]);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([
          { id: 'mh', length: 100, area: 0, count: 0, isLinked: true } as Measurement,
          { id: 'mm', length: 75, area: 0, count: 0, isLinked: true } as Measurement,
        ])
      );
      const headerFormula = { id: 'header-formula' } as unknown as Formula;
      const memberFormula = { id: 'member-formula' } as unknown as Formula;
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(of(headerFormula));
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockReturnValue(of(memberFormula));
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) =>
        formula === memberFormula ? of(createFormulaResult(80, 'ft')) : EMPTY
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: memberItem,
            passes: new Map([
              [
                '1',
                {
                  updatedPassResult: { value: 80, unit: 'ft' },
                  updatedPassValues: [{ name: 'L2', value: 75 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };
      checkResultMatchesExpected(expected, result);
    }));

    it('only header returned when member unchanged', fakeAsync(() => {
      const assemblyHeaderId = 'assembly1';
      const headerItem = createAssemblyHeader(
        'header',
        assemblyHeaderId,
        createPass(null as unknown as string, 205, 'ft', [new PassValue('L1', 'ft', 200, 'Length', 'drawing1', 'mh')])
      );
      const memberItem = createAssemblyMember(
        'member',
        assemblyHeaderId,
        'assembly1-member1',
        createPass(null as unknown as string, 95, 'ft', [new PassValue('L2', 'ft', 90, 'Length', 'drawing1', 'mm')])
      );
      const estimateItemsById = new Map([
        [headerItem.id, headerItem],
        [memberItem.id, memberItem],
      ]);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([
          { id: 'mh', length: 220, area: 0, count: 0, isLinked: true } as Measurement,
          { id: 'mm', length: 90, area: 0, count: 0, isLinked: true } as Measurement,
        ])
      );
      const headerFormula = { id: 'header-formula' } as unknown as Formula;
      const memberFormula = { id: 'member-formula' } as unknown as Formula;
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(of(headerFormula));
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockReturnValue(of(memberFormula));
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) =>
        formula === headerFormula ? of(createFormulaResult(225, 'ft')) : EMPTY
      );
      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: headerItem,
            passes: new Map([
              [
                '1',
                {
                  updatedPassResult: { value: 225, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 220 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };
      checkResultMatchesExpected(expected, result);
    }));

    it('member evaluation fails while header succeeds', fakeAsync(() => {
      const assemblyHeaderId = 'assembly1';
      const headerItem = createAssemblyHeader(
        'header',
        assemblyHeaderId,
        createPass(null as unknown as string, 305, 'ft', [new PassValue('L1', 'ft', 300, 'Length', 'drawing1', 'mh')])
      );
      const memberItem = createAssemblyMember(
        'member',
        assemblyHeaderId,
        'assembly1-member1',
        createPass(null as unknown as string, 125, 'ft', [new PassValue('L2', 'ft', 120, 'Length', 'drawing1', 'mm')])
      );
      const estimateItemsById = new Map([
        [headerItem.id, headerItem],
        [memberItem.id, memberItem],
      ]);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([
          { id: 'mh', length: 330, area: 0, count: 0, isLinked: true } as Measurement,
          { id: 'mm', length: 150, area: 0, count: 0, isLinked: true } as Measurement,
        ])
      );
      const headerFormula = { id: 'header-formula' } as unknown as Formula;
      const memberFormula = { id: 'member-formula' } as unknown as Formula;
      assemblyFormulaRepository.getAssemblyFormulaById.mockReturnValue(of(headerFormula));
      assemblyFormulaRepository.getAssemblyMemberFormulaById.mockReturnValue(of(memberFormula));
      formulaEngineManagerMock.evaluateFormula.mockImplementation((formula: Formula) => {
        if (formula === headerFormula) return of(createFormulaResult(335, 'ft'));
        if (formula === memberFormula) return throwError(() => new Error('member eval fail'));
        return EMPTY;
      });

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItemsById).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: headerItem,
            passes: new Map([
              [
                '1',
                {
                  updatedPassResult: { value: 335, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 330 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
          {
            estimateItem: memberItem,
            passes: new Map([
              [
                '1',
                {
                  failureReason: 'updateFromLinkedMeasurements.formulaEvaluationException member eval fail',
                  updatedPassValues: [{ name: 'L2', value: 150 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };
      checkResultMatchesExpected(expected, result);
    }));

    it('should ignore pass with empty values (no out-of-sync detection)', fakeAsync(() => {
      const item = createEstimateItem('i1', createPass('formula', 10, 'ft', []));
      const estimateItems = new Map([[item.id, item]]);

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of([]));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula' ? of({ id: 'formula' } as unknown as Formula) : EMPTY
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItems).subscribe((r) => (result = r));
      tick();

      expect(result.itemsWithOutOfSyncMeasurements.length).toBe(0);
    }));

    it('should set zero-value failure when all measurement values are zero', fakeAsync(() => {
      const item = createEstimateItem(
        'i1',
        createPass('formula', 0, 'ft', [new PassValue('A1', 'sqft', 5, 'Area', 'drawing1', 'm')])
      );
      const estimateItems = new Map([[item.id, item]]);

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([{ id: 'm', length: 0, area: 0, count: 0, isLinked: true } as Measurement])
      );
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula' ? of({ id: 'formula' } as unknown as Formula) : EMPTY
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItems).subscribe((r) => (result = r));
      tick();

      const expected: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: item,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: null,
                  outOfSyncPassValues: new Map<string, PassValueWithOutOfSyncMeasurement>([
                    [
                      'A1',
                      {
                        updatedMeasurementValue: null,
                        failureReason: 'updateFromLinkedMeasurements.measurementUnitDoesntMatchPass Area',
                      } as PassValueWithOutOfSyncMeasurement,
                    ],
                  ]),
                  failureReason: 'updateFromLinkedMeasurements.measurementUnitDoesntMatchPass Area',
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      checkResultMatchesExpected(expected, result);
    }));

    it('should be idempotent across two invocations', fakeAsync(() => {
      const pass = createPass('formula', 0, 'ft', [new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'm')]);
      const item = createEstimateItem('i1', pass);
      const estimateItems = new Map([[item.id, item]]);
      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([{ id: 'm', length: 30, area: 0, count: 0, isLinked: true } as Measurement])
      );
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula' ? of({ id: 'formula' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(of(createFormulaResult(35, 'ft')));

      let first: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItems).subscribe((r) => (first = r));
      tick();

      let second: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItems).subscribe((r) => (second = r));
      tick();

      checkResultMatchesExpected(first, second);
    }));

    it('should set failure reason for pass without formulaId (non-assembly)', fakeAsync(() => {
      const pass = createPass(null as unknown as string, 0, 'ft', [
        new PassValue('L1', 'ft', 5, 'Length', 'drawing1', 'm'),
      ]);
      const item = createEstimateItem('i1', pass);
      const estimateItems = new Map([[item.id, item]]);

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(
        of([{ id: 'm', length: 25, area: 0, count: 0, isLinked: true } as Measurement])
      );

      let result: UpdateFromOutOfSyncMeasurementsResult;
      service.getUpdatedValuesFromOutOfSyncMeasurements(estimateItems).subscribe((r) => (result = r));
      tick();

      const passData = result.itemsWithOutOfSyncMeasurements[0].passes.get('1');
      expect(passData.updatedPassResult).toBeNull();
      const pv = passData.outOfSyncPassValues.get('L1');
      expect(pv.updatedMeasurementValue).toBe(25);
      expect(passData.failureReason).toBe('updateFromLinkedMeasurements.formulaRetrievalError');
    }));
  });

  describe('getUpdatedValuesFromOneChangedMeasurement', () => {
    it('should compute updated pass values when one changed measurement is out of sync', fakeAsync(() => {
      // make sure there is a measurement that does not match the measurement we are testing via onlyThisMeasurement
      const estimateItem = createEstimateItem(
        'i1',
        createPass('formula-1', 10, 'ft', [
          new PassValue('L1', 'ft', 10, 'Length', 'drawing1', 'm1'),
          new PassValue('W1', 'ft', 10, 'Width', 'drawing1', 'm2'),
        ])
      );

      const estimateItemsById = new Map<string, EstimateItem>([[estimateItem.id, estimateItem]]);

      const measurement: Measurement = { id: 'm1', count: 5, length: 15, area: 10, isLinked: true } as Measurement;

      const expectedResult: UpdateFromOutOfSyncMeasurementsResult = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem,
            passes: new Map<string, PassWithOutOfSyncMeasurements>([
              [
                '1',
                {
                  updatedPassResult: { value: 20, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 15 }],
                } as PassWithOutOfSyncMeasurements,
              ],
            ]),
          },
        ],
      };

      measurementsApiMock.getMeasurementsByEstimateId.mockReturnValue(of([]));
      formulaRepoMock.getById.mockImplementation((id) =>
        id === 'formula-1' ? of({ id: 'formula-1', name: 'F1' } as unknown as Formula) : EMPTY
      );
      formulaEngineManagerMock.evaluateFormula.mockReturnValue(of(createFormulaResult(20, 'ft')));

      let actualResult;
      service
        .getUpdatedValuesFromOneChangedMeasurement(estimateItemsById, measurement)
        .subscribe((res) => (actualResult = res));
      tick();

      checkResultMatchesExpected(expectedResult, actualResult);

      expect(measurementsApiMock.getMeasurementsByEstimateId).not.toHaveBeenCalled();
      expect(formulaRepoMock.getById).toHaveBeenCalledWith('formula-1');
      expect(formulaEngineManagerMock.evaluateFormula).toHaveBeenCalled();
    }));
  });
});

function createFormulaResult(
  value: number,
  unit: string,
  errors?: { message: string }[],
  userErrors?: string[],
  userWarnings?: string[]
): EvaluatedFormulaResult {
  return {
    resultVariableValue: { value, unit },
    errors: errors || [],
    userErrorMessages: userErrors || [],
    userWarningMessages: userWarnings || [],
  } as EvaluatedFormulaResult;
}

function createFormulaResultWithErrors(options: {
  value?: number;
  unit?: string;
  errors?: { message: string }[];
  userErrors?: string[];
  userWarnings?: string[];
}): EvaluatedFormulaResult {
  return {
    resultVariableValue: options.value !== undefined ? { value: options.value, unit: options.unit || 'ft' } : null,
    errors: options.errors || [],
    userErrorMessages: options.userErrors || [],
    userWarningMessages: options.userWarnings || [],
  } as unknown as EvaluatedFormulaResult;
}

function createPass(formulaId: string, result: number, unit: string, passValues: PassValue[]): Pass {
  const pass: Pass = {
    values: passValues,
    passNumber: 0,
    formulaId,
    result: new PassValue('Result', unit, result),
    type: PassType.Add,
    remark: 'DummyRemark',
  };
  return pass;
}

function createEstimateItem(id: string, ...passes: Pass[]): EstimateItem {
  const estimateItem: EstimateItem = {
    id,
    estimateId: 'est-1',
    passesByNumber: {},
  } as unknown as EstimateItem;
  for (let i = 0; i < passes.length; i++) {
    passes[i].passNumber = i;
    estimateItem.passesByNumber[`${i + 1}`] = passes[i];
  }
  return estimateItem;
}

function createAssemblyMember(
  id: string,
  assemblyHeaderId: string,
  assemblyMemberId: string,
  ...passes: Pass[]
): EstimateItem {
  const estimateItem = createEstimateItem(id, ...passes);
  estimateItem.isAssemblyMember = true;
  estimateItem.assemblyHeaderId = assemblyHeaderId;
  estimateItem.assemblyMemberId = assemblyMemberId;
  return estimateItem;
}

function createAssemblyHeader(id: string, assemblyHeaderId: string, ...passes: Pass[]): EstimateItem {
  const estimateItem = createEstimateItem(id, ...passes);
  estimateItem.isAssemblyHeader = true;
  estimateItem.assemblyHeaderId = assemblyHeaderId;
  return estimateItem;
}

function checkResultMatchesExpected(
  expected: UpdateFromOutOfSyncMeasurementsResult,
  actual: UpdateFromOutOfSyncMeasurementsResult
) {
  expect(actual.itemsWithOutOfSyncMeasurements.length).toBe(expected.itemsWithOutOfSyncMeasurements.length);

  for (let i = 0; i < expected.itemsWithOutOfSyncMeasurements.length; i++) {
    const expectedItem = expected.itemsWithOutOfSyncMeasurements[i];
    const actualItem = actual.itemsWithOutOfSyncMeasurements[i];
    expect(actualItem.estimateItem.id).toBe(expectedItem.estimateItem.id);
    expect(actualItem.passes.size).toBe(expectedItem.passes.size);

    for (const [passNumber, expectedPass] of expectedItem.passes) {
      const actualPass = actualItem.passes.get(passNumber);
      expect(actualPass).toBeTruthy();

      // Compare updated pass result
      if (expectedPass.updatedPassResult) {
        expect(actualPass.updatedPassResult).toBeTruthy();
        expect(actualPass.updatedPassResult.value).toBe(expectedPass.updatedPassResult.value);
        expect(actualPass.updatedPassResult.unit).toBe(expectedPass.updatedPassResult.unit);
      } else {
        expect(actualPass.updatedPassResult).toBeFalsy();
      }
      if (expectedPass.outOfSyncPassValues) {
        expect(actualPass.outOfSyncPassValues.size).toBe(expectedPass.outOfSyncPassValues.size);
        for (const [pvName, expectedPv] of expectedPass.outOfSyncPassValues) {
          const actualPv = actualPass.outOfSyncPassValues.get(pvName);
          expect(actualPv /* pass value ${pvName} not found */).toBeTruthy();
          expect(actualPv.updatedMeasurementValue /* pass value ${pvName} updatedMeasurementValue mismatch */).toBe(
            expectedPv.updatedMeasurementValue
          );
          if (expectedPv.failureReason) {
            expect(actualPv.failureReason /* pass value ${pvName} failureReason mismatch */).toBe(
              expectedPv.failureReason
            );
          } else {
            expect(actualPv.failureReason /* pass value ${pvName} failureReason should be empty */).toBeFalsy();
          }
        }
      }
      if (expectedPass.failureReason) {
        expect(
          actualPass.failureReason /* item ${actualItem.estimateItem.id} pass ${passNumber} failureReason mismatch */
        ).toBe(expectedPass.failureReason);
      } else {
        expect(actualPass.failureReason /* pass ${passNumber} failureReason should be empty */).toBeFalsy();
      }
    }
  }
}
