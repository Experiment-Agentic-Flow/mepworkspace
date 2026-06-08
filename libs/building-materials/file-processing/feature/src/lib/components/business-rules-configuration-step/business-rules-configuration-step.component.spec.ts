import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesConfigurationStepComponent } from './business-rules-configuration-step.component';
import { DATA_TYPE_LABELS, FileCalculation } from '@hcworkspace/building-materials/file-processing/model';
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
      primaryKeyTargetFields$?: Observable<string[]>;
      fileId?: string | null;
    }
  ) {
    const saveAndConfirmCalculationsSuccess$ = overrides?.saveAndConfirmCalculationsSuccess$ ?? new Subject<void>();
    const saveAndConfirmCalculationsFailure$ =
      overrides?.saveAndConfirmCalculationsFailure$ ?? new Subject<{ error: string }>();
    const getCalculationsSuccess$ = overrides?.getCalculationsSuccess$ ?? new Subject<void>();
    const getCalculationsFailure$ = overrides?.getCalculationsFailure$ ?? new Subject<void>();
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
      primaryKeyTargetFields$: overrides?.primaryKeyTargetFields$ ?? of([]),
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

    it('should have isContinueDisabled as false when at least one PK field is selected', async () => {
      const { component: c } = await setupComponent(mockCalculations, {
        primaryKeyTargetFields$: of(['GTIN']),
      });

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
    it('should set isSaving to true and call saveAndConfirmCalculations with fileId', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onContinue();

      expect(c.isSaving()).toBe(true);
      expect(mockFacade.saveAndConfirmCalculations).toHaveBeenCalledWith('test-file-id');
    });

    it('should not call saveAndConfirmCalculations when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      c.onContinue();

      expect(mockFacade.saveAndConfirmCalculations).not.toHaveBeenCalled();
      expect(c.isSaving()).toBe(false);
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
  });
});
