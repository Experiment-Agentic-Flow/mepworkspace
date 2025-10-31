import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
// Long path
import {
  FormulaResult,
  VariableValue
} from '@hcworkspace/ecui/shared/formulas/model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  MEPEstimateDto,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '../../application-services/state.service';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { EstimateChangeNotifier, EstimateDataAccess } from '@hcworkspace/ecui/shared/estimates/feature';
import {
  Estimate,
  EstimateItem,
} from '../../..';
import {
  ViewState,
  ViewColumnInfo,
  SnackbarService
} from '@hcworkspace/ecui/ui-common';
import {
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffCalculatorMessageKey,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { Pass, PassType, PassValue } from '../../data/pass';
import { TakeoffQuantityChange } from './takeoff-quantity-change';
import { EstimateItemWithOutOfSyncMeasurements } from './services/update-from-linked-measurements/update-from-out-of-sync-measurements-result.model';
import { LinkedMeasurementsService } from './services/update-from-linked-measurements/linked-measurements.service';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';

  
describe('TakeoffQuantityChange', () => {
  const esSvc = <any> {
    update: (value: MEPEstimateDto) => of(value)
  };    
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
      delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
      add: (dto: any) => of(dto),
      addEstimateItems: (value: string[]) => of([])
  };
  const totalSvc = <any>{
      updateEstimateTotalsById(item: any) { return of(true); },
      createEstimateTotals(item: any) { return of(item); },
      deleteEstimateTotalsById(id: string) { return of(true); }
  };
  const wbsLoadSave = <any>{
      updateWbsEstimateIntersects(item: any) { return of(true); },
      addOrUpdateWbsEstimateIntersects(item: any) { return of(item); },
      deleteWbsEstimateIntersects(id: string) { return of(true); },
      get wbsItemIntersectsUpdated$() {return of(undefined)},
      get wbsItemIntersectsUpdateFailed$() {return of(undefined)},
      get wbsItemIntersectsDeleted$() {return of(undefined)},
      get wbsItemIntersectsDeleteFailed$() {return of(undefined)}
  };

  const linkedMeasurementsService = <LinkedMeasurementsService> {
    getUpdatedValuesFromOutOfSyncMeasurements(items: Map<string,EstimateItem>, only?: Measurement) {
       return of({ itemsWithOutOfSyncMeasurements: []});
    }
  }

  const ecNotifier = new EstimateChangeNotifier();

  let subject: TakeoffQuantityChange;
  let viewState: ViewState;
  let undoRedoStack: UndoRedoStack;
  let stateServiceStub : StateService;
  let unitRepository: UnitRepository;
  let estimateDataAccess: EstimateDataAccess;
  let translation: TranslocoService;
  let takeoffCalculatorService: TakeoffCalculatorService;
  let uiContext: { components: { component: any; data: any }[] };
  let estimate: Estimate;
  let estimateItem: EstimateItem;
  let createResult = (value: number = 30, unit: string = "ft", passNumber = 2) => {
    const result = new FormulaResult(subject.takeoffCalculatorEstimateItem.id, "varname", value, unit);
    const values = [new VariableValue("name", value, unit, "", "", "")];
    const takeoffCalculatorResult: TakeoffCalculatorResult = { passNumber: passNumber, passRemark: "", formulaId: "", values: values, formulaResults: [result] };
    return takeoffCalculatorResult;
  }
  takeoffCalculatorService = MockService(TakeoffCalculatorService);
  takeoffCalculatorService.changes$ = EMPTY;
  takeoffCalculatorService.store = (key: string, data: any) => {};

  beforeEach(() => {
    const unitRepositoryStub = <any>{
      doUnitConversion: (value: number, fromUnit: string, toUnit: string) => {
        return fromUnit === toUnit ? value : undefined;
      },
    };

    stateServiceStub = <any>{
      linkAnnotationGroup: (groupId: string, takeoffId: string) => {},
      unlinkTakeoffs: (unlinkTakeoffIds) => {}
    };    

    uiContext =  { components: [] };
       
    translation = { translate: (key) => { return key; } } as TranslocoService;
    let pass = new Pass(PassType.Add, 1);
    estimate = new Estimate("1", "estimateName");
    estimateItem = new EstimateItem(estimate, 'id1');
    estimateItem.takeoffQuantity = 70;
    estimateItem.takeoffUnit = "ft";

    pass.result = new PassValue("name", "ft", estimateItem.takeoffQuantity, "valname", "drawingid", "annotationid");    
    pass.values = [ new PassValue("name", "ft", estimateItem.takeoffQuantity, "valname", "drawingid", "annotationid")];
    estimateItem.passesByNumber[Pass.composePassNumberFieldName(pass.passNumber)] = pass;

    estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
    viewState = new ViewState();
    //viewState.initialize(new FlexGridUpdatableWrapper(new FlexGrid(null), new ViewState()));
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    unitRepository = unitRepositoryStub as UnitRepository;
    undoRedoStack = new UndoRedoStack();
    const snackbarService = TestBed.inject(SnackbarService);

    subject = new TakeoffQuantityChange(viewState, translation, stateServiceStub, linkedMeasurementsService, takeoffCalculatorService, unitRepository, snackbarService, estimateDataAccess, undoRedoStack, uiContext);
    subject.takeoffCalculatorEstimateItem = estimateItem;
  });

  it("should create", () => {
    expect(subject).toBeDefined();
  });


  it('should call updateItemTakeoffQty and store when click on Add button ', () => {
    let storeSpy = spyOn(subject.takeoffCalculatorService, 'store');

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
    expect(storeSpy).toHaveBeenCalled();

    expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(70+30);

    subject.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(estimate, "2")];
    subject.takeoffCalculatorEstimateItem.isAssemblyHeader = true;
    takeoffCalculatorResult.formulaResults.push(takeoffCalculatorResult.formulaResults[0]);

    let updateSpy = spyOn(subject, "updateItemTakeoffQty").and.callThrough();
    subject.onAddToQuantity(takeoffCalculatorResult);
    expect(updateSpy).toHaveBeenCalledTimes(2);
  });

  it('should call updateItemTakeoffQty and store when click on Subtract button ', () => {
    let storeSpy = spyOn(subject.takeoffCalculatorService, 'store');
    const takeoffCalculatorResult = createResult();

    let updateSpy = spyOn(subject, "updateItemTakeoffQty").and.callThrough();
    subject.onSubtractFromQuantity(takeoffCalculatorResult);
    expect(updateSpy).toHaveBeenCalled();     

    expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(70-30);

    expect(storeSpy).toHaveBeenCalled();
  });

  it('should call updateItemTakeoffQty and store when click on onReplacePass button ', () => {
    let storeSpy = spyOn(subject.takeoffCalculatorService, 'store');
    const takeoffCalculatorResult = createResult();

    subject.onReplacePass(takeoffCalculatorResult);

    takeoffCalculatorResult.passNumber = 1;
    
    let updateSpy = spyOn(subject, "updateItemTakeoffQty").and.callThrough();
    subject.onReplacePass(takeoffCalculatorResult);
    expect(updateSpy).toHaveBeenCalled();     

    expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(30);

    expect(storeSpy).toHaveBeenCalled();
  });

  it('should call updateItemTakeoffQty and store when click on onUpdateQuantity button ', () => {
    let storeSpy = spyOn(subject.takeoffCalculatorService, 'store');
    const takeoffCalculatorResult = createResult();

    let updateSpy = spyOn(subject, "updateItemTakeoffQty").and.callThrough();
    subject.onUpdateQuantity(takeoffCalculatorResult);
    expect(updateSpy).toHaveBeenCalled();     

    expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(30);

    expect(storeSpy).toHaveBeenCalled();
  });

  it('should call updateItemTakeoffQty and store when click on onRemovePass button ', () => {
    let storeSpy = spyOn(subject.takeoffCalculatorService, 'store');
    const takeoffCalculatorResult = createResult();

    subject.takeoffCalculatorEstimateItem = undefined;
    subject.onAddToQuantity(takeoffCalculatorResult);
    expect(storeSpy).not.toHaveBeenCalled();

    subject.takeoffCalculatorEstimateItem = estimateItem;

    subject.onRemovePass(undefined);
    expect(storeSpy).not.toHaveBeenCalled();

    takeoffCalculatorResult.passNumber = 1;

    subject.onRemovePass(takeoffCalculatorResult);
    expect(storeSpy).toHaveBeenCalled();

    expect(subject.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(0);

    subject.takeoffCalculatorEstimateItem.childItems = [new EstimateItem(estimate, "2")];
    subject.takeoffCalculatorEstimateItem.isAssemblyHeader = true;
    takeoffCalculatorResult.formulaResults.push(takeoffCalculatorResult.formulaResults[0]);

    takeoffCalculatorResult.passNumber = 1;

    let updateSpy = spyOn(subject, "updateItemTakeoffQty").and.callThrough();
    subject.onRemovePass(takeoffCalculatorResult);
    expect(updateSpy).toHaveBeenCalled();      

  });

  it('should call onAddToQuantity when processTakeoffCalculatorServiceChanges ', () => {
    let spy = spyOn(subject, 'onAddToQuantity');
    const takeoffCalculatorResult = createResult();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Add, takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Add, JSON.stringify(takeoffCalculatorResult));
    expect(spy).toHaveBeenCalledTimes(2);

  });    

  it('should call onSubtractFromQuantity when processTakeoffCalculatorServiceChanges ', () => {
    let spy = spyOn(subject, 'onSubtractFromQuantity');
    const takeoffCalculatorResult = createResult();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Subtract , takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();
  });

  it('should call onUpdatePass when processTakeoffCalculatorServiceChanges ', () => {
    let spy = spyOn(subject, 'onUpdateQuantity');
    const takeoffCalculatorResult = createResult();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Update , takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();
  });    


  it('should call onReplacePass when processTakeoffCalculatorServiceChanges ', () => {
    let spy = spyOn(subject, 'onReplacePass');
    const takeoffCalculatorResult = createResult();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.ReplacePass, takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();
  });    

  it('should call onRemovePass when processTakeoffCalculatorServiceChanges ', () => {
    let spy = spyOn(subject, 'onRemovePass');
    const takeoffCalculatorResult = createResult();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.RemovePass, takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();
  });    


  it('should call onRemovePass when processTakeoffCalculatorServiceChanges ', () => {
    let spy = spyOn(subject, 'onRemovePass');
    const takeoffCalculatorResult = createResult();

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.RemovePass, takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();
  });  

  it('should call snackbar ', () => {
    let spy = spyOn(subject, 'showSnackbar').and.callThrough();
    const takeoffCalculatorResult = createResult();

    let pass = new Pass(PassType.Add, 2);
    pass.values = [ new PassValue("name", "sqyd", 3)];
    estimateItem.passesByNumber[Pass.composePassNumberFieldName(pass.passNumber)] = pass;

    subject.processTakeoffCalculatorServiceChanges(TakeoffCalculatorMessageKey.Add, takeoffCalculatorResult);

    expect(spy).toHaveBeenCalled();
  });  
 
});
