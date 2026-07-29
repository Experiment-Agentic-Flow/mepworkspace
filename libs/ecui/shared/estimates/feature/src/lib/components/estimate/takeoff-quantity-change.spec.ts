import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
// Long path
import { FormulaResult, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '../../application-services/state.service';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType, ValueAndUnit, ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { EstimateChangeNotifier, EstimateDataAccess } from '@hcworkspace/ecui/shared/estimates/feature';
import { Estimate, EstimateItem } from '../../..';
import { ViewState, ViewColumnInfo, SnackbarService } from '@hcworkspace/ecui/ui-common';
import {
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffCalculatorMessageKey,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { Pass, PassType, PassValue } from '../../data/pass';
import { TakeoffQuantityChange } from './takeoff-quantity-change';
import { LinkedMeasurementsService } from './services/update-from-linked-measurements/linked-measurements.service';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { EstimateCommandSpinnerController } from './estimate-command-spinner-controller';

describe('TakeoffQuantityChange', () => {
  const esSvc = <any>{
    update: (value: MEPEstimateDto) => of(value),
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([]),
  };
  const totalSvc = <any>{
    updateEstimateTotalsById(item: any) {
      return of(true);
    },
    createEstimateTotals(item: any) {
      return of(item);
    },
    deleteEstimateTotalsById(id: string) {
      return of(true);
    },
    batchUpdateTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchAddTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchDeleteTotalsPageItemsByIds(ids: string[]) {
      return of(ids?.length ?? 0);
    },
  };
  const wbsLoadSave = <any>{
    updateWbsEstimateIntersects(item: any) {
      return of(true);
    },
    addOrUpdateWbsEstimateIntersects(item: any) {
      return of(item);
    },
    deleteWbsEstimateIntersects(id: string) {
      return of(true);
    },
    get wbsItemIntersectsUpdated$() {
      return of(undefined);
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined);
    },
  };

  const linkedMeasurementsService = <LinkedMeasurementsService>{
    getUpdatedValuesFromOneChangedMeasurement(items: Map<string, EstimateItem>, measurement: Measurement) {
      return of({ itemsWithOutOfSyncMeasurements: [] });
    },
  };

  const ecNotifier = new EstimateChangeNotifier();

  function createEstimateItemWithPass(id: string, annotationId = ''): EstimateItem {
    const estimateItem = new EstimateItem(estimate, id);

    Object.assign(estimateItem, {
      id,
      passesByNumber: {
        passNumber_1: {
          passNumber: 1,
          remark: 'r',
          values: [{ name: 'L', value: 10, unit: 'ft', annotationId: annotationId }],
        },
      },
    });

    return estimateItem;
  }

  const vuCount = new ValueAndUnit(10, 'each');
  const vuLength = new ValueAndUnit(10, 'ft');
  const vuArea = new ValueAndUnit(10, 'sqft');

  let subject: TakeoffQuantityChange;
  let viewState: ViewState;
  let undoRedoStack: UndoRedoStack;
  let stateServiceStub: StateService;
  let unitRepository: UnitRepository;
  let estimateDataAccess: EstimateDataAccess;
  let translation: TranslocoService;
  let takeoffCalculatorService: TakeoffCalculatorService;
  let snackbarService: SnackbarService;
  let uiContext: { components: { component: any; data: any }[] };
  let estimate: Estimate;
  let estimateItem: EstimateItem;
  let createResult = (value: number = 30, unit: string = 'ft', passNumber = 2) => {
    const result = new FormulaResult(subject.takeoffCalculatorEstimateItem.id, 'varname', value, unit);
    const values = [new VariableValue('name', value, unit, '', '', '')];
    const takeoffCalculatorResult: TakeoffCalculatorResult = {
      passNumber: passNumber,
      passRemark: '',
      formulaId: '',
      values: values,
      formulaResults: [result],
    };
    return takeoffCalculatorResult;
  };
  beforeEach(() => {
    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    takeoffCalculatorService.changes$ = EMPTY;
    takeoffCalculatorService.store = (key: string, data: any) => {};
    const unitRepositoryStub = <any>{
      doUnitConversion: (value: number, fromUnit: string, toUnit: string) => {
        return fromUnit === toUnit ? value : undefined;
      },
    };

    stateServiceStub = <any>{
      linkAnnotationGroup: (groupId: string, takeoffId: string) => {},
      unlinkTakeoffs: (unlinkTakeoffIds) => {},
    };

    uiContext = { components: [] };

    translation = {
      translate: (key) => {
        return key;
      },
    } as TranslocoService;
    let pass = new Pass(PassType.Add, 1);
    estimate = new Estimate('1', 'estimateName');
    estimateItem = new EstimateItem(estimate, 'id1');
    estimateItem.takeoffQuantity = 70;
    estimateItem.takeoffUnit = 'ft';

    pass.result = new PassValue('name', 'ft', estimateItem.takeoffQuantity, 'valname', 'drawingid', 'annotationid');
    pass.values = [new PassValue('name', 'ft', estimateItem.takeoffQuantity, 'valname', 'drawingid', 'annotationid')];
    estimateItem.passesByNumber[Pass.composePassNumberFieldName(pass.passNumber)] = pass;

    estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
    viewState = new ViewState();
    //viewState.initialize(new FlexGridUpdatableWrapper(new FlexGrid(null), new ViewState()));
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    unitRepository = unitRepositoryStub as UnitRepository;
    undoRedoStack = new UndoRedoStack();
    snackbarService = TestBed.inject(SnackbarService);

    subject = new TakeoffQuantityChange(
      viewState,
      translation,
      stateServiceStub,
      linkedMeasurementsService,
      takeoffCalculatorService,
      unitRepository,
      snackbarService,
      estimateDataAccess,
      undoRedoStack,
      uiContext
    );
    subject.takeoffCalculatorEstimateItem = estimateItem;
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('onAddToQuantity', () => {
    it('should add quantity and notify takeoff service when result is valid', () => {
      let storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');

      let takeoffCalculatorResult = createResult();

      subject.takeoffCalculatorEstimateItem = undefined;
      subject.onAddToQuantity(takeoffCalculatorResult);
      expect(storeSpy).not.toHaveBeenCalled();

      subject.takeoffCalculatorEstimateItem = estimateItem;
      takeoffCalculatorResult.formulaResults = [];
      subject.onAddToQuantity(takeoffCalculatorResult);
      expect(storeSpy).not.toHaveBeenCalled();

      takeoffCalculatorResult = createResult();
      subject.onAddToQuantity(takeoffCalculatorResult);
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: estimateItem.id })
      );

      expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(70 + 30);

      subject.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(estimate, '2')];
      subject.takeoffCalculatorEstimateItem.isAssemblyHeader = true;
      takeoffCalculatorResult.formulaResults.push(takeoffCalculatorResult.formulaResults[0]);

      let updateSpy = jest.spyOn(subject, 'updateItemTakeoffQty');
      subject.onAddToQuantity(takeoffCalculatorResult);
      expect(updateSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('onSubtractFromQuantity', () => {
    it('should subtract quantity and notify takeoff service when result is valid', () => {
      let storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');
      const takeoffCalculatorResult = createResult();

      subject.onSubtractFromQuantity(takeoffCalculatorResult);

      expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(70 - 30);
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: estimateItem.id })
      );
    });
  });

  describe('onReplacePass', () => {
    it('should replace pass quantity and notify takeoff service when result is valid', () => {
      let storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');
      const takeoffCalculatorResult = createResult();

      subject.onReplacePass(takeoffCalculatorResult);

      takeoffCalculatorResult.passNumber = 1;

      subject.onReplacePass(takeoffCalculatorResult);

      expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(30);
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: estimateItem.id })
      );
    });
  });

  describe('onUpdateQuantity', () => {
    it('should update quantity and notify takeoff service when result is valid', () => {
      let storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');
      const takeoffCalculatorResult = createResult();

      subject.onUpdateQuantity(takeoffCalculatorResult);

      expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(30);
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: estimateItem.id })
      );
    });
  });

  describe('onRemovePass', () => {
    it('should remove pass and notify takeoff service when result is valid', () => {
      let storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');
      const takeoffCalculatorResult = createResult();

      subject.takeoffCalculatorEstimateItem = undefined;
      subject.onAddToQuantity(takeoffCalculatorResult);
      expect(storeSpy).not.toHaveBeenCalled();

      subject.takeoffCalculatorEstimateItem = estimateItem;

      subject.onRemovePass(undefined);
      expect(storeSpy).not.toHaveBeenCalled();

      takeoffCalculatorResult.passNumber = 1;

      subject.onRemovePass(takeoffCalculatorResult);
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: estimateItem.id })
      );

      expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(0);

      subject.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(estimate, '2')];
      subject.takeoffCalculatorEstimateItem.isAssemblyHeader = true;
      takeoffCalculatorResult.formulaResults.push(takeoffCalculatorResult.formulaResults[0]);

      takeoffCalculatorResult.passNumber = 1;

      let updateSpy = jest.spyOn(subject, 'updateItemTakeoffQty');
      subject.onRemovePass(takeoffCalculatorResult);
      expect(updateSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('processTakeoffCalculatorServiceChanges', () => {
    it('should call onAddToQuantity when processTakeoffCalculatorServiceChanges ', () => {
      let spy = jest.spyOn(subject, 'onAddToQuantity');
      const takeoffCalculatorResult = createResult();

      subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Add, takeoffCalculatorResult);

      expect(spy).toHaveBeenCalled();

      subject.processTakeoffCalculatorServiceChanges(
        TakeoffCalculatorMessageKey.Add,
        JSON.stringify(takeoffCalculatorResult)
      );
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should call onSubtractFromQuantity when processTakeoffCalculatorServiceChanges ', () => {
      let spy = jest.spyOn(subject, 'onSubtractFromQuantity');
      const takeoffCalculatorResult = createResult();

      subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Subtract, takeoffCalculatorResult);

      expect(spy).toHaveBeenCalled();
    });

    it('should call onUpdatePass when processTakeoffCalculatorServiceChanges ', () => {
      let spy = jest.spyOn(subject, 'onUpdateQuantity');
      const takeoffCalculatorResult = createResult();

      subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Update, takeoffCalculatorResult);

      expect(spy).toHaveBeenCalled();
    });

    it('should call onReplacePass when processTakeoffCalculatorServiceChanges ', () => {
      let spy = jest.spyOn(subject, 'onReplacePass');
      const takeoffCalculatorResult = createResult();

      subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.ReplacePass, takeoffCalculatorResult);

      expect(spy).toHaveBeenCalled();
    });

    it('should call onRemovePass when processTakeoffCalculatorServiceChanges ', () => {
      let spy = jest.spyOn(subject, 'onRemovePass');
      const takeoffCalculatorResult = createResult();

      subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.RemovePass, takeoffCalculatorResult);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('showSnackbar', () => {
    it('should show error snackbar when unit conversion fails when adding quantity', () => {
      const spySnackbar = jest.spyOn(snackbarService, 'show');
      const takeoffCalculatorResult = createResult();

      let pass = new Pass(PassType.Add, 2);
      pass.values = [new PassValue('name', 'sqyd', 3)];
      estimateItem.passesByNumber[Pass.composePassNumberFieldName(pass.passNumber)] = pass;

      subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Add, takeoffCalculatorResult);

      expect(spySnackbar).toHaveBeenCalledWith(
        'twineworkspace-estimates',
        expect.anything(),
        'passes.conversionErrorSnackbar',
        expect.anything()
      );
    });
  });

  describe('updateEstimateItemsFromAnnotationChange', () => {
    it('should update passes and notify takeoff service when measurements are out of sync', () => {
      const annotationId = '123';
      const selectedItem = createEstimateItemWithPass('i1', annotationId);
      const secondItem = createEstimateItemWithPass('i2');

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      const spy = jest
        .spyOn(linkedMeasurementsService, 'getUpdatedValuesFromOneChangedMeasurement')
        .mockReturnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      const spyStartBlock = jest.spyOn(undoRedoStack, 'startBlock');
      const spyEndBlock = jest.spyOn(undoRedoStack, 'endBlock');
      const spySnackbar = jest.spyOn(snackbarService, 'show');
      const spyTakeoffCalculatorService = jest.spyOn(takeoffCalculatorService, 'store');
      const spyRefreshGrid = jest.spyOn(viewState, 'refreshGrid');
      const spyBatchBegin = jest.spyOn(estimateDataAccess, 'batchUpdateBegin');
      const spyBatchEnd = jest.spyOn(estimateDataAccess, 'batchUpdateEnd').mockImplementation((cb: Function) => cb(1));
      const spyPassModifier = jest
        .spyOn(subject.estimateItemPassModifier, 'replaceItemTakeoffQty')
        .mockReturnValue({ failureReason: undefined });
      const spinnerController = new EstimateCommandSpinnerController();

      viewState.getActiveViewRec = () => {
        return selectedItem;
      };

      subject.updateEstimateItemsFromAnnotationChange(
        [selectedItem],
        annotationId,
        vuCount,
        vuLength,
        vuArea,
        true,
        spinnerController
      );

      expect(linkedMeasurementsService.getUpdatedValuesFromOneChangedMeasurement).toHaveBeenCalledTimes(1);
      const arg = spy.mock.calls[spy.mock.calls.length - 1][0];
      expect(arg instanceof Map).toBe(true);
      expect(arg.has('i1')).toBe(true);

      const resultPayload = {
        itemsWithOutOfSyncMeasurements: [
          {
            estimateItem: selectedItem,
            passes: new Map<string, any>([
              [
                '1',
                {
                  failureReason: null,
                  updatedPassResult: { value: 42, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 42 }],
                  originalPass: { remark: 'r1', passNumber: 1 },
                },
              ],
              [
                '2',
                {
                  failureReason: 'Could not retrieve fomrula',
                  updatedPassResult: null,
                  updatedPassValues: null,
                  originalPass: { remark: 'r2', passNumber: 2 },
                },
              ],
              [
                '3',
                {
                  failureReason: null,
                  updatedPassResult: { value: 82, unit: 'ft' },
                  updatedPassValues: [{ name: 'L1', value: 82 }],
                  originalPass: { remark: 'r3', passNumber: 3 },
                },
              ],
            ]),
          },
          {
            estimateItem: secondItem,
            passes: new Map<string, any>([
              [
                '1',
                {
                  failureReason: null,
                  updatedPassResult: { value: 7, unit: 'ft' },
                  updatedPassValues: [{ name: 'L', value: 7 }],
                  originalPass: { remark: 'r', passNumber: 1 },
                },
              ],
            ]),
          },
        ],
      };

      itemsWithOutOfSyncMeasurementsSubject.next(resultPayload);
      itemsWithOutOfSyncMeasurementsSubject.complete();

      expect(spyTakeoffCalculatorService).toHaveBeenCalled();
      expect(spyRefreshGrid).toHaveBeenCalled();
      expect(spySnackbar).not.toHaveBeenCalled();
      expect(spyStartBlock).toHaveBeenCalled();
      expect(spyEndBlock).toHaveBeenCalled();
      expect(spyBatchBegin).toHaveBeenCalled();
      expect(spyBatchEnd).toHaveBeenCalled();
      expect(spyPassModifier).toHaveBeenCalledTimes(3);
    });

    it('should show snackbar on updateEstimateItemsFromAnnotationChange fail', () => {
      const annotationId = '123';
      const selectedItem = createEstimateItemWithPass('i1', annotationId);

      const itemsWithOutOfSyncMeasurementsSubject = new Subject<any>();
      let spy = jest
        .spyOn(linkedMeasurementsService, 'getUpdatedValuesFromOneChangedMeasurement')
        .mockReturnValue(itemsWithOutOfSyncMeasurementsSubject.asObservable());
      let spySnackbar = jest.spyOn(snackbarService, 'show');
      const spinnerController = new EstimateCommandSpinnerController();

      subject.updateEstimateItemsFromAnnotationChange(
        [selectedItem],
        annotationId,
        vuCount,
        vuLength,
        vuArea,
        false,
        spinnerController
      );
      itemsWithOutOfSyncMeasurementsSubject.error(new Error('oops'));

      expect(spySnackbar).toHaveBeenCalled();
    });
  });

  describe('applyTakeoffCalculatorResult', () => {
    it('should not set formulaId when estimate item is assembly header', () => {
      const assemblyHeader = new EstimateItem(estimate, 'header1');
      assemblyHeader.isAssemblyHeader = true;
      assemblyHeader.assemblyHeaderId = 'header1';
      assemblyHeader.takeoffUnit = 'ft';
      subject.takeoffCalculatorEstimateItem = assemblyHeader;

      const headerResult = new FormulaResult(assemblyHeader.id, 'header', 25, 'ft');
      const values = [new VariableValue('name', 25, 'ft', '', '', '')];
      const result: TakeoffCalculatorResult = {
        passNumber: 1,
        passRemark: '',
        formulaId: 'someFormulaId',
        values: values,
        formulaResults: [headerResult],
      };

      // Spy on updateItemTakeoffQty to simulate pass creation with formulaId
      jest
        .spyOn(subject.estimateItemPassModifier, 'updateItemTakeoffQty')
        .mockImplementation((item, value, unit, passValues, remark, formulaId, changeMethod) => {
          const passKey = Pass.composePassNumberFieldName(result.passNumber);
          const pass = new Pass(PassType.Add, result.passNumber);
          pass.result = new PassValue('name', unit, value);
          pass.values = passValues;
          pass.remark = remark;
          pass.formulaId = formulaId; // This should be empty for assembly headers
          item.passesByNumber[passKey] = pass;
          return { failureReason: null, annotationsBefore: [], annotationsAfter: [] };
        });

      const storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');

      subject.applyTakeoffCalculatorResult(result, ChangeMethod.AddQuantity);

      // Verify pass was added to the item
      const passKey = Pass.composePassNumberFieldName(1);
      expect(assemblyHeader.passesByNumber[passKey]).toBeDefined();

      // Verify formulaId was not set (should be empty for assembly headers)
      expect(assemblyHeader.passesByNumber[passKey].formulaId).toBe('');

      // Verify takeoffCalculatorService was notified
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: assemblyHeader.id })
      );
    });

    it('should not set formulaId when estimate item is assembly member', () => {
      const assemblyMember = new EstimateItem(estimate, 'member1');
      assemblyMember.isAssemblyMember = true;
      assemblyMember.assemblyHeaderId = 'header1';
      assemblyMember.assemblyMemberId = 'member1';
      assemblyMember.takeoffUnit = 'm';
      subject.takeoffCalculatorEstimateItem = assemblyMember;

      const memberResult = new FormulaResult(assemblyMember.id, 'member', 15, 'm');
      const values = [new VariableValue('name', 15, 'm', '', '', '')];
      const result: TakeoffCalculatorResult = {
        passNumber: 2,
        passRemark: '',
        formulaId: 'someFormulaId',
        values: values,
        formulaResults: [memberResult],
      };

      // Spy on updateItemTakeoffQty to simulate pass creation with formulaId
      jest
        .spyOn(subject.estimateItemPassModifier, 'updateItemTakeoffQty')
        .mockImplementation((item, value, unit, passValues, remark, formulaId, changeMethod) => {
          const passKey = Pass.composePassNumberFieldName(result.passNumber);
          const pass = new Pass(PassType.Add, result.passNumber);
          pass.result = new PassValue('name', unit, value);
          pass.values = passValues;
          pass.remark = remark;
          pass.formulaId = formulaId; // This should be empty for assembly members
          item.passesByNumber[passKey] = pass;
          return { failureReason: null, annotationsBefore: [], annotationsAfter: [] };
        });

      const storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');

      subject.applyTakeoffCalculatorResult(result, ChangeMethod.AddQuantity);

      // Verify pass was added to the item
      const passKey = Pass.composePassNumberFieldName(2);
      expect(assemblyMember.passesByNumber[passKey]).toBeDefined();

      // Verify formulaId was not set (should be empty for assembly members)
      expect(assemblyMember.passesByNumber[passKey].formulaId || '').toBe('');

      // Verify takeoffCalculatorService was notified
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: assemblyMember.id })
      );
    });

    it('should set formulaId when estimate item is neither assembly header nor member', () => {
      const regularItem = new EstimateItem(estimate, 'regular1');
      regularItem.isAssemblyHeader = false;
      regularItem.isAssemblyMember = false;
      regularItem.takeoffUnit = 'ft';
      subject.takeoffCalculatorEstimateItem = regularItem;

      const itemResult = new FormulaResult(regularItem.id, 'regular', 20, 'ft');
      const values = [new VariableValue('name', 20, 'ft', '', '', '')];
      const result: TakeoffCalculatorResult = {
        passNumber: 1,
        passRemark: '',
        formulaId: 'formulaId123',
        values: values,
        formulaResults: [itemResult],
      };

      // Spy on updateItemTakeoffQty to simulate pass creation with formulaId
      jest
        .spyOn(subject.estimateItemPassModifier, 'updateItemTakeoffQty')
        .mockImplementation((item, value, unit, passValues, remark, formulaId, changeMethod) => {
          const passKey = Pass.composePassNumberFieldName(result.passNumber);
          const pass = new Pass(PassType.Add, result.passNumber);
          pass.result = new PassValue('name', unit, value);
          pass.values = passValues;
          pass.remark = remark;
          pass.formulaId = formulaId; // This should contain the actual formulaId for regular items
          item.passesByNumber[passKey] = pass;
          return { failureReason: null, annotationsBefore: [], annotationsAfter: [] };
        });

      const storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');

      subject.applyTakeoffCalculatorResult(result, ChangeMethod.AddQuantity);

      // Verify pass was added to the item
      const passKey = Pass.composePassNumberFieldName(1);
      expect(regularItem.passesByNumber[passKey]).toBeDefined();

      // Verify formulaId was set correctly for regular items
      expect(regularItem.passesByNumber[passKey].formulaId).toBe('formulaId123');

      // Verify takeoffCalculatorService was notified
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: regularItem.id })
      );
    });

    it('should process assembly header with child items and not set formulaId for children', () => {
      const assemblyHeader = new EstimateItem(estimate, 'header1');
      assemblyHeader.isAssemblyHeader = true;
      assemblyHeader.assemblyHeaderId = 'header1';
      assemblyHeader.takeoffUnit = 'ft';

      const childMember1 = new EstimateItem(estimate, 'child1');
      childMember1.isAssemblyMember = true;
      childMember1.assemblyHeaderId = 'header1';
      childMember1.takeoffUnit = 'ft';

      const childMember2 = new EstimateItem(estimate, 'child2');
      childMember2.isAssemblyMember = true;
      childMember2.assemblyHeaderId = 'header1';
      childMember2.takeoffUnit = 'm';

      assemblyHeader.childItems = [childMember1, childMember2];
      subject.takeoffCalculatorEstimateItem = assemblyHeader;

      const headerResult = new FormulaResult(assemblyHeader.id, 'header', 100, 'ft');
      const childResult1 = new FormulaResult(childMember1.id, 'child1', 50, 'ft');
      const childResult2 = new FormulaResult(childMember2.id, 'child2', 30, 'm');

      const result: TakeoffCalculatorResult = {
        passNumber: 1,
        passRemark: 'test remark',
        formulaId: 'assemblyFormulaId',
        values: [],
        formulaResults: [headerResult, childResult1, childResult2],
      };

      // Spy on updateItemTakeoffQty to simulate pass creation with formulaId
      jest
        .spyOn(subject.estimateItemPassModifier, 'updateItemTakeoffQty')
        .mockImplementation((item, value, unit, passValues, remark, formulaId, changeMethod) => {
          const passKey = Pass.composePassNumberFieldName(result.passNumber);
          const pass = new Pass(PassType.Add, result.passNumber);
          pass.result = new PassValue('name', unit, value);
          pass.values = passValues;
          pass.remark = remark;
          pass.formulaId = formulaId; // This should be empty for both header and members
          item.passesByNumber[passKey] = pass;
          return { failureReason: null, annotationsBefore: [], annotationsAfter: [] };
        });

      const storeSpy = jest.spyOn(subject.takeoffCalculatorService, 'store');
      const batchBeginSpy = jest.spyOn(subject.estimateDataAccess, 'batchUpdateBegin');
      const batchEndSpy = jest
        .spyOn(subject.estimateDataAccess, 'batchUpdateEnd')
        .mockImplementation((cb: Function) => cb(1));

      subject.applyTakeoffCalculatorResult(result, ChangeMethod.AddQuantity);

      const passKey = Pass.composePassNumberFieldName(1);

      // Verify header pass was created without formulaId
      expect(assemblyHeader.passesByNumber[passKey]).toBeDefined();
      expect(assemblyHeader.passesByNumber[passKey].formulaId || '').toBe('');
      expect(assemblyHeader.passesByNumber[passKey].remark).toBe('test remark');

      // Verify child member passes were created without formulaId
      expect(childMember1.passesByNumber[passKey]).toBeDefined();
      expect(childMember1.passesByNumber[passKey].formulaId || '').toBe('');

      expect(childMember2.passesByNumber[passKey]).toBeDefined();
      expect(childMember2.passesByNumber[passKey].formulaId || '').toBe('');

      // Verify batch operations were called
      expect(batchBeginSpy).toHaveBeenCalled();
      expect(batchEndSpy).toHaveBeenCalled();

      // Verify takeoffCalculatorService was notified
      expect(storeSpy).toHaveBeenCalledWith(
        TakeoffCalculatorMessageKey.PassesChanged,
        expect.objectContaining({ estimateItemId: assemblyHeader.id })
      );
    });
  });
});
