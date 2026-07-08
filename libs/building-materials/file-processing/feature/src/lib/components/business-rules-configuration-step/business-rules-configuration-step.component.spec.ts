import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesConfigurationStepComponent } from './business-rules-configuration-step.component';
import {
  CalculationChangesResponse,
  DATA_TYPE_LABELS,
  FileCalculation,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { EMPTY, Observable, Subject, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

describe('BusinessRulesConfigurationStepComponent', () => {
  let component: BusinessRulesConfigurationStepComponent;
  let fixture: ComponentFixture<BusinessRulesConfigurationStepComponent>;

  type CalcWithPk = FileCalculation & { isPrimaryKey: boolean };

  const mockCalculations: CalcWithPk[] = [
    {
      targetField: 'GTIN',
      dataType: 'string',
      sourceFields: [
        {
          name: '12 digits UPC',
          sampleValues: ['690291087745', '690291087639', '690291087647'],
        },
      ],
      formula: 'LPAD(COALESCE(NULLIF(TRIM("12 Digit UPC"), ""), TRIM("UPC")), 14, "0")',
      isPrimaryKey: false,
    },
    {
      targetField: 'VENDOR_CATALOG_NO',
      dataType: 'string',
      sourceFields: [
        {
          name: '10 Digit Part Number',
          sampleValues: ['0161012206', '016100220143343443532424232', '016100220143343443532424232'],
        },
      ],
      formula: 'LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO',
      isPrimaryKey: false,
    },
    {
      targetField: 'PS_GROUP',
      dataType: 'string',
      sourceFields: [
        {
          name: 'Product Service Group',
          sampleValues: ['006', '0048', '0067'],
        },
      ],
      formula: null,
      isPrimaryKey: false,
    },
    {
      targetField: 'MULTI_SOURCE',
      dataType: 'string',
      sourceFields: [
        { name: 'Field1', sampleValues: ['a', 'b'] },
        { name: 'Field2', sampleValues: ['c', 'd'] },
        { name: 'Field3', sampleValues: ['e'] },
      ],
      formula: 'CONCAT(Field1, Field2)',
      isPrimaryKey: false,
    },
  ];

  async function setupComponent(
    calculations: CalcWithPk[] | null = mockCalculations,
    overrides?: {
      saveAndConfirmCalculationsSuccess$?: Subject<void>;
      saveAndConfirmCalculationsFailure$?: Subject<{ error: string }>;
      getCalculationsSuccess$?: Subject<void>;
      getCalculationsFailure$?: Subject<void>;
      getCalculationChangesSuccess$?: Subject<{ changes: CalculationChangesResponse }>;
      getCalculationChangesFailure$?: Subject<{ error: string }>;
      calculationChanges$?: Observable<CalculationChangesResponse | null>;
      primaryKeyTargetFields$?: Observable<string[]>;
      targetFields$?: Observable<{ name: string }[]>;
      fileId?: string | null;
    }
  ) {
    const saveAndConfirmCalculationsSuccess$ = overrides?.saveAndConfirmCalculationsSuccess$ ?? new Subject<void>();
    const saveAndConfirmCalculationsFailure$ =
      overrides?.saveAndConfirmCalculationsFailure$ ?? new Subject<{ error: string }>();
    const getCalculationsSuccess$ = overrides?.getCalculationsSuccess$ ?? new Subject<void>();
    const getCalculationsFailure$ = overrides?.getCalculationsFailure$ ?? new Subject<void>();
    const getCalculationChangesSuccess$ =
      overrides?.getCalculationChangesSuccess$ ?? new Subject<{ changes: CalculationChangesResponse }>();
    const getCalculationChangesFailure$ = overrides?.getCalculationChangesFailure$ ?? new Subject<{ error: string }>();
    const fileId = overrides?.fileId !== undefined ? overrides.fileId : 'test-file-id';
    const mockFacade = {
      calculations$: of(calculations),
      getCalculations: jest.fn(),
      saveAndConfirmCalculations: jest.fn(),
      togglePrimaryKey: jest.fn(),
      saveAndConfirmCalculationsSuccess$: saveAndConfirmCalculationsSuccess$.asObservable(),
      saveAndConfirmCalculationsFailure$: saveAndConfirmCalculationsFailure$.asObservable(),
      getCalculationsSuccess$: getCalculationsSuccess$.asObservable() as any,
      getCalculationsFailure$: getCalculationsFailure$.asObservable() as any,
      getCalculationChanges: jest.fn(),
      getCalculationChangesSuccess$: getCalculationChangesSuccess$.asObservable(),
      getCalculationChangesFailure$: getCalculationChangesFailure$.asObservable(),
      calculationChanges$:
        overrides?.calculationChanges$ ??
        of({
          hasChanges: false,
          fileId: '',
          primaryKeyChanges: [],
          mappingChanges: [],
          calculationChanges: [],
        }),
      primaryKeyTargetFields$: overrides?.primaryKeyTargetFields$ ?? of([]),
      targetFields$: overrides?.targetFields$ ?? of([]),
      setPendingCalculationFields: jest.fn(),
      getTargetFields: jest.fn(),
    } as unknown as jest.Mocked<FileProcessingFacade>;

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BusinessRulesConfigurationStepComponent],
      providers: [
        { provide: FileProcessingFacade, useValue: mockFacade },
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              snapshot: {
                paramMap: {
                  get: jest.fn().mockReturnValue(fileId),
                },
              },
            },
          },
        },
        StepStrategyRegistryService,
        FileProcessingStepLoadingService,
        FileProcessingToastService,
      ],
    }).compileComponents();

    const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
    const testComponent = testFixture.componentInstance;
    testFixture.detectChanges();

    return {
      fixture: testFixture,
      component: testComponent,
      mockFacade,
      saveAndConfirmCalculationsSuccess$,
      saveAndConfirmCalculationsFailure$,
      getCalculationsSuccess$,
      getCalculationsFailure$,
      getCalculationChangesSuccess$,
      getCalculationChangesFailure$,
    };
  }

  beforeEach(async () => {
    const setup = await setupComponent();
    fixture = setup.fixture;
    component = setup.component;
  });

  it('should create when component is initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should expose DATA_TYPE_LABELS as dataTypeLabels property', () => {
    expect(component.dataTypeLabels).toBe(DATA_TYPE_LABELS);
  });

  it('should call getCalculations with fileId on ngOnInit', async () => {
    const { mockFacade } = await setupComponent();
    expect(mockFacade.getCalculations).toHaveBeenCalledWith('test-file-id');
  });

  it('should map calculationRows from calculations preserving all source fields', () => {
    const rows = component.calculationRows();

    expect(rows.length).toBe(4);
    expect(rows[0].targetField).toBe('GTIN');
    expect(rows[0].sourceFields).toEqual(mockCalculations[0].sourceFields);
    expect(rows[0].formula).toBe(mockCalculations[0].formula);
  });

  it('should set extraFieldsTooltip to empty string when only one source field', () => {
    const rows = component.calculationRows();
    expect(rows[0].extraFieldsTooltip).toBe('');
  });

  it('should build extraFieldsTooltip for extra source fields as name(sampleValues) per line', () => {
    const rows = component.calculationRows();
    const multiRow = rows.find((r) => r.targetField === 'MULTI_SOURCE')!;

    expect(multiRow.extraFieldsTooltip).toBe('Field2(c, d)\nField3(e)');
  });

  it('should build hiddenSamplesTooltip joining hidden sample values with newlines', () => {
    const rows = component.calculationRows();
    const row = rows.find((r) => r.targetField === 'GTIN')!;

    expect(row.hiddenSamplesTooltip(1)).toBe('690291087639\n690291087647');
    expect(row.hiddenSamplesTooltip(2)).toBe('690291087647');
    expect(row.hiddenSamplesTooltip(3)).toBe('');
  });

  it('should return empty string for hiddenSamplesTooltip when sourceFields is empty', async () => {
    const { component: newComponent } = await setupComponent([
      { targetField: 'EMPTY', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
    ]);

    const rows = newComponent.calculationRows();
    expect(rows[0].hiddenSamplesTooltip(0)).toBe('');
  });

  it('should handle undefined sourceFields when building required rule and tooltip values', async () => {
    const calculationsWithMissingSourceFields = [
      {
        targetField: 'MISSING_SOURCE_FIELDS',
        dataType: 'string',
        sourceFields: undefined,
        formula: null,
        isPrimaryKey: false,
      },
    ] as unknown as CalcWithPk[];

    const { component: newComponent } = await setupComponent(calculationsWithMissingSourceFields);

    const rows = newComponent.calculationRows();
    expect(rows[0].isRequiredRule).toBe(false);
    expect(rows[0].extraFieldsTooltip).toBe('');
    expect(rows[0].hiddenSamplesTooltip(0)).toBe('');
  });

  it('should call getCalculations with null when route has no fileId', async () => {
    const { mockFacade } = await setupComponent(mockCalculations, { fileId: null });

    expect(mockFacade.getCalculations).toHaveBeenCalledWith(null);
  });

  it('should preserve formula and dataType on each calculation row', () => {
    const rows = component.calculationRows();
    const noFormulaRow = rows.find((r) => r.targetField === 'PS_GROUP')!;

    expect(noFormulaRow.formula).toBeNull();
    expect(noFormulaRow.dataType).toBe('string');
  });

  it('should map multiple source fields correctly preserving sourceFields array', async () => {
    const multiSourceCalculation: CalcWithPk[] = [
      {
        targetField: 'COMBINED_FIELD',
        dataType: 'string',
        sourceFields: [
          { name: 'Field1', sampleValues: ['a'] },
          { name: 'Field2', sampleValues: ['b'] },
        ],
        formula: 'CONCAT(Field1, Field2)',
        isPrimaryKey: false,
      },
    ];

    const { component: newComponent } = await setupComponent(multiSourceCalculation);
    const rows = newComponent.calculationRows();

    expect(rows[0].sourceFields).toEqual(multiSourceCalculation[0].sourceFields);
    expect(rows[0].extraFieldsTooltip).toBe('Field2(b)');
  });

  it('should return empty array when calculations is empty array', async () => {
    const { component: newComponent } = await setupComponent([]);

    const rows = newComponent.calculationRows();
    expect(rows).toEqual([]);
  });

  it('should return empty array when calculations is null', async () => {
    const { component: newComponent } = await setupComponent(null);

    const rows = newComponent.calculationRows();
    expect(rows).toEqual([]);
  });

  describe('FileProcessingStepStrategy signals', () => {
    it('should have isSaving as false by default', async () => {
      const { component: c } = await setupComponent();

      expect(c.isSaving()).toBe(false);
    });

    it('should have isContinueDisabled as true by default when no PK fields are selected', async () => {
      const { component: c } = await setupComponent();

      expect(c.isContinueDisabled()).toBe(true);
    });

    it('should have isContinueDisabled as false when at least one PK field is selected and no pending rows', async () => {
      const { component: c } = await setupComponent(
        [{ targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false }],
        { primaryKeyTargetFields$: of(['COMPLETE']) }
      );

      expect(c.isContinueDisabled()).toBe(false);
    });

    it('should have hasDraftSave as false', async () => {
      const { component: c } = await setupComponent();

      expect(c.hasDraftSave()).toBe(false);
    });

    it('should have collapsedSampleValues as empty object by default', async () => {
      const { component: c } = await setupComponent();

      expect(c.collapsedSampleValues()).toEqual({});
    });

    it('should have visibleValuesCount as empty object by default', async () => {
      const { component: c } = await setupComponent();

      expect(c.visibleValuesCount()).toEqual({});
    });
  });

  describe('ngOnInit — registry', () => {
    it('should register itself with StepStrategyRegistryService', async () => {
      await setupComponent();
      const registry = TestBed.inject(StepStrategyRegistryService);

      expect(registry.currentStrategy()).toBeTruthy();
    });
  });

  describe('onContinue()', () => {
    it('should set isSaving to true and call getCalculationChanges with fileId', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onContinue();

      expect(c.isSaving()).toBe(true);
      expect(mockFacade.getCalculationChanges).toHaveBeenCalledWith('test-file-id');
    });

    it('should not set isSaving or call getCalculationChanges when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      expect(c.isSaving()).toBe(false);

      c.onContinue();

      expect(c.isSaving()).toBe(false);
      expect(mockFacade.getCalculationChanges).not.toHaveBeenCalled();
    });
  });

  describe('saveAndConfirmCalculationsSuccess$ subscription', () => {
    it('should set isSaving to false and notify registry when success emits', async () => {
      const saveAndConfirmCalculationsSuccess$ = new Subject<void>();
      const { component: c } = await setupComponent(mockCalculations, { saveAndConfirmCalculationsSuccess$ });
      const registry = TestBed.inject(StepStrategyRegistryService);
      const notifySpy = jest.spyOn(registry, 'notifySuccess');
      c.isSaving.set(true);

      saveAndConfirmCalculationsSuccess$.next();

      expect(c.isSaving()).toBe(false);
      expect(notifySpy).toHaveBeenCalled();
    });
  });

  describe('saveAndConfirmCalculationsFailure$ subscription', () => {
    it('should set isSaving to false when failure emits', async () => {
      const saveAndConfirmCalculationsFailure$ = new Subject<{ error: string }>();
      const { component: c } = await setupComponent(mockCalculations, { saveAndConfirmCalculationsFailure$ });
      c.isSaving.set(true);

      saveAndConfirmCalculationsFailure$.next({ error: 'test error' });

      expect(c.isSaving()).toBe(false);
    });
  });

  describe('step loading', () => {
    it('should call markLoading on init', async () => {
      const markLoadingSpy = jest.spyOn(FileProcessingStepLoadingService.prototype, 'markLoading');

      await setupComponent();

      expect(markLoadingSpy).toHaveBeenCalled();
    });

    it('should call markLoaded when getCalculations succeeds', async () => {
      const getCalculationsSuccess$ = new Subject<void>();
      await setupComponent(mockCalculations, { getCalculationsSuccess$ });
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getCalculationsSuccess$.next();

      expect(markLoadedSpy).toHaveBeenCalled();
    });

    it('should call markLoaded when getCalculations fails', async () => {
      const getCalculationsFailure$ = new Subject<void>();
      await setupComponent(mockCalculations, { getCalculationsFailure$ });
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getCalculationsFailure$.next();

      expect(markLoadedSpy).toHaveBeenCalled();
    });

    it('should not call markLoaded before getCalculations responds', async () => {
      await setupComponent();
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      // neither success nor failure emitted — markLoaded must not fire
      expect(markLoadedSpy).not.toHaveBeenCalled();
    });

    it('should call markLoaded on destroy', async () => {
      const { fixture: f } = await setupComponent();
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      f.destroy();

      expect(markLoadedSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should clear the registry on destroy', async () => {
      const { fixture: f } = await setupComponent();
      const registry = TestBed.inject(StepStrategyRegistryService);

      f.destroy();

      expect(registry.currentStrategy()).toBeNull();
    });
  });

  describe('togglePk()', () => {
    it('should call togglePrimaryKey on the facade with the provided targetField', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.togglePk('UPC');

      expect(mockFacade.togglePrimaryKey).toHaveBeenCalledWith('UPC');
    });
  });

  describe('calculationRows() — PK sort order', () => {
    it('should place PK rows before non-PK rows', async () => {
      const calcWithPk: CalcWithPk[] = [
        { targetField: 'GTIN', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
        { targetField: 'UPC', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: true },
        { targetField: 'Price', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ];

      const { component: c } = await setupComponent(calcWithPk);
      const rows = c.calculationRows();

      expect(rows[0].targetField).toBe('UPC');
      expect(rows[1].targetField).toBe('GTIN');
      expect(rows[2].targetField).toBe('Price');
    });

    it('should preserve original order when no rows are PK', async () => {
      const rows = component.calculationRows();

      expect(rows[0].targetField).toBe('GTIN');
      expect(rows[1].targetField).toBe('VENDOR_CATALOG_NO');
    });

    it('should place the most recently assigned PK at the top of the PK group', async () => {
      const calcs: CalcWithPk[] = [
        { targetField: 'GTIN', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: true },
        { targetField: 'UPC', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: true },
        { targetField: 'Price', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ];

      // GTIN was assigned first, UPC was assigned most recently (last in array = highest index)
      const { component: c } = await setupComponent(calcs, {
        primaryKeyTargetFields$: of(['GTIN', 'UPC']),
      });
      const rows = c.calculationRows();

      expect(rows[0].targetField).toBe('UPC');
      expect(rows[1].targetField).toBe('GTIN');
      expect(rows[2].targetField).toBe('Price');
    });
  });

  describe('calculationRows() — canTogglePk', () => {
    it('should set canTogglePk to true for server rows that have source fields and primaryKeyEligible is true', async () => {
      const { component: c } = await setupComponent(
        [
          {
            targetField: 'GTIN',
            dataType: 'string',
            sourceFields: [{ name: 'UPC', sampleValues: [] }],
            formula: null,
            isPrimaryKey: false,
          },
        ],
        { targetFields$: of([{ name: 'GTIN', dataType: 'string', required: false, primaryKeyEligible: true }]) }
      );

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.canTogglePk).toBe(true);
    });

    it('should set canTogglePk to false for server rows that have source fields but primaryKeyEligible is false', async () => {
      const { component: c } = await setupComponent(
        [
          {
            targetField: 'GTIN',
            dataType: 'string',
            sourceFields: [{ name: 'UPC', sampleValues: [] }],
            formula: null,
            isPrimaryKey: false,
          },
        ],
        { targetFields$: of([{ name: 'GTIN', dataType: 'string', required: false, primaryKeyEligible: false }]) }
      );

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.canTogglePk).toBe(false);
    });

    it('should set canTogglePk to false for server rows with no source fields', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'EMPTY', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      const row = c.calculationRows().find((r) => r.targetField === 'EMPTY')!;
      expect(row.canTogglePk).toBe(false);
    });

    it('should set canTogglePk to false for added rows', async () => {
      const { component: c } = await setupComponent([]);

      c.addTargetField('NEW_FIELD');

      const row = c.calculationRows().find((r) => r.targetField === 'NEW_FIELD')!;
      expect(row.canTogglePk).toBe(false);
    });
  });

  describe('isContinueDisabled() — pending rows', () => {
    it('should be true when required rule rows exist even when a PK is assigned', async () => {
      const calcWithRequiredRule: CalcWithPk[] = [
        {
          targetField: 'MULTI_NO_FORMULA',
          dataType: 'string',
          sourceFields: [
            { name: 'F1', sampleValues: [] },
            { name: 'F2', sampleValues: [] },
          ],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithRequiredRule, {
        primaryKeyTargetFields$: of(['MULTI_NO_FORMULA']),
      });

      expect(c.pendingRows().length).toBeGreaterThan(0);
      expect(c.isContinueDisabled()).toBe(true);
    });

    it('should be false when PK is assigned and no pending rows exist', async () => {
      const { component: c } = await setupComponent(
        [{ targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false }],
        { primaryKeyTargetFields$: of(['COMPLETE']) }
      );

      expect(c.pendingRows().length).toBe(0);
      expect(c.isContinueDisabled()).toBe(false);
    });

    it('should be true when an added row exists even when a PK is assigned', async () => {
      const { component: c } = await setupComponent(
        [{ targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false }],
        { primaryKeyTargetFields$: of(['COMPLETE']) }
      );

      c.addTargetField('NEW_FIELD');

      expect(c.isContinueDisabled()).toBe(true);
    });
  });

  describe('availableTargetFields()', () => {
    it('should return empty array when targetFields$ is empty', () => {
      expect(component.availableTargetFields()).toEqual([]);
    });

    it('should exclude fields already present in calculationRows', async () => {
      const { component: c } = await setupComponent(mockCalculations, {
        targetFields$: of([{ name: 'GTIN' }, { name: 'NEW_FIELD' }, { name: 'VENDOR_CATALOG_NO' }]),
      });

      const available = c.availableTargetFields();
      expect(available).toContain('NEW_FIELD');
      expect(available).not.toContain('GTIN');
      expect(available).not.toContain('VENDOR_CATALOG_NO');
    });

    it('should return fields sorted alphabetically', async () => {
      const { component: c } = await setupComponent([], {
        targetFields$: of([{ name: 'ZEBRA' }, { name: 'APPLE' }, { name: 'MANGO' }]),
      });

      expect(c.availableTargetFields()).toEqual(['APPLE', 'MANGO', 'ZEBRA']);
    });
  });

  describe('addButtonDisabled()', () => {
    it('should be true when no available target fields', () => {
      expect(component.addButtonDisabled()).toBe(true);
    });

    it('should be false when available target fields exist', async () => {
      const { component: c } = await setupComponent([], {
        targetFields$: of([{ name: 'FIELD_A' }]),
      });

      expect(c.addButtonDisabled()).toBe(false);
    });
  });

  describe('pendingRows() and pendingCount()', () => {
    it('should return empty array and zero count when no rows are pending or required', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);
      expect(c.pendingRows()).toEqual([]);
      expect(c.pendingCount()).toBe(0);
    });

    it('should include added rows with isPending true', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);
      c.addTargetField('NEW_TARGET');

      expect(c.pendingRows().length).toBe(1);
      expect(c.pendingRows()[0].targetField).toBe('NEW_TARGET');
      expect(c.pendingCount()).toBe(1);
    });

    it('should include rows with multiple source fields and no formula as required rule', async () => {
      const calcWithRequiredRule: CalcWithPk[] = [
        {
          targetField: 'REQUIRED_MULTI',
          dataType: 'string',
          sourceFields: [
            { name: 'F1', sampleValues: [] },
            { name: 'F2', sampleValues: [] },
          ],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithRequiredRule);

      expect(c.pendingRows().length).toBe(1);
      expect(c.pendingRows()[0].targetField).toBe('REQUIRED_MULTI');
    });

    it('should not treat multi-source rows with a formula as required', () => {
      const row = component.calculationRows().find((r) => r.targetField === 'MULTI_SOURCE');

      expect(row?.isRequiredRule).toBe(false);
    });
  });

  describe('addTargetField()', () => {
    it('should add a row with isPending true, isPrimaryKey false, and canTogglePk false', () => {
      component.addTargetField('NEW_FIELD');

      const row = component.calculationRows().find((r) => r.targetField === 'NEW_FIELD');
      expect(row).toBeDefined();
      expect(row!.isPending).toBe(true);
      expect(row!.isPrimaryKey).toBe(false);
      expect(row!.canTogglePk).toBe(false);
    });

    it('should add multiple fields independently', () => {
      component.addTargetField('FIELD_A');
      component.addTargetField('FIELD_B');

      const pendingRows = component.calculationRows().filter((r) => r.isPending);
      expect(pendingRows.length).toBe(2);
    });

    it('should set empty sourceFields, empty dataType, and null formula on the added row', () => {
      component.addTargetField('FRESH_FIELD');

      const row = component.calculationRows().find((r) => r.targetField === 'FRESH_FIELD')!;
      expect(row.sourceFields).toEqual([]);
      expect(row.dataType).toBe('');
      expect(row.formula).toBeNull();
    });

    it('should populate dataType from targetFields when field is found', async () => {
      const { component: c } = await setupComponent([], {
        targetFields$: of([{ name: 'FIELD_WITH_TYPE', dataType: 'number' }] as { name: string; dataType?: string }[]),
      });

      c.addTargetField('FIELD_WITH_TYPE');

      const row = c.calculationRows().find((r) => r.targetField === 'FIELD_WITH_TYPE')!;
      expect(row.dataType).toBe('number');
    });

    it('should set empty dataType when field is not found in targetFields', async () => {
      const { component: c } = await setupComponent([], {
        targetFields$: of([{ name: 'OTHER_FIELD', dataType: 'string' }] as { name: string; dataType?: string }[]),
      });

      c.addTargetField('NOT_IN_TARGET_FIELDS');

      const row = c.calculationRows().find((r) => r.targetField === 'NOT_IN_TARGET_FIELDS')!;
      expect(row.dataType).toBe('');
    });
  });

  describe('deleteRow()', () => {
    it('should remove the added row from calculationRows', () => {
      component.addTargetField('TO_DELETE');

      component.deleteRow({ targetField: 'TO_DELETE', isPending: true });

      expect(component.calculationRows().find((r) => r.targetField === 'TO_DELETE')).toBeUndefined();
    });

    it('should dismiss server-side row from calculationRows', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      c.deleteRow({ targetField: 'SERVER_ROW', isPending: false });

      expect(c.calculationRows().find((r) => r.targetField === 'SERVER_ROW')).toBeUndefined();
    });

    it('should show a success toast with the field name and removal message', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');
      component.addTargetField('TO_DELETE');

      component.deleteRow({ targetField: 'TO_DELETE', isPending: true });

      expect(showSpy).toHaveBeenCalledWith({
        fieldName: 'TO_DELETE',
        message: ' field was removed',
        type: ToastNotificationType.Success,
      });
    });
  });

  describe('deleteRequiredRow()', () => {
    it('should hide the server row from calculationRows', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      c.deleteRequiredRow('SERVER_ROW');

      expect(c.calculationRows().find((r) => r.targetField === 'SERVER_ROW')).toBeUndefined();
    });

    it('should not affect other server rows', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'KEEP', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
        { targetField: 'REMOVE', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      c.deleteRequiredRow('REMOVE');

      expect(c.calculationRows().find((r) => r.targetField === 'KEEP')).toBeDefined();
      expect(c.calculationRows().find((r) => r.targetField === 'REMOVE')).toBeUndefined();
    });
  });

  describe('confirmDeleteRequiredRow()', () => {
    it('should dismiss the server row from calculationRows', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);

      c.confirmDeleteRequiredRow('SERVER_ROW');

      expect(c.calculationRows().find((r) => r.targetField === 'SERVER_ROW')).toBeUndefined();
    });

    it('should show a success toast with fieldName and removal message', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'GTIN', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      c.confirmDeleteRequiredRow('GTIN');

      expect(showSpy).toHaveBeenCalledWith({
        fieldName: 'GTIN',
        message: ' field was removed',
        type: ToastNotificationType.Success,
      });
    });

    it('should close the dropdown menu by setting menuVisible to false', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'DROPDOWN_TEST', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);
      const mockDropdown = document.createElement('div') as unknown as HTMLElement & { menuVisible: boolean };
      mockDropdown.setAttribute('data-field', 'DROPDOWN_TEST');
      mockDropdown.menuVisible = true;
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropdown);

      c.confirmDeleteRequiredRow('DROPDOWN_TEST');

      expect(mockDropdown.menuVisible).toBe(false);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });
  });

  describe('cancelDeleteRequiredRow()', () => {
    it('should not throw when called with targetField', () => {
      expect(() => component.cancelDeleteRequiredRow('GTIN')).not.toThrow();
    });

    it('should close the dropdown menu by setting menuVisible to false', () => {
      const mockDropdown = document.createElement('div') as unknown as HTMLElement & { menuVisible: boolean };
      mockDropdown.setAttribute('data-field', 'CANCEL_TEST');
      mockDropdown.menuVisible = true;
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDropdown);

      component.cancelDeleteRequiredRow('CANCEL_TEST');

      expect(mockDropdown.menuVisible).toBe(false);
    });

    it('should not throw when dropdown is not found', () => {
      jest.spyOn(document, 'querySelector').mockReturnValue(null);

      expect(() => component.cancelDeleteRequiredRow('NON_EXISTENT')).not.toThrow();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });
  });

  describe('saveAndConfirmCalculationsFailure$ — error toast', () => {
    it('should show an error toast with the failure message', async () => {
      const saveAndConfirmCalculationsFailure$ = new Subject<{ error: string }>();
      await setupComponent(mockCalculations, { saveAndConfirmCalculationsFailure$ });
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      saveAndConfirmCalculationsFailure$.next({ error: 'Server error' });

      expect(showSpy).toHaveBeenCalledWith({
        message: 'Server error',
        type: ToastNotificationType.Error,
      });
    });
  });

  describe('effect — setPendingCalculationFields', () => {
    it('should call setPendingCalculationFields with empty array on init when no pending rows', async () => {
      const { mockFacade } = await setupComponent([
        { targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);

      expect(mockFacade.setPendingCalculationFields).toHaveBeenCalledWith([]);
    });

    it('should update setPendingCalculationFields with pending field names when a row is added', async () => {
      const { component: c, fixture: f, mockFacade } = await setupComponent();

      c.addTargetField('PENDING_FIELD');
      f.detectChanges();

      const calls = (mockFacade.setPendingCalculationFields as jest.Mock).mock.calls;
      const latestArgs = calls.at(-1)?.[0] as string[];
      expect(latestArgs).toContain('PENDING_FIELD');
    });
  });

  describe('getTargetFields()', () => {
    it('should call getTargetFields with fileId when fileId is present', async () => {
      const { mockFacade } = await setupComponent();

      expect(mockFacade.getTargetFields).toHaveBeenCalledWith('test-file-id');
    });

    it('should not call getTargetFields when fileId is null', async () => {
      const { mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      expect(mockFacade.getTargetFields).not.toHaveBeenCalled();
    });
  });

  describe('getCalculationChangesSuccess$ — with changes', () => {
    it('should set isSaving to false when changes are received', async () => {
      const getCalculationChangesSuccess$ = new Subject<{ changes: CalculationChangesResponse }>();
      const { component: c } = await setupComponent(mockCalculations, { getCalculationChangesSuccess$ });

      c.onContinue();
      expect(c.isSaving()).toBe(true);

      getCalculationChangesSuccess$.next({
        changes: {
          hasChanges: true,
          fileId: 'test-file-id',
          primaryKeyChanges: [],
          mappingChanges: [],
          calculationChanges: [],
        },
      });

      expect(c.isSaving()).toBe(false);
    });

    it('should open update dictionary modal when hasChanges is true', async () => {
      const getCalculationChangesSuccess$ = new Subject<{ changes: CalculationChangesResponse }>();
      const { component: c, fixture: f } = await setupComponent(mockCalculations, { getCalculationChangesSuccess$ });

      const mockModal = { openModal: jest.fn() };
      jest.spyOn(c, 'updateDictionaryModal').mockReturnValue(mockModal as any);

      getCalculationChangesSuccess$.next({
        changes: {
          hasChanges: true,
          fileId: 'test-file-id',
          primaryKeyChanges: [{ previousPrimaryKeys: ['OldPK'], newPrimaryKey: ['NewPK'] }],
          mappingChanges: [],
          calculationChanges: [],
        },
      });

      expect(mockModal.openModal).toHaveBeenCalled();
    });

    it('should proceed with save directly when hasChanges is false', async () => {
      const getCalculationChangesSuccess$ = new Subject<{ changes: CalculationChangesResponse }>();
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { getCalculationChangesSuccess$ });

      getCalculationChangesSuccess$.next({
        changes: {
          hasChanges: false,
          fileId: 'test-file-id',
          primaryKeyChanges: [],
          mappingChanges: [],
          calculationChanges: [],
        },
      });

      expect(mockFacade.saveAndConfirmCalculations).toHaveBeenCalledWith('test-file-id', []);
    });
  });

  describe('getCalculationChangesFailure$ — error toast', () => {
    it('should show an error toast with the failure message', async () => {
      const getCalculationChangesFailure$ = new Subject<{ error: string }>();
      await setupComponent(mockCalculations, { getCalculationChangesFailure$ });
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      getCalculationChangesFailure$.next({ error: 'Failed to get calculation changes' });

      expect(showSpy).toHaveBeenCalledWith({
        message: 'Failed to get calculation changes',
        type: ToastNotificationType.Error,
      });
    });

    it('should set isSaving to false on failure', async () => {
      const getCalculationChangesFailure$ = new Subject<{ error: string }>();
      const { component: c } = await setupComponent(mockCalculations, { getCalculationChangesFailure$ });

      c.onContinue();
      expect(c.isSaving()).toBe(true);

      getCalculationChangesFailure$.next({ error: 'Network error' });

      expect(c.isSaving()).toBe(false);
    });
  });

  describe('onConfirmDictionaryUpdate()', () => {
    it('should call saveAndConfirmCalculations with fileId and excluded fields', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onConfirmDictionaryUpdate();

      expect(mockFacade.saveAndConfirmCalculations).toHaveBeenCalledWith('test-file-id', []);
    });

    it('should set isSaving to true when proceeding with save', async () => {
      const { component: c } = await setupComponent();

      c.onConfirmDictionaryUpdate();

      expect(c.isSaving()).toBe(true);
    });

    it('should include dismissed fields in excludedFields when saving', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.deleteRow({ targetField: 'GTIN', isPending: false });
      c.onConfirmDictionaryUpdate();

      expect(mockFacade.saveAndConfirmCalculations).toHaveBeenCalledWith('test-file-id', ['GTIN']);
    });

    it('should not call saveAndConfirmCalculations or set isSaving when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      expect(c.isSaving()).toBe(false);

      c.onConfirmDictionaryUpdate();

      expect(c.isSaving()).toBe(false);
      expect(mockFacade.saveAndConfirmCalculations).not.toHaveBeenCalled();
    });
  });

  describe('needsBusinessRule and isRequiredRule flags', () => {
    it('should set needsBusinessRule to true for single source field without formula', async () => {
      const calcWithSingleSource: CalcWithPk[] = [
        {
          targetField: 'SINGLE_SOURCE',
          dataType: 'string',
          sourceFields: [{ name: 'Field1', sampleValues: ['a', 'b'] }],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSingleSource);
      const row = c.calculationRows().find((r) => r.targetField === 'SINGLE_SOURCE')!;

      expect(row.needsBusinessRule).toBe(true);
    });

    it('should set isRequiredRule to false for single source field without formula', async () => {
      const calcWithSingleSource: CalcWithPk[] = [
        {
          targetField: 'SINGLE_SOURCE',
          dataType: 'string',
          sourceFields: [{ name: 'Field1', sampleValues: ['a', 'b'] }],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSingleSource);
      const row = c.calculationRows().find((r) => r.targetField === 'SINGLE_SOURCE')!;

      expect(row.isRequiredRule).toBe(false);
    });

    it('should set needsBusinessRule to true for multiple source fields without formula', async () => {
      const calcWithMultipleSources: CalcWithPk[] = [
        {
          targetField: 'MULTI_SOURCE',
          dataType: 'string',
          sourceFields: [
            { name: 'Field1', sampleValues: ['a'] },
            { name: 'Field2', sampleValues: ['b'] },
          ],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithMultipleSources);
      const row = c.calculationRows().find((r) => r.targetField === 'MULTI_SOURCE')!;

      expect(row.needsBusinessRule).toBe(true);
    });

    it('should set isRequiredRule to true for multiple source fields without formula', async () => {
      const calcWithMultipleSources: CalcWithPk[] = [
        {
          targetField: 'MULTI_SOURCE',
          dataType: 'string',
          sourceFields: [
            { name: 'Field1', sampleValues: ['a'] },
            { name: 'Field2', sampleValues: ['b'] },
          ],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithMultipleSources);
      const row = c.calculationRows().find((r) => r.targetField === 'MULTI_SOURCE')!;

      expect(row.isRequiredRule).toBe(true);
    });

    it('should set needsBusinessRule to false when formula exists', async () => {
      const calcWithFormula: CalcWithPk[] = [
        {
          targetField: 'WITH_FORMULA',
          dataType: 'string',
          sourceFields: [{ name: 'Field1', sampleValues: ['a'] }],
          formula: 'TRIM(Field1)',
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithFormula);
      const row = c.calculationRows().find((r) => r.targetField === 'WITH_FORMULA')!;

      expect(row.needsBusinessRule).toBe(false);
    });

    it('should set isRequiredRule to false when formula exists even with multiple sources', async () => {
      const calcWithFormula: CalcWithPk[] = [
        {
          targetField: 'MULTI_WITH_FORMULA',
          dataType: 'string',
          sourceFields: [
            { name: 'Field1', sampleValues: ['a'] },
            { name: 'Field2', sampleValues: ['b'] },
          ],
          formula: 'CONCAT(Field1, Field2)',
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithFormula);
      const row = c.calculationRows().find((r) => r.targetField === 'MULTI_WITH_FORMULA')!;

      expect(row.isRequiredRule).toBe(false);
    });

    it('should set needsBusinessRule to false when no source fields', async () => {
      const calcWithNoSource: CalcWithPk[] = [
        {
          targetField: 'NO_SOURCE',
          dataType: 'string',
          sourceFields: [],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithNoSource);
      const row = c.calculationRows().find((r) => r.targetField === 'NO_SOURCE')!;

      expect(row.needsBusinessRule).toBe(false);
    });

    it('should set needsBusinessRule to false for added rows', () => {
      component.addTargetField('NEW_FIELD');
      const row = component.calculationRows().find((r) => r.targetField === 'NEW_FIELD')!;

      expect(row.needsBusinessRule).toBe(false);
    });

    it('should not include single-source rows without formula in pendingRows', async () => {
      const calcWithSingleSource: CalcWithPk[] = [
        {
          targetField: 'SINGLE_SOURCE',
          dataType: 'string',
          sourceFields: [{ name: 'Field1', sampleValues: ['a'] }],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSingleSource);

      const pendingTargetFields = c.pendingRows().map((r) => r.targetField);
      expect(pendingTargetFields).not.toContain('SINGLE_SOURCE');
    });

    it('should include multi-source rows without formula in pendingRows', async () => {
      const calcWithMultipleSources: CalcWithPk[] = [
        {
          targetField: 'MULTI_SOURCE',
          dataType: 'string',
          sourceFields: [
            { name: 'Field1', sampleValues: ['a'] },
            { name: 'Field2', sampleValues: ['b'] },
          ],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithMultipleSources);

      const pendingTargetFields = c.pendingRows().map((r) => r.targetField);
      expect(pendingTargetFields).toContain('MULTI_SOURCE');
    });
  });
});
