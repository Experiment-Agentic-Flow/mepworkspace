import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from './../../application-services/state.service';

import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import {
  PassesChange,
  StateService as SharedTakeoffCalulatorFeatureStateService,
  TakeoffCalculatorComponent,
  TakeoffCalculatorMessageKey,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffVariable,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitDto, UnitRepository, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComponentModalComponent, SpinnerComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Pass, PassType } from 'libs/ecui/shared/estimates/feature/src/lib/data/pass';
import { MultiWindowService } from 'ngx-multi-window';
import { EcuiTakeoffCalculatorComponent } from './ecui-takeoff-calculator.component';

describe('EcuiTakeoffCalculatorComponent', () => {
  let component: EcuiTakeoffCalculatorComponent;
  let fixture: ComponentFixture<EcuiTakeoffCalculatorComponent>;
  let takeoffCalculatorService: TakeoffCalculatorService;
  let multiWindowService: MultiWindowService;
  let canvasManager: CanvasManager;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let messageSpy;
  let stateService: StateService;
  let sharedTakeoffCalulatorFeatureStateService: SharedTakeoffCalulatorFeatureStateService;

  const unitTypeDto1 = new UnitTypeDto('1', 'Length', 1);
  const unitTypeDto2 = new UnitTypeDto('2', 'Area', 2);

  function createUnitDto(code: string, name: string, unitTypeId: string) {
    const dto = new UnitDto();
    dto.code = code;
    dto.name = name;
    dto.unitTypeId = unitTypeId;
    return dto;
  }

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
    [createUnitDto('sqft', 'Square Feet', unitTypeDto2.id), createUnitDto('ft', 'Feet', unitTypeDto1.id)],
    [unitTypeDto1, unitTypeDto2],
    'Number'
  );

  const unitRepositoryStub = <any>{
    doUnitConversion: () => {
      return 0;
    },
    getRepositoryByKey: () => {
      return repositoryByKeyForUnits;
    },
    getUnits: () => {
      return of([]);
    },
    getBaseLengthUnit: () => {
      return 'ft';
    },
    getBaseAreaUnit: () => {
      return 'sqft';
    },
  };

  const { GROUP_TYPE } = AnnotationsConstants;

  beforeEach(async () => {
    stateService = MockService(StateService);
    (stateService.annotationGroupType$ = EMPTY),
      (stateService.selectedAnnotationGroup$ = EMPTY),
      (stateService.toggleAnnotationDetailsPanel = jasmine.createSpy('toggleAnnotationDetailsPanel')),
      (stateService.clearSelectedAnnotationGroup = jasmine.createSpy('clearSelectedAnnotationGroup')),
      (stateService.linkAnnotationGroup = jasmine.createSpy('linkAnnotationGroup'));
    stateService.unlinkTakeoffs = jasmine.createSpy('unlinkTakeoffs');

    sharedTakeoffCalulatorFeatureStateService = MockService(SharedTakeoffCalulatorFeatureStateService);
    //sharedTakeoffCalulatorFeatureStateService.annotationLength$ = EMPTY;
    //sharedTakeoffCalulatorFeatureStateService.annotationCount$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = EMPTY;

    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    takeoffCalculatorService.changes$ = EMPTY;

    spyOnAllFunctions(takeoffCalculatorService);
    multiWindowService = MockService(MultiWindowService);
    let estimate = new Estimate('1');
    const message = {
      messageId: '1',
      sendTime: 1,
      senderId: '',
      event: 'estimateItemSelected',
      recipientId: '12',
      type: 0,
      data: { estimateId: estimate.id },
    };
    messageSpy = spyOn(multiWindowService, 'onMessage').and.returnValue(of(message));
    const windows = [
      {
        heartbeat: 1652242443509,
        id: 'h61y4r1zgorse',
        name: '1',
        self: false,
        stalled: false,
      },
    ];
    spyOn(multiWindowService, 'getKnownWindows').and.returnValue(windows);

    canvasManager = MockService(CanvasManager);
    //spyOnAllFunctions(canvasManager);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByGroupIds: jasmine.createSpy('selectAnnotationsByGroupIds'),
      selectAnnotationsByTakeoffIds: jasmine.createSpy('selectAnnotationsByTakeoffIds'),
    });

    const formulaRepositoryStub = <any>{
      getById() {
        return of([]);
      },
    };

    let store = {};
    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      },
    };
    spyOn(localStorage, 'getItem').and.callFake(mockLocalStorage.getItem);
    spyOn(localStorage, 'setItem').and.callFake(mockLocalStorage.setItem);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        EcuiTakeoffCalculatorComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(TakeoffCalculatorComponent),
        MockComponent(BsComponentModalComponent),
        MockComponent(SpinnerComponent),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: SharedTakeoffCalulatorFeatureStateService, useValue: sharedTakeoffCalulatorFeatureStateService },
        { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('selectedAnnotationGroup$', () => {
    [
      null,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.linkedView }] } as AnnotationGroup,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine }] } as AnnotationGroup,
    ].forEach((annotationGroup) =>
      it(`should return selected annotation value and toggle annotation details panel`, () => {
        stateService.selectedAnnotationGroup$ = of(annotationGroup);
        createComponent();
        component.ngOnInit();

        expect(component.selectedAnnotationGroup).toBe(annotationGroup);
      })
    );

    let mockAnnotationGroup = {
      id: 'ag-123',
      annotations: [{ groupType: undefined }],
    } as AnnotationGroup;

    it('should select annotation and value when previous annotation group defined and current annotation group undefined', () => {
      stateService.selectedAnnotationGroup$ = of(undefined);
      createComponent();
      component.estimateItemAddInProgress = true;
      component.keepAnnotationSelected = true;
      component.selectedAnnotationGroup = mockAnnotationGroup;

      const selectAnnotationAndValueSpy = spyOn(component, 'selectAnnotationAndValue');
      component.ngOnInit();

      expect(selectAnnotationAndValueSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit selected annotation group when selected annotation group isdefined', () => {
      stateService.selectedAnnotationGroup$ = of(mockAnnotationGroup);
      createComponent();
      component.keepAnnotationSelected = false;

      const onSelectedAnnotationGroupEmitSpy = spyOn(component.onSelectedAnnotationGroup, 'emit');
      component.ngOnInit();

      expect(onSelectedAnnotationGroupEmitSpy).toHaveBeenCalledWith(mockAnnotationGroup);
    });
  });

  it('should call onEmptyEstimateItemSelected function if empty item is selected', () => {
    localStorage.setItem('emptyItemSelected', 'true');
    expect(localStorage.getItem('emptyItemSelected')).toBeTruthy();

    createComponent();
    const onEmptyEstimateItemSelectedSpy = spyOn(component, 'onEmptyEstimateItemSelected');
    component.ngOnInit();

    expect(onEmptyEstimateItemSelectedSpy).toHaveBeenCalledTimes(1);
  });

  it('should call store function on TC service when click on Add button ', () => {
    createComponent();
    //let expected = { value: '{"resultValue":3,"subtract":false}' };
    let expected = new TakeoffCalculatorResult();
    component.onAdd(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Add, expected);
  });

  it('should call store function on TC service when click on Subtract button ', () => {
    createComponent();
    //let expected = { value: '{"resultValue":3,"subtract":true}' };
    let expected = new TakeoffCalculatorResult();
    component.onSubtract(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Subtract, expected);
  });

  it('should call store function on TC service when click on onReplacePass button ', () => {
    createComponent();
    //let expected = { value: '{"resultValue":3,"subtract":true}' };
    let expected = new TakeoffCalculatorResult();
    component.onReplacePass(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.ReplacePass, expected);
  });

  it('should call store function on TC service when click on RemovePass button ', () => {
    createComponent();
    //let expected = { value: '{"resultValue":3,"subtract":true}' };
    let expected = new TakeoffCalculatorResult();
    component.onRemovePass(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.RemovePass, expected);
  });

  it('should call store function on TC service when click on onUpdatePass button ', () => {
    createComponent();
    let expected = new TakeoffCalculatorResult();
    component.onUpdatePass(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.UpdatePass, expected);
  });

  it('message service should get all messages', () => {
    createComponent();
    let message = {
      messageId: '1',
      sendTime: 1,
      senderId: '',
      event: 'estimateItemAddedSuccessfully',
      recipientId: '12',
      type: 0,
      data: 'test',
    };
    messageSpy.and.returnValue(of(message));
    component.estimateItemAddInProgress = true;
    component.selectedAnnotationGroup = { id: '1', annotations: [{ groupType: undefined }] } as AnnotationGroup;
    component.ngOnInit();

    message = {
      messageId: '1',
      sendTime: 1,
      senderId: '',
      event: 'emptyItemSelected',
      recipientId: '12',
      type: 0,
      data: 'test',
    };
    messageSpy.and.returnValue(of(message));
    component.ngOnInit();
    expect(component.keepAnnotationSelected).toBeFalsy();
  });

  it('on Empty Estimate Item Selection on grid, should show item picker', () => {
    createComponent();
    const estimate = new Estimate('1');
    localStorage.setItem('estimate', JSON.stringify(estimate.toDto()));
    localStorage.setItem(estimate.id + '-parentTabId', 'parent Id 1');
    component.onEmptyEstimateItemSelected();

    component.onEmptyEstimateItemSelected();

    expect(component.parentTabId).toEqual('parent Id 1');

    const setParentTabIdSpy = spyOn(component, 'setParentTabId');

    const message = {
      messageId: '1',
      sendTime: 1,
      senderId: '2',
      event: 'estimateItemSelected',
      recipientId: '12',
      type: 0,
      data: estimate,
    };
    component.onEmptyEstimateItemSelected(message);
    expect(component.parentTabId).toEqual('2');
    expect(setParentTabIdSpy).toHaveBeenCalledWith(estimate.id);
  });

  it('should show Add Item Popup, on clicking item picker', () => {
    createComponent();
    component.estimateAddItemPopup = undefined;

    component.showAddItemPopup();
    component.hideAddItemPopup([[], []], 'cancel');

    component.estimateAddItemPopup = new BsComponentModalComponent();
    component.showAddItemPopup();

    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showAddItemPopup();
    expect(spy1).toHaveBeenCalled();

    // Requires ids
    const item1 = new AddEstimateTakeoffItem();
    item1.id = 'ei1';
    item1.code = '10:0001';
    item1.description = 'item';
    // Hide it
    const spy2 = spyOn(component.estimateAddItemPopup, 'hide');

    component.estimate = new Estimate('1');
    component.hideAddItemPopup([[item1], []], 'ok');
    expect(spy2).toHaveBeenCalled();
  });

  // it("should send message to add the chosen estimate item",()=>{
  //   createComponent();
  //   component.showItemPicker = true;
  //   component.addEstimateTakeoffItem = new AddEstimateTakeoffItem();

  //   component.addEstimateTakeoffItem.id = 'ei1';
  //   component.addEstimateTakeoffItem.code = '10:0001';
  //   component.addEstimateTakeoffItem.costCenterId = '1';
  //   component.addEstimateTakeoffItem.costLibraryId = '123';

  //   component.addEstimateItem(true);
  //   expect(component.showItemPicker).toBeFalsy();
  //   expect(component.estimateItemAddInProgress).toBeTruthy();
  // });

  it('should select annotation and set value to text inputs', () => {
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const formulaRepository = TestBed.inject(FormulaRepository);

    //sharedTakeoffCalulatorFeatureStateService.annotationLength$ = of(10);
    //sharedTakeoffCalulatorFeatureStateService.annotationCount$ = of({counted: 10, totalCount: 11});
    const mockAnnotationGroups = [
      {
        id: 'test-1-group-id',
        estimateLineItemId: '1',
        annotations: [
          {
            id: 'annotation-1',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
            takeoffId: '1',
          },
        ],
      } as AnnotationGroup,
    ];
    const mockAnnotationsSaved = {
      annotationGroupIds: ['test-1-group-id', 'test-2-group-id'],
      correlationId: '1',
    };

    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = of(mockAnnotationGroups);
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = of(mockAnnotationsSaved);

    component.takeoffCalculator = new TakeoffCalculatorComponent(
      translocoService,
      null,
      formulaRepository,
      null,
      null,
      null,
      sharedTakeoffCalulatorFeatureStateService,
      unitRepositoryStub
    );
    component.selectedAnnotationGroup = { id: '1', annotations: [{ groupType: undefined }] } as AnnotationGroup;

    const variable = new Variable();
    variable.id = '1';
    variable.name = 'X';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    component.takeoffCalculator.linkedVariable = takeoffVariable;
    component.takeoffCalculator.variablesList = [takeoffVariable];
    component.takeoffCalculator.linkedVariable.textInputLogic = new TextInputLogic();
    component.takeoffCalculator.linkedVariableAnnotationValue = 3;

    component.selectAnnotationAndValue();
    //TODO: expect(component.takeoffCalculator.linkedVariable.textInputLogic.value).toBeUndefined();

    //component.takeoffCalculator.linkedVariable.linked = true;
    component.selectAnnotationAndValue();
    //TODO: expect(component.takeoffCalculator.linkedVariable.textInputLogic.value).toEqual('3');
  });

  describe('setInvalidLink', () => {
    [true, false].forEach((value) =>
      it(`should set invalid link status (${value}) based on the value`, () => {
        createComponent();

        const emitSpy = spyOn(component.isInvalidLink, 'emit');
        component.setInvalidLink(value);

        expect(emitSpy).toHaveBeenCalledWith(value);
      })
    );
  });

  it('should respond to changes to linked annotations', () => {
    const changeValue = { takeoffId: 'some id', annotationsBefore: [], annotationsAfter: [] };
    createComponent();
    fixture.detectChanges();

    //const spy = spyOn(component.stateService, "unlinkTakeoffs");
    component.processTakeoffCalculatorServiceChange('dummy', {});
    expect(component.stateService.unlinkTakeoffs).toHaveBeenCalledTimes(0);
    //expect(spy).toHaveBeenCalledTimes(0);

    component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.AnnotationsChanged, [changeValue]);
    expect(component.stateService.unlinkTakeoffs).toHaveBeenCalledTimes(0);
    //expect(spy).toHaveBeenCalledTimes(0);

    changeValue.annotationsBefore = ['123'];
    component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.AnnotationsChanged, [changeValue]);
    expect(component.stateService.unlinkTakeoffs).toHaveBeenCalledTimes(1);
    //expect(spy).toHaveBeenCalledTimes(1);

    //const spy2 = spyOn(component.stateService, "linkAnnotationGroup");
    changeValue.annotationsBefore = ['123'];
    changeValue.annotationsAfter = ['123', 'abc'];
    component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.AnnotationsChanged, [changeValue]);
    expect(component.stateService.linkAnnotationGroup).toHaveBeenCalledTimes(1);
    //expect(spy2).toHaveBeenCalledTimes(1);

    component.processTakeoffCalculatorServiceChange(
      TakeoffCalculatorMessageKey.AnnotationsChanged,
      JSON.stringify([changeValue])
    );

    component.onSelectAnnotationGroup('123');
  });

  it('should respond to changes to passes', () => {
    const estimateItemId = 'ei1';
    const changeValue: PassesChange = new PassesChange(estimateItemId, { passNumber_1: new Pass(PassType.Add, 1) });
    createComponent();
    fixture.detectChanges();

    component.setSelectedEstimateItem(new EstimateItem('1', estimateItemId));

    changeValue.estimateItemId = component.selectedEstimateItem.id;

    component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.PassesChanged, changeValue);
    expect(component.passes).toBeTruthy();

    component.processTakeoffCalculatorServiceChange(
      TakeoffCalculatorMessageKey.PassesChanged,
      JSON.stringify(changeValue)
    );
    expect(component.passes).toBeTruthy();

    component.onReviewPass(undefined);
    expect(component.itemCalculatorHeaderPrefix).toBeFalsy();
    component.onReviewPass(new Pass());
    expect(component.itemCalculatorHeaderPrefix).toBeTruthy();
  });
});
