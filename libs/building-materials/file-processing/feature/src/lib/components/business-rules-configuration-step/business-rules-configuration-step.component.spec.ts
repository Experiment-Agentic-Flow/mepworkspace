import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesConfigurationStepComponent } from './business-rules-configuration-step.component';
import { DATA_TYPE_LABELS, FileCalculation } from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { EMPTY, Subject, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';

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
  ];

  async function setupComponent(
    calculations: FileCalculation[] | null = mockCalculations,
    overrides?: {
      confirmCalculationsSuccess$?: Subject<void>;
      confirmCalculationsFailure$?: Subject<void>;
    }
  ) {
    const confirmCalculationsSuccess$ = overrides?.confirmCalculationsSuccess$ ?? new Subject<void>();
    const confirmCalculationsFailure$ = overrides?.confirmCalculationsFailure$ ?? new Subject<void>();
    const mockFacade = {
      calculations$: of(calculations),
      getCalculations: jest.fn(),
      confirmCalculations: jest.fn(),
      confirmCalculationsSuccess$: confirmCalculationsSuccess$.asObservable(),
      confirmCalculationsFailure$: confirmCalculationsFailure$.asObservable(),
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
                  get: jest.fn().mockReturnValue('test-file-id'),
                },
              },
            },
          },
        },
        StepStrategyRegistryService,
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

  it('should map calculationRows from calculations when calculations are loaded', () => {
    const rows = component.calculationRows();

    expect(rows.length).toBe(3);
    expect(rows[0]).toEqual({
      targetField: 'GTIN',
      dataType: 'string',
      sourceFields: [
        {
          name: '12 digits UPC',
          sampleValues: ['690291087745', '690291087639', '690291087647'],
        },
      ],
      formula: 'LPAD(COALESCE(NULLIF(TRIM("12 Digit UPC"), ""), TRIM("UPC")), 14, "0")',
      sourceFieldName: '12 digits UPC',
      sampleValues: ['690291087745', '690291087639', '690291087647'],
    });
  });

  it('should map multiple source fields with comma separator when calculation has multiple sources', async () => {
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
    expect(rows[0].sourceFieldName).toBe('Field1, Field2');
  });

  it('should flatten sample values from multiple source fields', async () => {
    const multiSourceCalculation: FileCalculation[] = [
      {
        targetField: 'COMBINED_FIELD',
        dataType: 'string',
        sourceFields: [
          { name: 'Field1', sampleValues: ['a', 'b'] },
          { name: 'Field2', sampleValues: ['c', 'd'] },
        ],
        formula: 'CONCAT(Field1, Field2)',
      },
    ];

    const { component: newComponent } = await setupComponent(multiSourceCalculation);

    const rows = newComponent.calculationRows();
    expect(rows[0].sampleValues).toEqual(['a', 'b', 'c', 'd']);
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

  it('should return early when formula is null in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const updateSpy = jest.spyOn(component.formulaTooltips, 'update');

    component.checkFormulaOverflow({ currentTarget: host } as unknown as MouseEvent, null, 'PS_GROUP');

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('should not update tooltip when formula element is missing in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const updateSpy = jest.spyOn(component.formulaTooltips, 'update');

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'NULLIF("Wt.", 0.01)',
      'INDV_WEIGHT'
    );

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('should not update tooltip when formula does not overflow in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const text = document.createElement('span');
    text.className = 'formula-text';
    host.appendChild(text);

    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 120 });
    Object.defineProperty(text, 'offsetWidth', { configurable: true, value: 120 });

    const updateSpy = jest.spyOn(component.formulaTooltips, 'update');

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'List Price Effective March 10, 2025 * 0.9',
      'COL3'
    );

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('should update tooltip map when formula overflows in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const text = document.createElement('span');
    text.className = 'formula-text';
    host.appendChild(text);

    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 300 });
    Object.defineProperty(text, 'offsetWidth', { configurable: true, value: 120 });

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO',
      'VENDOR_CATALOG_NO'
    );

    expect(component.formulaTooltips()['VENDOR_CATALOG_NO']).toBe(
      'LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO'
    );
  });

  it('should preserve existing tooltips when another overflow is detected', () => {
    const host = document.createElement('div');
    const text = document.createElement('span');
    text.className = 'formula-text';
    host.appendChild(text);

    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 260 });
    Object.defineProperty(text, 'offsetWidth', { configurable: true, value: 100 });

    component.formulaTooltips.set({ GTIN: 'existing-formula' });

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'NULLIF("Wt.", 0.01)',
      'INDV_WEIGHT'
    );

    expect(component.formulaTooltips()).toEqual({
      GTIN: 'existing-formula',
      INDV_WEIGHT: 'NULLIF("Wt.", 0.01)',
    });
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
      TestBed.resetTestingModule();
      const facadeWithoutId = {
        calculations$: of(mockCalculations),
        getCalculations: jest.fn(),
        confirmCalculations: jest.fn(),
        confirmCalculationsSuccess$: EMPTY,
        confirmCalculationsFailure$: EMPTY,
      } as unknown as jest.Mocked<FileProcessingFacade>;

      await TestBed.configureTestingModule({
        imports: [BusinessRulesConfigurationStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: facadeWithoutId },
          {
            provide: ActivatedRoute,
            useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue(null) } } } },
          },
          StepStrategyRegistryService,
        ],
      }).compileComponents();

      const testFixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
      const testComponent = testFixture.componentInstance;
      testFixture.detectChanges();

      testComponent.onContinue();

      expect(facadeWithoutId.confirmCalculations).not.toHaveBeenCalled();
      expect(testComponent.isSaving()).toBe(false);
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

  describe('ngOnDestroy', () => {
    it('should clear the registry on destroy', async () => {
      const { fixture: f } = await setupComponent();
      const registry = TestBed.inject(StepStrategyRegistryService);

      f.destroy();

      expect(registry.currentStrategy()).toBeNull();
    });
  });
});
