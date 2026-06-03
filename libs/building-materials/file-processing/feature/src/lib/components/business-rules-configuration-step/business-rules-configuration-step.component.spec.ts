import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesConfigurationStepComponent } from './business-rules-configuration-step.component';
import { DATA_TYPE_LABELS, FileCalculation } from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { EMPTY, Subject, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';

describe('BusinessRulesConfigurationStepComponent', () => {
  let component: BusinessRulesConfigurationStepComponent;
  let fixture: ComponentFixture<BusinessRulesConfigurationStepComponent>;

  const mockCalculations: FileCalculation[] = [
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
    },
  ];

  async function setupComponent(
    calculations: FileCalculation[] | null = mockCalculations,
    overrides?: {
      confirmCalculationsSuccess$?: Subject<void>;
      confirmCalculationsFailure$?: Subject<void>;
      getCalculationsSuccess$?: Subject<void>;
      getCalculationsFailure$?: Subject<void>;
      fileId?: string | null;
    }
  ) {
    const confirmCalculationsSuccess$ = overrides?.confirmCalculationsSuccess$ ?? new Subject<void>();
    const confirmCalculationsFailure$ = overrides?.confirmCalculationsFailure$ ?? new Subject<void>();
    const getCalculationsSuccess$ = overrides?.getCalculationsSuccess$ ?? new Subject<void>();
    const getCalculationsFailure$ = overrides?.getCalculationsFailure$ ?? new Subject<void>();
    const fileId = overrides?.fileId !== undefined ? overrides.fileId : 'test-file-id';
    const mockFacade = {
      calculations$: of(calculations),
      getCalculations: jest.fn(),
      confirmCalculations: jest.fn(),
      confirmCalculationsSuccess$: confirmCalculationsSuccess$.asObservable(),
      confirmCalculationsFailure$: confirmCalculationsFailure$.asObservable(),
      getCalculationsSuccess$: getCalculationsSuccess$.asObservable() as any,
      getCalculationsFailure$: getCalculationsFailure$.asObservable() as any,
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
      ],
    }).compileComponents();

    const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
    const testComponent = testFixture.componentInstance;
    testFixture.detectChanges();

    return {
      fixture: testFixture,
      component: testComponent,
      mockFacade,
      confirmCalculationsSuccess$,
      confirmCalculationsFailure$,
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
      { targetField: 'EMPTY', dataType: 'string', sourceFields: [], formula: null },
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
    const multiSourceCalculation: FileCalculation[] = [
      {
        targetField: 'COMBINED_FIELD',
        dataType: 'string',
        sourceFields: [
          { name: 'Field1', sampleValues: ['a'] },
          { name: 'Field2', sampleValues: ['b'] },
        ],
        formula: 'CONCAT(Field1, Field2)',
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

    it('should have isContinueDisabled as false by default', async () => {
      const { component: c } = await setupComponent();

      expect(c.isContinueDisabled()).toBe(false);
    });

    it('should have hasDraftSave as false', async () => {
      const { component: c } = await setupComponent();

      expect(c.hasDraftSave()).toBe(false);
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
    it('should set isSaving to true and call confirmCalculations with fileId', async () => {
      const { component: c, mockFacade } = await setupComponent();

      c.onContinue();

      expect(c.isSaving()).toBe(true);
      expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('test-file-id');
    });

    it('should not call confirmCalculations when fileId is null', async () => {
      const { component: c, mockFacade } = await setupComponent(mockCalculations, { fileId: null });

      c.onContinue();

      expect(mockFacade.confirmCalculations).not.toHaveBeenCalled();
      expect(c.isSaving()).toBe(false);
    });
  });

  describe('confirmCalculationsSuccess$ subscription', () => {
    it('should set isSaving to false and notify registry when success emits', async () => {
      const confirmCalculationsSuccess$ = new Subject<void>();
      const { component: c } = await setupComponent(mockCalculations, { confirmCalculationsSuccess$ });
      const registry = TestBed.inject(StepStrategyRegistryService);
      const notifySpy = jest.spyOn(registry, 'notifySuccess');
      c.isSaving.set(true);

      confirmCalculationsSuccess$.next();

      expect(c.isSaving()).toBe(false);
      expect(notifySpy).toHaveBeenCalled();
    });
  });

  describe('confirmCalculationsFailure$ subscription', () => {
    it('should set isSaving to false when failure emits', async () => {
      const confirmCalculationsFailure$ = new Subject<void>();
      const { component: c } = await setupComponent(mockCalculations, { confirmCalculationsFailure$ });
      c.isSaving.set(true);

      confirmCalculationsFailure$.next();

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
});
