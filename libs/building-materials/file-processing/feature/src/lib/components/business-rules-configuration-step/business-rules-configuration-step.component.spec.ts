import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesConfigurationStepComponent } from './business-rules-configuration-step.component';
import { DATA_TYPE_LABELS, FileCalculation, ToastNotificationType } from '@hcworkspace/building-materials/file-processing/model';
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
      targetFields$?: Observable<{ name: string }[]>;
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
      const { component: c } = await setupComponent(mockCalculations, {
        primaryKeyTargetFields$: of(['GTIN']),
      });

      expect(c.pendingRows().length).toBe(0);
      expect(c.isContinueDisabled()).toBe(false);
    });

    it('should be true when an added row exists even when a PK is assigned', async () => {
      const { component: c } = await setupComponent(mockCalculations, {
        primaryKeyTargetFields$: of(['GTIN']),
      });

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
    it('should return empty array and zero count when no rows are pending or required', () => {
      expect(component.pendingRows()).toEqual([]);
      expect(component.pendingCount()).toBe(0);
    });

    it('should include added rows with isPending true', () => {
      component.addTargetField('NEW_TARGET');

      expect(component.pendingRows().length).toBe(1);
      expect(component.pendingRows()[0].targetField).toBe('NEW_TARGET');
      expect(component.pendingCount()).toBe(1);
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
    it('should add a row with isPending true and isPrimaryKey false', () => {
      component.addTargetField('NEW_FIELD');

      const row = component.calculationRows().find((r) => r.targetField === 'NEW_FIELD');
      expect(row).toBeDefined();
      expect(row!.isPending).toBe(true);
      expect(row!.isPrimaryKey).toBe(false);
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
  });

  describe('deleteAddedRow()', () => {
    it('should remove the added row from calculationRows', () => {
      component.addTargetField('TO_DELETE');

      component.deleteAddedRow('TO_DELETE');

      expect(component.calculationRows().find((r) => r.targetField === 'TO_DELETE')).toBeUndefined();
    });

    it('should not affect server-side rows', () => {
      component.deleteAddedRow('GTIN');

      expect(component.calculationRows().find((r) => r.targetField === 'GTIN')).toBeDefined();
    });

    it('should show a success toast with the field name and removal message', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');
      component.addTargetField('TO_DELETE');

      component.deleteAddedRow('TO_DELETE');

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

  describe('requestDeleteRequiredRow()', () => {
    it('should set fieldPendingDelete to the targetField', () => {
      const mockEvent = {
        target: document.createElement('div'),
        clientX: 200,
        clientY: 300,
      } as unknown as MouseEvent;

      component.requestDeleteRequiredRow('GTIN', mockEvent);

      expect(component.fieldPendingDelete()).toBe('GTIN');
    });

    it('should compute numeric top and left values for popupPosition', () => {
      const mockEvent = {
        target: document.createElement('div'),
        clientX: 200,
        clientY: 300,
      } as unknown as MouseEvent;

      component.requestDeleteRequiredRow('GTIN', mockEvent);

      const pos = component.popupPosition();
      expect(typeof pos.top).toBe('number');
      expect(typeof pos.left).toBe('number');
    });

    it('should position popup above and left when there is not enough space below or to the right', () => {
      const originalInnerHeight = window.innerHeight;
      const originalInnerWidth = window.innerWidth;
      try {
        Object.defineProperty(window, 'innerHeight', { configurable: true, value: 500 });
        Object.defineProperty(window, 'innerWidth', { configurable: true, value: 700 });

        const btn = document.createElement('button');
        btn.className = 'row-delete-btn';
        jest.spyOn(btn, 'getBoundingClientRect').mockReturnValue({
          top: 420,
          bottom: 440,
          left: 500,
          right: 520,
          width: 20,
          height: 20,
          x: 500,
          y: 420,
          toJSON: jest.fn(),
        });
        const mockEvent = { target: btn, clientX: 520, clientY: 440 } as unknown as MouseEvent;

        component.requestDeleteRequiredRow('GTIN', mockEvent);

        expect(component.popupPosition()).toEqual({ top: 256, left: 133 });
      } finally {
        Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalInnerHeight });
        Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalInnerWidth });
      }
    });

    it('should use getBoundingClientRect when target has .row-delete-btn class', () => {
      const btn = document.createElement('button');
      btn.className = 'row-delete-btn';
      jest.spyOn(btn, 'getBoundingClientRect').mockReturnValue({
        top: 400, bottom: 420, left: 600, right: 640, width: 40, height: 20, x: 600, y: 400, toJSON: jest.fn(),
      });
      const mockEvent = { target: btn, clientX: 620, clientY: 410 } as unknown as MouseEvent;

      component.requestDeleteRequiredRow('VENDOR_CATALOG_NO', mockEvent);

      expect(component.fieldPendingDelete()).toBe('VENDOR_CATALOG_NO');
      const pos = component.popupPosition();
      expect(typeof pos.top).toBe('number');
      expect(typeof pos.left).toBe('number');
    });
  });

  describe('onWindowScroll()', () => {
    it('should clear fieldPendingDelete when it is set', () => {
      component.fieldPendingDelete.set('GTIN');

      component.onWindowScroll();

      expect(component.fieldPendingDelete()).toBeNull();
    });

    it('should not throw when fieldPendingDelete is already null', () => {
      component.fieldPendingDelete.set(null);

      expect(() => component.onWindowScroll()).not.toThrow();
      expect(component.fieldPendingDelete()).toBeNull();
    });
  });

  describe('confirmDeleteRequiredRow()', () => {
    it('should dismiss the server row from calculationRows', async () => {
      const { component: c } = await setupComponent([
        { targetField: 'SERVER_ROW', dataType: 'string', sourceFields: [], formula: null, isPrimaryKey: false },
      ]);
      c.fieldPendingDelete.set('SERVER_ROW');

      c.confirmDeleteRequiredRow();

      expect(c.calculationRows().find((r) => r.targetField === 'SERVER_ROW')).toBeUndefined();
    });

    it('should show a success toast with fieldName and removal message', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');
      component.fieldPendingDelete.set('GTIN');

      component.confirmDeleteRequiredRow();

      expect(showSpy).toHaveBeenCalledWith({
        fieldName: 'GTIN',
        message: ' field was removed',
        type: ToastNotificationType.Success,
      });
    });

    it('should clear fieldPendingDelete after confirmation', () => {
      component.fieldPendingDelete.set('GTIN');

      component.confirmDeleteRequiredRow();

      expect(component.fieldPendingDelete()).toBeNull();
    });

    it('should not show toast or remove rows when fieldPendingDelete is null', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showSpy = jest.spyOn(toastService, 'show');
      component.fieldPendingDelete.set(null);

      component.confirmDeleteRequiredRow();

      expect(showSpy).not.toHaveBeenCalled();
    });
  });

  describe('cancelDeleteRequiredRow()', () => {
    it('should clear fieldPendingDelete', () => {
      component.fieldPendingDelete.set('GTIN');

      component.cancelDeleteRequiredRow();

      expect(component.fieldPendingDelete()).toBeNull();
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
      const { mockFacade } = await setupComponent();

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
});
