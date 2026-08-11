import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxSelectBoxComponent } from 'devextreme-angular';
import {
  BusinessRulesConfigurationStepComponent,
  CREATE_NEW_FORMULA_VALUE,
} from './business-rules-configuration-step.component';
import {
  CalculationChangesResponse,
  DATA_TYPE_LABELS,
  FileCalculation,
  ToastNotificationType,
  SIDEBAR_MODE,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { EMPTY, Observable, Subject, of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';
import { FileProcessingStepStateService } from '../../services/file-processing-step-state.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';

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
      getCalculationsSuccess$?: Subject<void>;
      getCalculationsFailure$?: Subject<void>;
      getCalculationChangesSuccess$?: Subject<{ changes: CalculationChangesResponse }>;
      getCalculationChangesFailure$?: Subject<{ error: string }>;
      confirmCalculationsSuccess$?: Subject<void>;
      confirmCalculationsFailure$?: Subject<{ error: string }>;
      calculationChanges$?: Observable<CalculationChangesResponse | null>;
      primaryKeyTargetFields$?: Observable<string[]>;
      targetFields$?: Observable<{ name: string; dataType?: string }[]>;
      fileId?: string | null;
      saveAndConfirmCalculationsFailure$?: Subject<{ error: string }>;
      addedCalculationRows$?: Observable<FileCalculation[]>;
    }
  ) {
    const getCalculationsSuccess$ = overrides?.getCalculationsSuccess$ ?? new Subject<void>();
    const getCalculationsFailure$ = overrides?.getCalculationsFailure$ ?? new Subject<void>();
    const getCalculationChangesSuccess$ =
      overrides?.getCalculationChangesSuccess$ ?? new Subject<{ changes: CalculationChangesResponse }>();
    const getCalculationChangesFailure$ = overrides?.getCalculationChangesFailure$ ?? new Subject<{ error: string }>();
    const confirmCalculationsSuccess$ = overrides?.confirmCalculationsSuccess$ ?? new Subject<void>();
    const saveAndConfirmCalculationsFailure$ =
      overrides?.saveAndConfirmCalculationsFailure$ ?? new Subject<{ error: string }>();
    const confirmCalculationsFailure$ = overrides?.confirmCalculationsFailure$ ?? new Subject<{ error: string }>();
    const fileId = overrides?.fileId !== undefined ? overrides.fileId : 'test-file-id';
    const mockFacade = {
      calculations$: of(calculations),
      getCalculations: jest.fn(),
      togglePrimaryKey: jest.fn(),
      getCalculationsSuccess$: getCalculationsSuccess$.asObservable() as any,
      getCalculationsFailure$: getCalculationsFailure$.asObservable() as any,
      getCalculationChanges: jest.fn(),
      getCalculationChangesSuccess$: getCalculationChangesSuccess$.asObservable(),
      getCalculationChangesFailure$: getCalculationChangesFailure$.asObservable(),
      confirmCalculationsSuccess$: confirmCalculationsSuccess$.asObservable(),
      confirmCalculationsFailure$: confirmCalculationsFailure$.asObservable(),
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
      fileProcessingJob$: of(null),
      addedCalculationRows$: overrides?.addedCalculationRows$ ?? of([]),
      dismissedCalculationFields$: of([]),
      saveAndConfirmCalculations: jest.fn(),
      saveAndConfirmCalculationsSuccess$: EMPTY,
      saveAndConfirmCalculationsFailure$: saveAndConfirmCalculationsFailure$.asObservable(),
      saveCalculationsFailure$: EMPTY,
      saveCalculationsSuccess$: EMPTY,
      hasBusinessRulesChanged$: of(false),
      addCalculationRow: jest.fn(),
      removeCalculationRow: jest.fn(),
      updateCalculationFormula: jest.fn(),
      saveCalculations: jest.fn(),
      confirmCalculations: jest.fn(),
      deleteBusinessRule: jest.fn(),
      deleteBusinessRuleSuccess$: EMPTY,
      deleteBusinessRuleFailure$: EMPTY,
      isFormulaValidating$: of(false),
      isFormulaValid$: of(false),
      formulaValidationError$: of(null),
      validateFormula: jest.fn(),
      resetFormulaValidation: jest.fn(),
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
        { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
        { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
        {
          provide: FileProcessingNavigationService,
          useValue: { skipGuard: jest.fn().mockReturnValue(false), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
        },
      ],
    }).compileComponents();

    const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
    const testComponent = testFixture.componentInstance;
    testFixture.detectChanges();

    return {
      fixture: testFixture,
      component: testComponent,
      mockFacade,
      getCalculationsSuccess$,
      getCalculationsFailure$,
      getCalculationChangesSuccess$,
      getCalculationChangesFailure$,
      confirmCalculationsSuccess$,
      confirmCalculationsFailure$,
      saveAndConfirmCalculationsFailure$,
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

    it('should have hasDraftSave as true', async () => {
      const { component: c } = await setupComponent();

      expect(c.hasDraftSave()).toBe(true);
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
    it('should set isSaving to true and call saveCalculations with fileId', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onContinue();

      expect(c.isSaving()).toBe(true);
      expect(mockFacade.saveCalculations).toHaveBeenCalledWith('test-file-id', []);
    });

    it('should not set isSaving or call saveCalculations when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      expect(c.isSaving()).toBe(false);

      c.onContinue();

      expect(c.isSaving()).toBe(false);
      expect(mockFacade.saveCalculations).not.toHaveBeenCalled();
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
      const addedCalculationRows$ = of([
        { targetField: 'NEW_FIELD', dataType: 'string', sourceFields: [], formula: null },
      ] as FileCalculation[]);
      const { component: c } = await setupComponent([], { addedCalculationRows$ });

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
      const addedCalculationRows$ = of([
        { targetField: 'NEW_FIELD', dataType: 'string', sourceFields: [], formula: null },
      ] as FileCalculation[]);
      const { component: c } = await setupComponent(
        [{ targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false }],
        { primaryKeyTargetFields$: of(['COMPLETE']), addedCalculationRows$ }
      );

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
      const addedCalculationRows$ = of([
        { targetField: 'NEW_TARGET', dataType: 'string', sourceFields: [], formula: null },
      ] as FileCalculation[]);
      const { component: c } = await setupComponent(
        [{ targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false }],
        { addedCalculationRows$ }
      );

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
    it('should add a row with isPending true, isPrimaryKey false, and canTogglePk false', async () => {
      const addedCalculationRows$ = of([
        { targetField: 'NEW_FIELD', dataType: 'string', sourceFields: [], formula: null },
      ] as FileCalculation[]);
      const { component: c } = await setupComponent([], { addedCalculationRows$ });

      const row = c.calculationRows().find((r) => r.targetField === 'NEW_FIELD');
      expect(row).toBeDefined();
      expect(row!.isPending).toBe(true);
      expect(row!.isPrimaryKey).toBe(false);
      expect(row!.canTogglePk).toBe(false);
    });

    it('should call addCalculationRow multiple times independently', async () => {
      const { component: c, mockFacade } = await setupComponent();
      c.addTargetField('FIELD_A');
      c.addTargetField('FIELD_B');

      expect(mockFacade.addCalculationRow).toHaveBeenCalledTimes(2);
    });

    it('should call addCalculationRow with empty sourceFields and null formula', async () => {
      const targetFieldsList = [{ name: 'FRESH_FIELD', dataType: '' }];
      const { component: c, mockFacade } = await setupComponent(mockCalculations, {
        targetFields$: of(targetFieldsList),
      });

      c.addTargetField('FRESH_FIELD');

      expect(mockFacade.addCalculationRow).toHaveBeenCalledWith({
        targetField: 'FRESH_FIELD',
        dataType: '',
        sourceFields: [],
        formula: null,
      });
    });

    it('should populate dataType from targetFields when field is found', async () => {
      const { component: c, mockFacade } = await setupComponent([], {
        targetFields$: of([{ name: 'FIELD_WITH_TYPE', dataType: 'number' }] as { name: string; dataType?: string }[]),
      });

      c.addTargetField('FIELD_WITH_TYPE');

      expect(mockFacade.addCalculationRow).toHaveBeenCalledWith({
        targetField: 'FIELD_WITH_TYPE',
        dataType: 'number',
        sourceFields: [],
        formula: null,
      });
    });

    it('should set empty dataType when field is not found in targetFields', async () => {
      const { component: c, mockFacade } = await setupComponent([], {
        targetFields$: of([{ name: 'OTHER_FIELD', dataType: 'string' }] as { name: string; dataType?: string }[]),
      });

      c.addTargetField('NOT_IN_TARGET_FIELDS');

      expect(mockFacade.addCalculationRow).toHaveBeenCalledWith({
        targetField: 'NOT_IN_TARGET_FIELDS',
        dataType: '',
        sourceFields: [],
        formula: null,
      });
    });
  });

  describe('deleteRow()', () => {
    it('should call removeCalculationRow for pending row', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.deleteRow({ targetField: 'TO_DELETE', isPending: true });

      expect(mockFacade.removeCalculationRow).toHaveBeenCalledWith('TO_DELETE');
    });

    it('should call removeCalculationRow for server-side row', async () => {
      const { component: c, mockFacade } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      c.deleteRow({ targetField: 'SERVER_ROW', isPending: false });

      expect(mockFacade.removeCalculationRow).toHaveBeenCalledWith('SERVER_ROW');
    });

    it('should show a success toast with the field name and removal message', async () => {
      const { component: c } = await setupComponent();
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      c.deleteRow({ targetField: 'TO_DELETE', isPending: true });

      expect(showSpy).toHaveBeenCalledWith({
        fieldName: 'TO_DELETE',
        message: ' field was removed',
        type: ToastNotificationType.Success,
      });
    });
  });

  describe('deleteRequiredRow()', () => {
    it('should call removeCalculationRow with the target field', async () => {
      const { component: c, mockFacade } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      c.deleteRequiredRow('SERVER_ROW');

      expect(mockFacade.removeCalculationRow).toHaveBeenCalledWith('SERVER_ROW');
    });

    it('should only call removeCalculationRow for the specified field', async () => {
      const { component: c, mockFacade } = await setupComponent([
        { targetField: 'KEEP', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
        { targetField: 'REMOVE', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);

      c.deleteRequiredRow('REMOVE');

      expect(mockFacade.removeCalculationRow).toHaveBeenCalledWith('REMOVE');
      expect(mockFacade.removeCalculationRow).not.toHaveBeenCalledWith('KEEP');
    });
  });

  describe('confirmDeleteRequiredRow()', () => {
    it('should call removeCalculationRow with the target field', async () => {
      const { component: c, mockFacade } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);

      c.confirmDeleteRequiredRow('SERVER_ROW');

      expect(mockFacade.removeCalculationRow).toHaveBeenCalledWith('SERVER_ROW');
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

  describe('confirmCalculationsFailure$ — error toast', () => {
    it('should show an error toast with the failure message', async () => {
      const { confirmCalculationsFailure$ } = await setupComponent();
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      confirmCalculationsFailure$.next({ error: 'Server error' });

      expect(showSpy).toHaveBeenCalledWith({
        message: 'Server error',
        type: ToastNotificationType.Error,
      });
    });

    it('should set isSaving to false on failure', async () => {
      const { component: c, confirmCalculationsFailure$ } = await setupComponent();

      c.onConfirmDictionaryUpdate();
      expect(c.isSaving()).toBe(true);

      confirmCalculationsFailure$.next({ error: 'Network error' });

      expect(c.isSaving()).toBe(false);
    });
  });

  describe('effect — setPendingCalculationFields', () => {
    it('should call setPendingCalculationFields with empty array on init when no pending rows', async () => {
      const { mockFacade } = await setupComponent([
        { targetField: 'COMPLETE', dataType: 'string', sourceFields: [], formula: 'test', isPrimaryKey: false },
      ]);

      expect(mockFacade.setPendingCalculationFields).toHaveBeenCalledWith([]);
    });

    it('should update setPendingCalculationFields with pending field names when added rows exist', async () => {
      const addedCalculationRows$ = of([
        { targetField: 'PENDING_FIELD', dataType: 'string', sourceFields: [], formula: null },
      ] as FileCalculation[]);
      const { mockFacade, fixture: f } = await setupComponent([], { addedCalculationRows$ });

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

      expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('test-file-id');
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
    it('should call confirmCalculations with fileId', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onConfirmDictionaryUpdate();

      expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('test-file-id');
    });

    it('should set isSaving to true when proceeding with save', async () => {
      const { component: c } = await setupComponent();

      c.onConfirmDictionaryUpdate();

      expect(c.isSaving()).toBe(true);
    });

    it('should call confirmCalculations after deleting a row', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.deleteRow({ targetField: 'GTIN', isPending: false });
      c.onConfirmDictionaryUpdate();

      expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('test-file-id');
    });

    it('should not call confirmCalculations or set isSaving when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      expect(c.isSaving()).toBe(false);

      c.onConfirmDictionaryUpdate();

      expect(c.isSaving()).toBe(false);
      expect(mockFacade.confirmCalculations).not.toHaveBeenCalled();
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

    it('should call addCalculationRow with correct params when addTargetField is called', async () => {
      const targetFieldsList = [{ name: 'NEW_FIELD', dataType: 'string' }];
      const { component: c, mockFacade } = await setupComponent(mockCalculations, {
        targetFields$: of(targetFieldsList),
      });

      c.addTargetField('NEW_FIELD');

      expect(mockFacade.addCalculationRow).toHaveBeenCalledWith({
        targetField: 'NEW_FIELD',
        dataType: 'string',
        sourceFields: [],
        formula: null,
      });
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

  describe('canDelete and requiresDeleteConfirmation flags', () => {
    it('should set canDelete to true when no source fields', async () => {
      const calcNoSource: CalcWithPk[] = [
        { targetField: 'NO_SOURCE', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ];
      const { component: c } = await setupComponent(calcNoSource);
      const row = c.calculationRows().find((r) => r.targetField === 'NO_SOURCE')!;

      expect(row.canDelete).toBe(true);
    });

    it('should set canDelete to false when source fields exist', async () => {
      const calcWithSource: CalcWithPk[] = [
        {
          targetField: 'WITH_SOURCE',
          dataType: 'string',
          sourceFields: [{ name: 'Field1', sampleValues: ['a'] }],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSource);
      const row = c.calculationRows().find((r) => r.targetField === 'WITH_SOURCE')!;

      expect(row.canDelete).toBe(false);
    });

    it('should set requiresDeleteConfirmation to true when no source but has formula', async () => {
      const calcNoSourceWithFormula: CalcWithPk[] = [
        {
          targetField: 'NO_SOURCE_FORMULA',
          dataType: 'string',
          sourceFields: [],
          formula: 'TRIM(Field)',
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcNoSourceWithFormula);
      const row = c.calculationRows().find((r) => r.targetField === 'NO_SOURCE_FORMULA')!;

      expect(row.requiresDeleteConfirmation).toBe(true);
    });

    it('should set requiresDeleteConfirmation to false when has source fields', async () => {
      const calcWithSource: CalcWithPk[] = [
        {
          targetField: 'WITH_SOURCE',
          dataType: 'string',
          sourceFields: [{ name: 'Field1', sampleValues: ['a'] }],
          formula: 'TRIM(Field1)',
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSource);
      const row = c.calculationRows().find((r) => r.targetField === 'WITH_SOURCE')!;

      expect(row.requiresDeleteConfirmation).toBe(false);
    });

    it('should set requiresDeleteConfirmation to false when no source and no formula', async () => {
      const calcNoSourceNoFormula: CalcWithPk[] = [
        {
          targetField: 'NO_SOURCE_NO_FORMULA',
          dataType: 'string',
          sourceFields: [],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcNoSourceNoFormula);
      const row = c.calculationRows().find((r) => r.targetField === 'NO_SOURCE_NO_FORMULA')!;

      expect(row.requiresDeleteConfirmation).toBe(false);
    });
  });

  describe('onBeforeUnload()', () => {
    it('should call event.preventDefault when hasBusinessRulesChanged is true', async () => {
      TestBed.resetTestingModule();
      const hasBusinessRulesChanged$ = of(true);
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          {
            provide: FileProcessingFacade,
            useValue: {
              calculations$: of([]),
              getCalculations: jest.fn(),
              togglePrimaryKey: jest.fn(),
              getCalculationsSuccess$: EMPTY,
              getCalculationsFailure$: EMPTY,
              getCalculationChanges: jest.fn(),
              getCalculationChangesSuccess$: EMPTY,
              getCalculationChangesFailure$: EMPTY,
              confirmCalculationsSuccess$: EMPTY,
              confirmCalculationsFailure$: EMPTY,
              calculationChanges$: of(null),
              primaryKeyTargetFields$: of([]),
              targetFields$: of([]),
              setPendingCalculationFields: jest.fn(),
              getTargetFields: jest.fn(),
              fileProcessingJob$: of(null),
              addedCalculationRows$: of([]),
              dismissedCalculationFields$: of([]),
              saveAndConfirmCalculations: jest.fn(),
              saveAndConfirmCalculationsSuccess$: EMPTY,
              saveAndConfirmCalculationsFailure$: EMPTY,
              saveCalculationsFailure$: EMPTY,
              saveCalculationsSuccess$: EMPTY,
              hasBusinessRulesChanged$,
              addCalculationRow: jest.fn(),
              removeCalculationRow: jest.fn(),
              saveCalculations: jest.fn(),
              confirmCalculations: jest.fn(),
              deleteBusinessRule: jest.fn(),
              deleteBusinessRuleSuccess$: EMPTY,
              deleteBusinessRuleFailure$: EMPTY,
              isFormulaValidating$: of(false),
              isFormulaValid$: of(false),
              formulaValidationError$: of(null),
              validateFormula: jest.fn(),
              resetFormulaValidation: jest.fn(),
            },
          },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const event = { preventDefault: jest.fn() } as unknown as BeforeUnloadEvent;
      testComponent.onBeforeUnload(event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not call event.preventDefault when hasBusinessRulesChanged is false', async () => {
      const event = { preventDefault: jest.fn() } as unknown as BeforeUnloadEvent;
      component.onBeforeUnload(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('canDeactivate()', () => {
    it('should return true when skipGuard returns true', async () => {
      const mockNavService = TestBed.inject(
        FileProcessingNavigationService
      ) as jest.Mocked<FileProcessingNavigationService>;
      (mockNavService.skipGuard as jest.Mock).mockReturnValue(true);

      expect(component.canDeactivate()).toBe(true);
    });

    it('should return true when hasBusinessRulesChanged is false', async () => {
      const mockNavService = TestBed.inject(
        FileProcessingNavigationService
      ) as jest.Mocked<FileProcessingNavigationService>;
      (mockNavService.skipGuard as jest.Mock).mockReturnValue(false);

      expect(component.canDeactivate()).toBe(true);
    });

    it('should call window.confirm and return true when user confirms leaving', async () => {
      TestBed.resetTestingModule();
      const hasBusinessRulesChanged$ = of(true);
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          {
            provide: FileProcessingFacade,
            useValue: {
              calculations$: of([]),
              getCalculations: jest.fn(),
              togglePrimaryKey: jest.fn(),
              getCalculationsSuccess$: EMPTY,
              getCalculationsFailure$: EMPTY,
              getCalculationChanges: jest.fn(),
              getCalculationChangesSuccess$: EMPTY,
              getCalculationChangesFailure$: EMPTY,
              confirmCalculationsSuccess$: EMPTY,
              confirmCalculationsFailure$: EMPTY,
              calculationChanges$: of(null),
              primaryKeyTargetFields$: of([]),
              targetFields$: of([]),
              setPendingCalculationFields: jest.fn(),
              getTargetFields: jest.fn(),
              fileProcessingJob$: of(null),
              addedCalculationRows$: of([]),
              dismissedCalculationFields$: of([]),
              saveAndConfirmCalculations: jest.fn(),
              saveAndConfirmCalculationsSuccess$: EMPTY,
              saveAndConfirmCalculationsFailure$: EMPTY,
              saveCalculationsFailure$: EMPTY,
              saveCalculationsSuccess$: EMPTY,
              hasBusinessRulesChanged$,
              addCalculationRow: jest.fn(),
              removeCalculationRow: jest.fn(),
              saveCalculations: jest.fn(),
              confirmCalculations: jest.fn(),
              deleteBusinessRule: jest.fn(),
              deleteBusinessRuleSuccess$: EMPTY,
              deleteBusinessRuleFailure$: EMPTY,
              isFormulaValidating$: of(false),
              isFormulaValid$: of(false),
              formulaValidationError$: of(null),
              validateFormula: jest.fn(),
              resetFormulaValidation: jest.fn(),
            },
          },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);

      const result = testComponent.canDeactivate();

      expect(confirmSpy).toHaveBeenCalledWith('You have unsaved changes. Are you sure you want to leave?');
      expect(result).toBe(true);
    });

    it('should return false when user cancels leaving via window.confirm', async () => {
      TestBed.resetTestingModule();
      const hasBusinessRulesChanged$ = of(true);
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          {
            provide: FileProcessingFacade,
            useValue: {
              calculations$: of([]),
              getCalculations: jest.fn(),
              togglePrimaryKey: jest.fn(),
              getCalculationsSuccess$: EMPTY,
              getCalculationsFailure$: EMPTY,
              getCalculationChanges: jest.fn(),
              getCalculationChangesSuccess$: EMPTY,
              getCalculationChangesFailure$: EMPTY,
              confirmCalculationsSuccess$: EMPTY,
              confirmCalculationsFailure$: EMPTY,
              calculationChanges$: of(null),
              primaryKeyTargetFields$: of([]),
              targetFields$: of([]),
              setPendingCalculationFields: jest.fn(),
              getTargetFields: jest.fn(),
              fileProcessingJob$: of(null),
              addedCalculationRows$: of([]),
              dismissedCalculationFields$: of([]),
              saveAndConfirmCalculations: jest.fn(),
              saveAndConfirmCalculationsSuccess$: EMPTY,
              saveAndConfirmCalculationsFailure$: EMPTY,
              saveCalculationsFailure$: EMPTY,
              saveCalculationsSuccess$: EMPTY,
              hasBusinessRulesChanged$,
              addCalculationRow: jest.fn(),
              removeCalculationRow: jest.fn(),
              saveCalculations: jest.fn(),
              confirmCalculations: jest.fn(),
              deleteBusinessRule: jest.fn(),
              deleteBusinessRuleSuccess$: EMPTY,
              deleteBusinessRuleFailure$: EMPTY,
              isFormulaValidating$: of(false),
              isFormulaValid$: of(false),
              formulaValidationError$: of(null),
              validateFormula: jest.fn(),
              resetFormulaValidation: jest.fn(),
            },
          },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);

      const result = testComponent.canDeactivate();

      expect(confirmSpy).toHaveBeenCalled();
      expect(result).toBe(false);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });
  });

  describe('onLeaveConfirmation()', () => {
    it('should emit value and complete leaveConfirmation$ subject when it exists', async () => {
      const { component: c } = await setupComponent();

      // Access private property via casting for testing
      const subject = new Subject<boolean>();
      const nextSpy = jest.spyOn(subject, 'next');
      const completeSpy = jest.spyOn(subject, 'complete');
      (c as any).leaveConfirmation$ = subject;

      c.onLeaveConfirmation(true);

      expect(nextSpy).toHaveBeenCalledWith(true);
      expect(completeSpy).toHaveBeenCalled();
      expect((c as any).leaveConfirmation$).toBeNull();
    });

    it('should emit false when called with false', async () => {
      const { component: c } = await setupComponent();

      const subject = new Subject<boolean>();
      const nextSpy = jest.spyOn(subject, 'next');
      (c as any).leaveConfirmation$ = subject;

      c.onLeaveConfirmation(false);

      expect(nextSpy).toHaveBeenCalledWith(false);
    });

    it('should not throw when leaveConfirmation$ is null', async () => {
      const { component: c } = await setupComponent();

      (c as any).leaveConfirmation$ = null;

      expect(() => c.onLeaveConfirmation(true)).not.toThrow();
    });

    it('should set leaveConfirmation$ to null after being called', async () => {
      const { component: c } = await setupComponent();

      const subject = new Subject<boolean>();
      (c as any).leaveConfirmation$ = subject;

      c.onLeaveConfirmation(true);

      expect((c as any).leaveConfirmation$).toBeNull();
    });
  });

  describe('onSaveDraft()', () => {
    it('should call saveCalculations with fileId and dismissed fields', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onSaveDraft();

      expect(mockFacade.saveCalculations).toHaveBeenCalledWith('test-file-id', []);
    });

    it('should not call saveCalculations when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      c.onSaveDraft();

      expect(mockFacade.saveCalculations).not.toHaveBeenCalled();
    });
  });

  describe('saveCalculationsSuccess$ subscription', () => {
    it('should call getCalculationChanges when isContinueMode is true', async () => {
      const saveCalculationsSuccess$ = new Subject<void>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of({ fileName: 'test.csv' }),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: saveCalculationsSuccess$.asObservable(),
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: EMPTY,
        deleteBusinessRuleFailure$: EMPTY,
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      testComponent.onContinue();
      saveCalculationsSuccess$.next();

      expect(mockFacade.getCalculationChanges).toHaveBeenCalledWith('test-file-id');
    });

    it('should navigate to dashboard and show toast when isContinueMode is false', async () => {
      const saveCalculationsSuccess$ = new Subject<void>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of({ fileName: 'test.csv' }),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: saveCalculationsSuccess$.asObservable(),
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: EMPTY,
        deleteBusinessRuleFailure$: EMPTY,
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      const mockRouter = { navigate: jest.fn() };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          { provide: Router, useValue: mockRouter },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      testComponent.onSaveDraft();
      saveCalculationsSuccess$.next();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
      expect(showSpy).toHaveBeenCalledWith({
        message: 'Job test.csv was saved.',
        type: ToastNotificationType.Success,
      });
    });

    it('should use "file" as default fileName when fileProcessingJob is null', async () => {
      const saveCalculationsSuccess$ = new Subject<void>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: saveCalculationsSuccess$.asObservable(),
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: EMPTY,
        deleteBusinessRuleFailure$: EMPTY,
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      const mockRouter = { navigate: jest.fn() };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          { provide: Router, useValue: mockRouter },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      testComponent.onSaveDraft();
      saveCalculationsSuccess$.next();

      expect(showSpy).toHaveBeenCalledWith({
        message: 'Job file was saved.',
        type: ToastNotificationType.Success,
      });
    });
  });

  describe('saveCalculationsFailure$ subscription', () => {
    it('should show error toast and reset isSaving on failure', async () => {
      const saveCalculationsFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: saveCalculationsFailure$.asObservable(),
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: EMPTY,
        deleteBusinessRuleFailure$: EMPTY,
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      testComponent.onContinue();
      expect(testComponent.isSaving()).toBe(true);

      saveCalculationsFailure$.next({ error: 'Save failed' });

      expect(testComponent.isSaving()).toBe(false);
      expect(showSpy).toHaveBeenCalledWith({
        message: 'Save failed',
        type: ToastNotificationType.Error,
      });
    });
  });

  describe('confirmCalculationsSuccess$ subscription', () => {
    it('should set isSaving to false and call notifySuccess', async () => {
      const confirmCalculationsSuccess$ = new Subject<void>();
      const { component: c } = await setupComponent(mockCalculations, { confirmCalculationsSuccess$ });
      const registry = TestBed.inject(StepStrategyRegistryService);
      const notifySuccessSpy = jest.spyOn(registry, 'notifySuccess');

      c.onConfirmDictionaryUpdate();
      expect(c.isSaving()).toBe(true);

      confirmCalculationsSuccess$.next();

      expect(c.isSaving()).toBe(false);
      expect(notifySuccessSpy).toHaveBeenCalled();
    });
  });

  describe('isReadOnly affecting isContinueDisabled', () => {
    it('should return true for isContinueDisabled when isReadOnly is true and step is not completed', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          {
            provide: FileProcessingFacade,
            useValue: {
              calculations$: of([]),
              getCalculations: jest.fn(),
              togglePrimaryKey: jest.fn(),
              getCalculationsSuccess$: EMPTY,
              getCalculationsFailure$: EMPTY,
              getCalculationChanges: jest.fn(),
              getCalculationChangesSuccess$: EMPTY,
              getCalculationChangesFailure$: EMPTY,
              confirmCalculationsSuccess$: EMPTY,
              confirmCalculationsFailure$: EMPTY,
              calculationChanges$: of(null),
              primaryKeyTargetFields$: of([]),
              targetFields$: of([]),
              setPendingCalculationFields: jest.fn(),
              getTargetFields: jest.fn(),
              fileProcessingJob$: of(null),
              addedCalculationRows$: of([]),
              dismissedCalculationFields$: of([]),
              saveAndConfirmCalculations: jest.fn(),
              saveAndConfirmCalculationsSuccess$: EMPTY,
              saveAndConfirmCalculationsFailure$: EMPTY,
              saveCalculationsFailure$: EMPTY,
              saveCalculationsSuccess$: EMPTY,
              hasBusinessRulesChanged$: of(false),
              addCalculationRow: jest.fn(),
              removeCalculationRow: jest.fn(),
              saveCalculations: jest.fn(),
              confirmCalculations: jest.fn(),
              deleteBusinessRule: jest.fn(),
              deleteBusinessRuleSuccess$: EMPTY,
              deleteBusinessRuleFailure$: EMPTY,
              isFormulaValidating$: of(false),
              isFormulaValid$: of(false),
              formulaValidationError$: of(null),
              validateFormula: jest.fn(),
              resetFormulaValidation: jest.fn(),
            },
          },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(true) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(testComponent.isContinueDisabled()).toBe(true);
    });

    it('should return false for isContinueDisabled when isReadOnly is true and step is completed', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          {
            provide: FileProcessingFacade,
            useValue: {
              calculations$: of([]),
              getCalculations: jest.fn(),
              togglePrimaryKey: jest.fn(),
              getCalculationsSuccess$: EMPTY,
              getCalculationsFailure$: EMPTY,
              getCalculationChanges: jest.fn(),
              getCalculationChangesSuccess$: EMPTY,
              getCalculationChangesFailure$: EMPTY,
              confirmCalculationsSuccess$: EMPTY,
              confirmCalculationsFailure$: EMPTY,
              calculationChanges$: of(null),
              primaryKeyTargetFields$: of([]),
              targetFields$: of([]),
              setPendingCalculationFields: jest.fn(),
              getTargetFields: jest.fn(),
              fileProcessingJob$: of(null),
              addedCalculationRows$: of([]),
              dismissedCalculationFields$: of([]),
              saveAndConfirmCalculations: jest.fn(),
              saveAndConfirmCalculationsSuccess$: EMPTY,
              saveAndConfirmCalculationsFailure$: EMPTY,
              saveCalculationsFailure$: EMPTY,
              saveCalculationsSuccess$: EMPTY,
              hasBusinessRulesChanged$: of(false),
              addCalculationRow: jest.fn(),
              removeCalculationRow: jest.fn(),
              saveCalculations: jest.fn(),
              confirmCalculations: jest.fn(),
              deleteBusinessRule: jest.fn(),
              deleteBusinessRuleSuccess$: EMPTY,
              deleteBusinessRuleFailure$: EMPTY,
              isFormulaValidating$: of(false),
              isFormulaValid$: of(false),
              formulaValidationError$: of(null),
              validateFormula: jest.fn(),
              resetFormulaValidation: jest.fn(),
            },
          },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(true) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(true) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(testComponent.isContinueDisabled()).toBe(false);
    });

    it('should return true for isContinueDisabled when isSaving is true', async () => {
      const { component: c } = await setupComponent(
        [{ targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A)', sourceFields: [], isPrimaryKey: false }],
        { primaryKeyTargetFields$: of(['UPC']) }
      );

      c.isSaving.set(true);

      expect(c.isContinueDisabled()).toBe(true);
    });
  });

  describe('isReadOnly and isStepCompleted signals', () => {
    it('should expose isReadOnly from permission service', async () => {
      const { component: c } = await setupComponent();
      expect(c.isReadOnly()).toBe(false);
    });

    it('should expose isStepCompleted from step state service', async () => {
      const { component: c } = await setupComponent();
      expect(c.isStepCompleted()).toBe(false);
    });
  });

  describe('calculationChanges signal', () => {
    it('should expose calculationChanges from facade', async () => {
      const changes: CalculationChangesResponse = {
        hasChanges: true,
        fileId: 'test',
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };
      const { component: c } = await setupComponent(mockCalculations, {
        calculationChanges$: of(changes),
      });

      expect(c.calculationChanges()).toEqual(changes);
    });
  });

  describe('targetFields signal', () => {
    it('should expose targetFields from facade', async () => {
      const fields = [{ name: 'Field1', dataType: 'string' }];
      const { component: c } = await setupComponent(mockCalculations, {
        targetFields$: of(fields),
      });

      expect(c.targetFields()).toEqual(fields);
    });
  });

  describe('ngOnInit — resetSkipGuard', () => {
    it('should call resetSkipGuard on navigation service', async () => {
      await setupComponent();
      const navService = TestBed.inject(
        FileProcessingNavigationService
      ) as jest.Mocked<FileProcessingNavigationService>;

      expect(navService.resetSkipGuard).toHaveBeenCalled();
    });
  });

  describe('saveCalculationsSuccess$ with null fileId in continue mode', () => {
    it('should not call getCalculationChanges when fileId becomes null in continue mode', async () => {
      const saveCalculationsSuccess$ = new Subject<void>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: saveCalculationsSuccess$.asObservable(),
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: EMPTY,
        deleteBusinessRuleFailure$: EMPTY,
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      // Call onContinue to set isContinueMode = true
      testComponent.onContinue();
      expect(mockFacade.saveCalculations).toHaveBeenCalled();

      // Simulate fileId becoming null before success callback
      (testComponent as any).fileId = null;

      // Emit success - isContinueMode is true but fileId is null
      saveCalculationsSuccess$.next();

      // getCalculationChanges should NOT be called because fileId is null
      expect(mockFacade.getCalculationChanges).not.toHaveBeenCalled();
    });
  });

  describe('collapsedSampleValues and visibleValuesCount signals', () => {
    it('should allow setting collapsedSampleValues', async () => {
      const { component: c } = await setupComponent();

      c.collapsedSampleValues.set({ GTIN: true });

      expect(c.collapsedSampleValues()).toEqual({ GTIN: true });
    });

    it('should allow setting visibleValuesCount', async () => {
      const { component: c } = await setupComponent();

      c.visibleValuesCount.set({ GTIN: 3 });

      expect(c.visibleValuesCount()).toEqual({ GTIN: 3 });
    });
  });

  describe('updateDictionaryModal viewChild', () => {
    it('should have updateDictionaryModal viewChild', async () => {
      const { component: c, fixture: f } = await setupComponent();
      f.detectChanges();

      // The viewChild may be undefined if the modal is not rendered in the test
      // This test just verifies the viewChild accessor exists
      expect(c.updateDictionaryModal).toBeDefined();
    });
  });

  describe('isSaving signal', () => {
    it('should allow setting isSaving directly', async () => {
      const { component: c } = await setupComponent();

      c.isSaving.set(true);
      expect(c.isSaving()).toBe(true);

      c.isSaving.set(false);
      expect(c.isSaving()).toBe(false);
    });
  });

  describe('hasDraftSave signal', () => {
    it('should allow setting hasDraftSave', async () => {
      const { component: c } = await setupComponent();

      c.hasDraftSave.set(false);
      expect(c.hasDraftSave()).toBe(false);

      c.hasDraftSave.set(true);
      expect(c.hasDraftSave()).toBe(true);
    });
  });

  describe('added rows with isPrimaryKey false', () => {
    it('should set isPrimaryKey to false for all added rows', async () => {
      const addedCalculationRows$ = of([
        { targetField: 'ADDED1', dataType: 'string', sourceFields: [], formula: null },
        { targetField: 'ADDED2', dataType: 'number', sourceFields: [], formula: null },
      ] as FileCalculation[]);
      const { component: c } = await setupComponent([], { addedCalculationRows$ });

      const addedRows = c.calculationRows().filter((r) => r.isPending);
      expect(addedRows).toHaveLength(2);
      addedRows.forEach((row) => {
        expect(row.isPrimaryKey).toBe(false);
        expect(row.canDelete).toBe(true);
        expect(row.requiresDeleteConfirmation).toBe(false);
        expect(row.isRequiredRule).toBe(true);
        expect(row.needsBusinessRule).toBe(false);
      });
    });
  });

  describe('toastService exposure', () => {
    it('should expose toastService as protected', async () => {
      const { component: c } = await setupComponent();
      // toastService is protected so we access it through the component
      expect((c as any).toastService).toBeDefined();
    });
  });

  describe('dataTypeLabels constant', () => {
    it('should expose dataTypeLabels', async () => {
      const { component: c } = await setupComponent();
      expect(c.dataTypeLabels).toBe(DATA_TYPE_LABELS);
    });
  });

  describe('clearedRequiredFields signal', () => {
    it('should initialize as empty set', async () => {
      const { component: c } = await setupComponent();
      expect(c.clearedRequiredFields().size).toBe(0);
    });

    it('should allow adding fields to the set', async () => {
      const { component: c } = await setupComponent();

      c.clearedRequiredFields.update((set) => new Set(set).add('GTIN'));

      expect(c.clearedRequiredFields().has('GTIN')).toBe(true);
    });

    it('should allow removing fields from the set', async () => {
      const { component: c } = await setupComponent();

      c.clearedRequiredFields.update((set) => new Set(set).add('GTIN'));
      c.clearedRequiredFields.update((set) => {
        const newSet = new Set(set);
        newSet.delete('GTIN');
        return newSet;
      });

      expect(c.clearedRequiredFields().has('GTIN')).toBe(false);
    });
  });

  describe('onFormulaChanged()', () => {
    it('should add field to clearedRequiredFields when value is cleared', async () => {
      const { component: c } = await setupComponent();
      const mockEvent = {
        value: null,
        previousValue: 'SOME_FORMULA',
        component: { option: jest.fn() },
      };

      c.onFormulaChanged(mockEvent, 'GTIN');

      expect(c.clearedRequiredFields().has('GTIN')).toBe(true);
    });

    it('should add field to clearedRequiredFields when value is empty string', async () => {
      const { component: c } = await setupComponent();
      const mockEvent = {
        value: '',
        previousValue: 'SOME_FORMULA',
        component: { option: jest.fn() },
      };

      c.onFormulaChanged(mockEvent, 'VENDOR_CATALOG_NO');

      expect(c.clearedRequiredFields().has('VENDOR_CATALOG_NO')).toBe(true);
    });

    it('should remove field from clearedRequiredFields when a value is selected', async () => {
      const { component: c } = await setupComponent();
      // First add field to clearedRequiredFields
      c.clearedRequiredFields.update((set) => new Set(set).add('GTIN'));

      const mockEvent = {
        value: 'NEW_FORMULA',
        previousValue: null,
        component: { option: jest.fn() },
      };

      c.onFormulaChanged(mockEvent, 'GTIN');

      expect(c.clearedRequiredFields().has('GTIN')).toBe(false);
    });

    it('should call createNewFormula and revert value when CREATE_NEW_FORMULA_VALUE is selected', async () => {
      const { component: c } = await setupComponent();
      const mockOption = jest.fn();
      const mockEvent = {
        value: CREATE_NEW_FORMULA_VALUE,
        previousValue: 'OLD_FORMULA',
        component: { option: mockOption },
      };
      const createNewFormulaSpy = jest.spyOn(c, 'createNewFormula');

      c.onFormulaChanged(mockEvent, 'GTIN');

      expect(mockOption).toHaveBeenCalledWith('value', 'OLD_FORMULA');
      expect(createNewFormulaSpy).toHaveBeenCalledWith('GTIN');
    });

    it('should not modify clearedRequiredFields when CREATE_NEW_FORMULA_VALUE is selected', async () => {
      const { component: c } = await setupComponent();
      const mockEvent = {
        value: CREATE_NEW_FORMULA_VALUE,
        previousValue: 'OLD_FORMULA',
        component: { option: jest.fn() },
      };

      c.onFormulaChanged(mockEvent, 'GTIN');

      expect(c.clearedRequiredFields().has('GTIN')).toBe(false);
    });

    it('should handle multiple fields independently', async () => {
      const { component: c } = await setupComponent();

      // Clear two fields
      c.onFormulaChanged({ value: null, previousValue: 'F1', component: { option: jest.fn() } }, 'GTIN');
      c.onFormulaChanged({ value: null, previousValue: 'F2', component: { option: jest.fn() } }, 'UPC');

      expect(c.clearedRequiredFields().has('GTIN')).toBe(true);
      expect(c.clearedRequiredFields().has('UPC')).toBe(true);

      // Select value for one field
      c.onFormulaChanged({ value: 'NEW_F1', previousValue: null, component: { option: jest.fn() } }, 'GTIN');

      expect(c.clearedRequiredFields().has('GTIN')).toBe(false);
      expect(c.clearedRequiredFields().has('UPC')).toBe(true);
    });
  });

  describe('deleteFormula() with formula parameter', () => {
    it('should store both targetField and formula when called', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      const modal = { open: jest.fn() };
      jest.spyOn(c as any, 'deleteFormulaModal').mockReturnValue(modal);

      c.deleteFormula('GTIN', 'TRIM(Field1)', event);

      expect((c as any).pendingDeleteFormulaTargetField).toBe('GTIN');
      expect((c as any).pendingDeleteFormula).toBe('TRIM(Field1)');
      expect(modal.open).toHaveBeenCalled();
    });

    it('should stop event propagation', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      const modal = { open: jest.fn() };
      jest.spyOn(c as any, 'deleteFormulaModal').mockReturnValue(modal);

      c.deleteFormula('GTIN', 'FORMULA', event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('onDeleteFormulaConfirmation() with deleteBusinessRule', () => {
    it('should call deleteBusinessRule with fileId, targetField, and formula when confirmed', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'TRIM(Field1)';

      testComponent.onDeleteFormulaConfirmation(true);

      expect(mockFacade.deleteBusinessRule).toHaveBeenCalledWith('test-file-id', 'GTIN', 'TRIM(Field1)');
    });

    it('should not call deleteBusinessRule when cancelled', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      testComponent.onDeleteFormulaConfirmation(false);

      expect(mockFacade.deleteBusinessRule).not.toHaveBeenCalled();
    });

    it('should clear pending fields when cancelled', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      testComponent.onDeleteFormulaConfirmation(false);

      expect((testComponent as any).pendingDeleteFormulaTargetField).toBeNull();
      expect((testComponent as any).pendingDeleteFormula).toBeNull();
    });

    it('should not call deleteBusinessRule when pendingDeleteFormula is null', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = null;

      testComponent.onDeleteFormulaConfirmation(true);

      expect(mockFacade.deleteBusinessRule).not.toHaveBeenCalled();
    });
  });

  describe('deleteBusinessRuleSuccess$ subscription', () => {
    it('should call getCalculations to refresh data on success', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      // Reset getCalculations calls from ngOnInit
      mockFacade.getCalculations.mockClear();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      deleteBusinessRuleSuccess$.next();

      expect(mockFacade.getCalculations).toHaveBeenCalledWith('test-file-id');
    });

    it('should show success toast on delete success', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      deleteBusinessRuleSuccess$.next();

      expect(showSpy).toHaveBeenCalledWith({
        fieldName: 'Business rule',
        message: ' was deleted',
        type: ToastNotificationType.Success,
      });
    });

    it('should clear pending fields on success', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      deleteBusinessRuleSuccess$.next();

      expect((testComponent as any).pendingDeleteFormulaTargetField).toBeNull();
      expect((testComponent as any).pendingDeleteFormula).toBeNull();
    });

    it('should not call getCalculations when pendingDeleteFormulaTargetField is null', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      mockFacade.getCalculations.mockClear();

      (testComponent as any).pendingDeleteFormulaTargetField = null;
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      deleteBusinessRuleSuccess$.next();

      expect(mockFacade.getCalculations).not.toHaveBeenCalled();
    });

    it('should not call getCalculations when fileId is null', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue(null) } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      mockFacade.getCalculations.mockClear();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      deleteBusinessRuleSuccess$.next();

      expect(mockFacade.getCalculations).not.toHaveBeenCalled();
    });

    it('should not show toast when pendingDeleteFormulaTargetField is null', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      (testComponent as any).pendingDeleteFormulaTargetField = null;

      deleteBusinessRuleSuccess$.next();

      expect(showSpy).not.toHaveBeenCalled();
    });
  });

  describe('deleteBusinessRuleFailure$ subscription', () => {
    it('should show error toast on failure', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');

      deleteBusinessRuleFailure$.next({ error: 'Delete failed' });

      expect(showSpy).toHaveBeenCalledWith({
        message: 'Delete failed',
        type: ToastNotificationType.Error,
      });
    });

    it('should clear pending fields on failure', async () => {
      const deleteBusinessRuleSuccess$ = new Subject<void>();
      const deleteBusinessRuleFailure$ = new Subject<{ error: string }>();
      TestBed.resetTestingModule();
      const mockFacade = {
        calculations$: of([]),
        getCalculations: jest.fn(),
        togglePrimaryKey: jest.fn(),
        getCalculationsSuccess$: EMPTY,
        getCalculationsFailure$: EMPTY,
        getCalculationChanges: jest.fn(),
        getCalculationChangesSuccess$: EMPTY,
        getCalculationChangesFailure$: EMPTY,
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
        calculationChanges$: of(null),
        primaryKeyTargetFields$: of([]),
        targetFields$: of([]),
        setPendingCalculationFields: jest.fn(),
        getTargetFields: jest.fn(),
        fileProcessingJob$: of(null),
        addedCalculationRows$: of([]),
        dismissedCalculationFields$: of([]),
        saveAndConfirmCalculations: jest.fn(),
        saveAndConfirmCalculationsSuccess$: EMPTY,
        saveAndConfirmCalculationsFailure$: EMPTY,
        saveCalculationsFailure$: EMPTY,
        saveCalculationsSuccess$: EMPTY,
        hasBusinessRulesChanged$: of(false),
        addCalculationRow: jest.fn(),
        removeCalculationRow: jest.fn(),
        saveCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        deleteBusinessRule: jest.fn(),
        deleteBusinessRuleSuccess$: deleteBusinessRuleSuccess$.asObservable(),
        deleteBusinessRuleFailure$: deleteBusinessRuleFailure$.asObservable(),
        isFormulaValidating$: of(false),
        isFormulaValid$: of(false),
        formulaValidationError$: of(null),
        validateFormula: jest.fn(),
        resetFormulaValidation: jest.fn(),
      };
      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: mockFacade },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue('test-file-id') } } } },
          },
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
          FileProcessingToastService,
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          { provide: FileProcessingStepStateService, useValue: { isStepCompleted: jest.fn().mockReturnValue(false) } },
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      (testComponent as any).pendingDeleteFormulaTargetField = 'GTIN';
      (testComponent as any).pendingDeleteFormula = 'FORMULA';

      deleteBusinessRuleFailure$.next({ error: 'Delete failed' });

      expect((testComponent as any).pendingDeleteFormulaTargetField).toBeNull();
      expect((testComponent as any).pendingDeleteFormula).toBeNull();
    });
  });

  describe('formulaDropdownItems with variants', () => {
    it('should build formulaDropdownItems from variants array', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [{ name: 'UPC', sampleValues: [] }],
          formula: 'FORMULA_1',
          isPrimaryKey: false,
          variants: [
            { formula: 'FORMULA_1', description: 'Description 1', lastUsedAt: '2026-01-01' },
            { formula: 'FORMULA_2', description: 'Description 2', lastUsedAt: '2026-01-02' },
          ],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.formulaDropdownItems).toHaveLength(3);
      expect(row.formulaDropdownItems[0]).toEqual({
        label: 'FORMULA_1',
        value: 'FORMULA_1',
        description: 'Description 1',
        isCreate: false,
      });
      expect(row.formulaDropdownItems[1]).toEqual({
        label: 'FORMULA_2',
        value: 'FORMULA_2',
        description: 'Description 2',
        isCreate: false,
      });
      expect(row.formulaDropdownItems[2]).toEqual({
        label: 'Create New Business Rule',
        value: CREATE_NEW_FORMULA_VALUE,
        description: null,
        isCreate: true,
      });
    });

    it('should have only create button when no variants exist', async () => {
      const calcWithoutVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithoutVariants);

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.formulaDropdownItems).toHaveLength(1);
      expect(row.formulaDropdownItems[0].isCreate).toBe(true);
    });
  });

  describe('selectedFormulaDescription', () => {
    it('should return description for selected formula from variants', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: 'FORMULA_1',
          isPrimaryKey: false,
          variants: [
            { formula: 'FORMULA_1', description: 'Selected Description', lastUsedAt: '2026-01-01' },
            { formula: 'FORMULA_2', description: 'Other Description', lastUsedAt: '2026-01-02' },
          ],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.selectedFormulaDescription).toBe('Selected Description');
    });

    it('should return null when no formula is selected', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: null,
          isPrimaryKey: false,
          variants: [{ formula: 'FORMULA_1', description: 'Description', lastUsedAt: '2026-01-01' }],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.selectedFormulaDescription).toBeNull();
    });

    it('should return null when selected formula is not in variants', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: 'FORMULA_NOT_IN_VARIANTS',
          isPrimaryKey: false,
          variants: [{ formula: 'FORMULA_1', description: 'Description', lastUsedAt: '2026-01-01' }],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.selectedFormulaDescription).toBeNull();
    });

    it('should return null when variants array is empty', async () => {
      const calcWithEmptyVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: 'FORMULA_1',
          isPrimaryKey: false,
          variants: [],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithEmptyVariants);

      const row = c.calculationRows().find((r) => r.targetField === 'GTIN')!;
      expect(row.selectedFormulaDescription).toBeNull();
    });
  });

  describe('sidebar signals', () => {
    it('should have sidebarOpen as false by default', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarOpen()).toBe(false);
    });

    it('should have sidebarMode as CREATE by default', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.CREATE);
    });

    it('should have sidebarTargetField as empty string by default', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarTargetField()).toBe('');
    });

    it('should have sidebarSourceFields as empty array by default', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarSourceFields()).toEqual([]);
    });

    it('should have sidebarExistingFormula as null by default', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarExistingFormula()).toBeNull();
    });

    it('should have sidebarExistingDescription as null by default', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarExistingDescription()).toBeNull();
    });

    it('should allow setting sidebarOpen', async () => {
      const { component: c } = await setupComponent();
      c.sidebarOpen.set(true);
      expect(c.sidebarOpen()).toBe(true);
    });

    it('should allow setting sidebarMode', async () => {
      const { component: c } = await setupComponent();
      c.sidebarMode.set(SIDEBAR_MODE.EDIT);
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.EDIT);
    });

    it('should allow setting sidebarTargetField', async () => {
      const { component: c } = await setupComponent();
      c.sidebarTargetField.set('UPC');
      expect(c.sidebarTargetField()).toBe('UPC');
    });

    it('should allow setting sidebarSourceFields', async () => {
      const { component: c } = await setupComponent();
      const sourceFields = [{ name: 'Field1', sampleValues: ['a', 'b'] }];
      c.sidebarSourceFields.set(sourceFields);
      expect(c.sidebarSourceFields()).toEqual(sourceFields);
    });

    it('should allow setting sidebarExistingFormula', async () => {
      const { component: c } = await setupComponent();
      c.sidebarExistingFormula.set('CONCAT(A, B)');
      expect(c.sidebarExistingFormula()).toBe('CONCAT(A, B)');
    });

    it('should allow setting sidebarExistingDescription', async () => {
      const { component: c } = await setupComponent();
      c.sidebarExistingDescription.set('Test description');
      expect(c.sidebarExistingDescription()).toBe('Test description');
    });
  });

  describe('createNewFormula()', () => {
    const createMockSelectBox = () =>
      ({ instance: { close: jest.fn(), blur: jest.fn() } }) as unknown as DxSelectBoxComponent;

    it('should set sidebarMode to CREATE', async () => {
      const { component: c } = await setupComponent();
      c.createNewFormula('GTIN');
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.CREATE);
    });

    it('should set sidebarTargetField to the provided field', async () => {
      const { component: c } = await setupComponent();
      c.createNewFormula('UPC');
      expect(c.sidebarTargetField()).toBe('UPC');
    });

    it('should set sidebarSourceFields from the matching calculation row', async () => {
      const sourceFields = [
        { name: 'Field1', sampleValues: ['a', 'b'] },
        { name: 'Field2', sampleValues: ['c'] },
      ];
      const calcWithSources: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields,
          formula: null,
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSources);

      c.createNewFormula('GTIN');

      expect(c.sidebarSourceFields()).toEqual(sourceFields);
    });

    it('should set sidebarSourceFields to empty array when row is not found', async () => {
      const { component: c } = await setupComponent([]);
      c.createNewFormula('NON_EXISTENT');
      expect(c.sidebarSourceFields()).toEqual([]);
    });

    it('should set sidebarExistingFormula to null', async () => {
      const { component: c } = await setupComponent();
      c.sidebarExistingFormula.set('OLD_FORMULA');
      c.createNewFormula('GTIN');
      expect(c.sidebarExistingFormula()).toBeNull();
    });

    it('should set sidebarExistingDescription to null', async () => {
      const { component: c } = await setupComponent();
      c.sidebarExistingDescription.set('Old description');
      c.createNewFormula('GTIN');
      expect(c.sidebarExistingDescription()).toBeNull();
    });

    it('should set sidebarOpen to true', async () => {
      const { component: c } = await setupComponent();
      c.createNewFormula('GTIN');
      expect(c.sidebarOpen()).toBe(true);
    });

    it('should stop event propagation when event is provided', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      c.createNewFormula('GTIN', event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should not throw when event is not provided', async () => {
      const { component: c } = await setupComponent();

      expect(() => c.createNewFormula('GTIN')).not.toThrow();
    });

    it('should close and blur the selectBox when provided', async () => {
      const { component: c } = await setupComponent();
      const mockSelectBox = createMockSelectBox();

      c.createNewFormula('GTIN', undefined, mockSelectBox);

      expect(mockSelectBox.instance?.close).toHaveBeenCalled();
      expect(mockSelectBox.instance?.blur).toHaveBeenCalled();
    });

    it('should not throw when selectBox is null', async () => {
      const { component: c } = await setupComponent();

      expect(() => c.createNewFormula('GTIN', undefined, null)).not.toThrow();
    });

    it('should not throw when selectBox is undefined', async () => {
      const { component: c } = await setupComponent();

      expect(() => c.createNewFormula('GTIN', undefined, undefined)).not.toThrow();
    });
  });

  describe('editFormula()', () => {
    const createMockSelectBox = () =>
      ({ instance: { close: jest.fn(), blur: jest.fn() } }) as unknown as DxSelectBoxComponent;

    it('should set sidebarMode to EDIT', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.EDIT);
    });

    it('should set sidebarTargetField to the provided field', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      c.editFormula('UPC', 'FORMULA_1', event, createMockSelectBox());
      expect(c.sidebarTargetField()).toBe('UPC');
    });

    it('should set sidebarSourceFields from the matching calculation row', async () => {
      const sourceFields = [{ name: 'Field1', sampleValues: ['a'] }];
      const calcWithSources: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields,
          formula: 'FORMULA_1',
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSources);
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());

      expect(c.sidebarSourceFields()).toEqual(sourceFields);
    });

    it('should set sidebarExistingFormula to the provided formula', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      c.editFormula('GTIN', 'CONCAT(A, B)', event, createMockSelectBox());
      expect(c.sidebarExistingFormula()).toBe('CONCAT(A, B)');
    });

    it('should set sidebarExistingDescription from the matching variant', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: 'FORMULA_1',
          isPrimaryKey: false,
          variants: [
            { formula: 'FORMULA_1', description: 'Description for F1', lastUsedAt: '2026-01-01' },
            { formula: 'FORMULA_2', description: 'Description for F2', lastUsedAt: '2026-01-02' },
          ],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());

      expect(c.sidebarExistingDescription()).toBe('Description for F1');
    });

    it('should set sidebarExistingDescription to null when formula not found in variants', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [],
          formula: 'FORMULA_1',
          isPrimaryKey: false,
          variants: [{ formula: 'OTHER_FORMULA', description: 'Other desc', lastUsedAt: '2026-01-01' }],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());

      expect(c.sidebarExistingDescription()).toBeNull();
    });

    it('should set sidebarExistingDescription to null when no variants exist', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());

      expect(c.sidebarExistingDescription()).toBeNull();
    });

    it('should set sidebarOpen to true', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());
      expect(c.sidebarOpen()).toBe(true);
    });

    it('should stop event propagation', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should set sidebarSourceFields to empty array when row is not found', async () => {
      const { component: c } = await setupComponent([]);
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      c.editFormula('NON_EXISTENT', 'FORMULA', event, createMockSelectBox());
      expect(c.sidebarSourceFields()).toEqual([]);
    });

    it('should close and blur the selectBox', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      const mockSelectBox = createMockSelectBox();

      c.editFormula('GTIN', 'FORMULA_1', event, mockSelectBox);

      expect(mockSelectBox.instance?.close).toHaveBeenCalled();
      expect(mockSelectBox.instance?.blur).toHaveBeenCalled();
    });

    it('should not throw when selectBox.instance is undefined', async () => {
      const { component: c } = await setupComponent();
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      const mockSelectBox = { instance: undefined } as unknown as DxSelectBoxComponent;

      expect(() => c.editFormula('GTIN', 'FORMULA_1', event, mockSelectBox)).not.toThrow();
    });
  });

  describe('onSidebarClose()', () => {
    it('should set sidebarOpen to false', async () => {
      const { component: c } = await setupComponent();
      c.sidebarOpen.set(true);

      c.onSidebarClose();

      expect(c.sidebarOpen()).toBe(false);
    });

    it('should not modify other sidebar signals', async () => {
      const { component: c } = await setupComponent();
      c.sidebarOpen.set(true);
      c.sidebarMode.set(SIDEBAR_MODE.EDIT);
      c.sidebarTargetField.set('GTIN');
      c.sidebarSourceFields.set([{ name: 'Field1', sampleValues: ['a'] }]);
      c.sidebarExistingFormula.set('FORMULA');
      c.sidebarExistingDescription.set('Description');

      c.onSidebarClose();

      expect(c.sidebarOpen()).toBe(false);
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.EDIT);
      expect(c.sidebarTargetField()).toBe('GTIN');
      expect(c.sidebarSourceFields()).toEqual([{ name: 'Field1', sampleValues: ['a'] }]);
      expect(c.sidebarExistingFormula()).toBe('FORMULA');
      expect(c.sidebarExistingDescription()).toBe('Description');
    });

    it('should be safe to call when sidebar is already closed', async () => {
      const { component: c } = await setupComponent();
      expect(c.sidebarOpen()).toBe(false);

      expect(() => c.onSidebarClose()).not.toThrow();
      expect(c.sidebarOpen()).toBe(false);
    });
  });

  describe('sidebar integration with createNewFormula and editFormula', () => {
    const createMockSelectBox = () =>
      ({ instance: { close: jest.fn(), blur: jest.fn() } }) as unknown as DxSelectBoxComponent;

    it('should switch from edit mode to create mode correctly', async () => {
      const calcWithVariants: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields: [{ name: 'UPC', sampleValues: ['123'] }],
          formula: 'FORMULA_1',
          isPrimaryKey: false,
          variants: [{ formula: 'FORMULA_1', description: 'Existing desc', lastUsedAt: '2026-01-01' }],
        } as any,
      ];
      const { component: c } = await setupComponent(calcWithVariants);
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      // First open in edit mode
      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.EDIT);
      expect(c.sidebarExistingFormula()).toBe('FORMULA_1');
      expect(c.sidebarExistingDescription()).toBe('Existing desc');

      // Close sidebar
      c.onSidebarClose();

      // Open in create mode
      c.createNewFormula('GTIN');
      expect(c.sidebarMode()).toBe(SIDEBAR_MODE.CREATE);
      expect(c.sidebarExistingFormula()).toBeNull();
      expect(c.sidebarExistingDescription()).toBeNull();
    });

    it('should preserve source fields when switching modes for same target', async () => {
      const sourceFields = [{ name: 'UPC', sampleValues: ['123', '456'] }];
      const calcWithSources: CalcWithPk[] = [
        {
          targetField: 'GTIN',
          dataType: 'string',
          sourceFields,
          formula: 'FORMULA_1',
          isPrimaryKey: false,
        },
      ];
      const { component: c } = await setupComponent(calcWithSources);
      const event = { stopPropagation: jest.fn() } as unknown as Event;

      c.editFormula('GTIN', 'FORMULA_1', event, createMockSelectBox());
      expect(c.sidebarSourceFields()).toEqual(sourceFields);

      c.onSidebarClose();

      c.createNewFormula('GTIN');
      expect(c.sidebarSourceFields()).toEqual(sourceFields);
    });
  });
});
