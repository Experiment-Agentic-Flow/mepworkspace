import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from './../../application-services/state.service';

import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import {
  AddEstimateItemFromTakeoffCalculator,
  StateService as SharedTakeoffCalulatorFeatureStateService,
  TakeoffCalculatorComponent,
  TakeoffCalculatorMessageKey,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffVariable,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitDto, UnitRepository, UnitTypeDto, UnitTypeTypeName } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComponentModalComponent, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType, SpinnerComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { EcuiTakeoffCalculatorComponent } from './ecui-takeoff-calculator.component';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { MultiWindowManager, MultiWindowMessage } from '@hcworkspace/ecui/utils-common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { TakeoffCalculatorNewGraphicalviewComponent } from '../takeoff-calculator-new-graphicalview/takeoff-calculator-new-graphicalview.component';
import { By } from '@angular/platform-browser';

describe('EcuiTakeoffCalculatorComponent', () => {
  let component: EcuiTakeoffCalculatorComponent;
  let fixture: ComponentFixture<EcuiTakeoffCalculatorComponent>;
  let takeoffCalculatorService: TakeoffCalculatorService;
  let canvasManager: CanvasManager;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let stateService: StateService;
  let sharedTakeoffCalulatorFeatureStateService: SharedTakeoffCalulatorFeatureStateService;
  let messageSubject : Subject<MultiWindowMessage>;
  let snackbarService: jasmine.SpyObj<SnackbarService>;
  let featureFlagsApiStub: Partial<FeatureFlagsApi>;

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

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.selectedAnnotationGroup$ = EMPTY;
    stateService.clearSelectedAnnotationGroup = jasmine.createSpy('clearSelectedAnnotationGroup');
    stateService.linkAnnotationGroup = jasmine.createSpy('linkAnnotationGroup');
    stateService.unlinkTakeoffs = jasmine.createSpy('unlinkTakeoffs');

    sharedTakeoffCalulatorFeatureStateService = MockService(SharedTakeoffCalulatorFeatureStateService);
    //sharedTakeoffCalulatorFeatureStateService.annotationLength$ = EMPTY;
    //sharedTakeoffCalulatorFeatureStateService.annotationCount$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.currentAnnotation$ = EMPTY;

    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    takeoffCalculatorService.changes$ = EMPTY;

    spyOnAllFunctions(takeoffCalculatorService);

    messageSubject = new Subject<MultiWindowMessage>();
    const multiWindowManager = {
      multiWindowMessage$: messageSubject.asObservable(),
      sendMessageToParent: jasmine.createSpy('sendMessageToParent')
    };

    canvasManager = MockService(CanvasManager);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByGroupIds: jasmine.createSpy('selectAnnotationsByGroupIds'),
      selectAnnotationsByTakeoffIds: jasmine.createSpy('selectAnnotationsByTakeoffIds'),
      canvasTool$: EMPTY,
      cancelRunSuccess$: EMPTY,
      setCanvasTool: jasmine.createSpy('setCanvasTool'),
    });

    snackbarService = jasmine.createSpyObj('SnackbarService', ['show']);

    featureFlagsApiStub = {
      getFlagStatus: jasmine.createSpy('getFlagStatus').and.returnValue(signal(false)),
    };

    const formulaRepositoryStub = <any>{
      getById() {
        return of([]);
      },
      getFormulas() {
        return of([]);
      },      
    };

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
        MockComponent(TakeoffCalculatorNewGraphicalviewComponent),
      ],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: StateService, useValue: stateService },
        { provide: SharedTakeoffCalulatorFeatureStateService, useValue: sharedTakeoffCalulatorFeatureStateService },
        { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
        { provide: MultiWindowManager, useValue: multiWindowManager },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: SnackbarService, useValue: snackbarService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('featureTakeoffCalculatorRefactoring', () => {
    it('should render twineworkspace-takeoff-calculator when flag is false', () => {
      featureFlagsApiStub.getFlagStatus = jasmine.createSpy('getFlagStatus').and.returnValue(signal(false));
      fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
      component = fixture.componentInstance;
      component.set_selectedEstimateItem = { id: '1', estimateId: 'e1', description: 'Test Item', takeoffId: 't1', childItems: [], passesByNumber: {} };

      fixture.detectChanges();

      const legacyEl = fixture.debugElement.query(By.css('twineworkspace-takeoff-calculator'));
      const newEl = fixture.debugElement.query(By.css('twineworkspace-takeoff-calculator-new-graphicalview'));
      expect(legacyEl).toBeTruthy();
      expect(newEl).toBeNull();
    });

    it('should render twineworkspace-takeoff-calculator-new-graphicalview when flag is true', () => {
      featureFlagsApiStub.getFlagStatus = jasmine.createSpy('getFlagStatus').and.returnValue(signal(true));
      fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
      component = fixture.componentInstance;
      component.set_selectedEstimateItem = { id: '1', estimateId: 'e1', description: 'Test Item', takeoffId: 't1', childItems: [], passesByNumber: {} };

      fixture.detectChanges();

      const legacyEl = fixture.debugElement.query(By.css('twineworkspace-takeoff-calculator'));
      const newEl = fixture.debugElement.query(By.css('twineworkspace-takeoff-calculator-new-graphicalview'));
      expect(legacyEl).toBeNull();
      expect(newEl).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    let mockAnnotationGroup = {
        id: 'ag-123',
        annotations: [{ groupType: undefined }],
    } as AnnotationGroup;

    describe('selectedAnnotationGroup$', () => {
      [
        null,
        { annotations: [{ groupType: AnnotationGroupType.linkedView }] } as AnnotationGroup,
        { annotations: [{ groupType: AnnotationGroupType.dimension }] } as AnnotationGroup,
      ].forEach((annotationGroup) =>
        it(`should return selected annotation value and toggle annotation details panel`, () => {
          stateService.selectedAnnotationGroup$ = of(annotationGroup);

          component.ngOnInit();

          expect(component.selectedAnnotationGroup).toBe(annotationGroup);
        })
      );

      it('should select annotation and value when previous annotation group defined and current annotation group undefined', () => {
        stateService.selectedAnnotationGroup$ = of(undefined);
        component.estimateItemAddInProgress = true;
        component.keepAnnotationSelected = true;
        component.selectedAnnotationGroup = mockAnnotationGroup;

        const selectAnnotationAndValueSpy = spyOn(component, 'selectAnnotationAndValue');
        component.ngOnInit();

        expect(selectAnnotationAndValueSpy).toHaveBeenCalledTimes(1);
      });

      it('should emit selected annotation group when selected annotation group isdefined', () => {
        stateService.selectedAnnotationGroup$ = of(mockAnnotationGroup);
        component.keepAnnotationSelected = false;

        const onSelectedAnnotationGroupEmitSpy = spyOn(component.onSelectedAnnotationGroup, 'emit');
        component.ngOnInit();

        expect(onSelectedAnnotationGroupEmitSpy).toHaveBeenCalledWith(mockAnnotationGroup);
      });
    });

    describe('multiWindowMessage$', () => {
      it('should disable the keepAnnotationSelected property when receiving selectedItem event', () => {
        component.keepAnnotationSelected = true;

        component.ngOnInit();

        messageSubject.next({ event: 'selectedItem', data: { estimateId: '1', type: "takeoffEstimateItem", item: {} } } as MultiWindowMessage);

        expect(component.keepAnnotationSelected).toBeFalsy();
      });

      it('should keep the annotation selected on a estimateItemAddedSuccessfully event if the item add is in progress', () => {
        const graphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);

        component.keepAnnotationSelected = false;
        component.estimateItemAddInProgress = true;
        component.selectedAnnotationGroup = mockAnnotationGroup;

        component.ngOnInit();

        messageSubject.next({ event: 'estimateItemAddedSuccessfully', data: {} } as MultiWindowMessage);

        expect(component.keepAnnotationSelected).toBeTruthy();
        expect(graphicalTakeoffApi.selectAnnotationsByGroupIds).toHaveBeenCalledWith([ 'ag-123' ], true);
      });

      it('should show warning message when receiving showLinkedItemsMessage event', () => {
        component.ngOnInit();

        messageSubject.next({ 
          event: 'showLinkedItemsMessage', 
          data: { messageKey: 'warning_message_key' } 
        } as MultiWindowMessage);

        expect(snackbarService.show).toHaveBeenCalledWith(
          'ecui-takeoff-calculator',
          SnackbarEntryMessageType.Warning,
          'canvasSidePanel.warning_message_key',
          SnackbarEntryActionType.None
        );
      });
    });
  });

  it('should call store function when onMoveSelectionToNextPrevItem', () => {
    let expected = {previous: false, moveToZero: false};
    component.onMoveSelectionToNextPrevItem(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.MoveToNextItem, expected);
  });

  it('should call store function on TC service when click on Add button ', () => {
    //let expected = { value: '{"resultValue":3,"subtract":false}' };
    let expected = new TakeoffCalculatorResult();
    component.onAddToQuantity(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Add, expected);
  });

  it('should call store function on TC service when click on Subtract button ', () => {
    //let expected = { value: '{"resultValue":3,"subtract":true}' };
    let expected = new TakeoffCalculatorResult();
    component.onSubtractFromQuantity(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Subtract, expected);
  });

  it('should call store function on TC service when click on onReplacePass button ', () => {
    //let expected = { value: '{"resultValue":3,"subtract":true}' };
    let expected = new TakeoffCalculatorResult();
    component.onReplacePass(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.ReplacePass, expected);
  });

  it('should call store function on TC service when click on RemovePass button ', () => {
    //let expected = { value: '{"resultValue":3,"subtract":true}' };
    let expected = new TakeoffCalculatorResult();
    component.onRemovePass(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.RemovePass, expected);
  });

  it('should call store function on TC service when click on Update button ', () => {
    let expected = new TakeoffCalculatorResult();
    component.onUpdateQuantity(expected);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Update, expected);
  });


  it('should show Add Item Popup, on clicking item picker', () => {
    component.estimateAddItemPopup = undefined;

    component.showAddItemPopup();
    component.hideAddItemPopup({ takeoffItems: [] }, false);

    component.estimateAddItemPopup = new BsComponentModalComponent();
    component.showAddItemPopup();

    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showAddItemPopup();
    expect(spy1).toHaveBeenCalled();

    const multiWindowManager = TestBed.inject(MultiWindowManager);

    // Requires ids
    const item1 = new AddEstimateTakeoffItem();
    item1.id = 'ei1';
    item1.code = '10:0001';
    item1.description = 'item';
    // Hide it
    const spy2 = spyOn(component.estimateAddItemPopup, 'hide');

    component.hideAddItemPopup({takeoffItems: [item1]}, true);
    expect(spy2).toHaveBeenCalled();
    const expectedPayload = new AddEstimateItemFromTakeoffCalculator('', 'ei1', '');
    expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith(
      'AddNewEstimateItem',
      expectedPayload
    );
  });

  it('should select annotation and set value to text inputs', () => {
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
      replacedAnnotationGroups: [],
      drawingId: '2'
    };

    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = of(mockAnnotationGroups);
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = of(mockAnnotationsSaved);
    sharedTakeoffCalulatorFeatureStateService.currentAnnotation$ = of(mockAnnotationGroups[0]);

    component.takeoffCalculator = new TakeoffCalculatorComponent(
      translocoService,
      formulaRepository,
      null,
      null,
      null,
      sharedTakeoffCalulatorFeatureStateService,
      graphicalTakeoffApi,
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
    const results = [
      { value: 0, unit: 'each', annotationUnitTypeName: 'Count' },
      { value: undefined, unit: 'each', annotationUnitTypeName: 'Count' },
    ];
    results.forEach((result) =>
      it(`should set invalid link status (${result.value}) based on the value`, () => {

        const emitSpy = spyOn(component.isInvalidLink, 'emit');
        component.setInvalidLink(result);

        expect(emitSpy).toHaveBeenCalledWith(result);
      })
    );
  });

  it('should respond to changes to linked annotations', () => {
    const changeValue = { takeoffId: 'some id', annotationsBefore: [], annotationsAfter: [] };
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
    const changeValue = { estimateItemId: estimateItemId, passesByNumber: { passNumber_1: { type: "add", passNumber: 1 }}};
    fixture.detectChanges();

    const estimateItem = { estimateId: '1', id: estimateItemId } as EstimateItemModel; 
    component.setSelectedEstimateItem(estimateItem);

    changeValue.estimateItemId = component.selectedEstimateItem.id;

    component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.PassesChanged, changeValue);
    expect(component.passesByNumber).toBeTruthy();

    component.processTakeoffCalculatorServiceChange(
      TakeoffCalculatorMessageKey.PassesChanged,
      JSON.stringify(changeValue)
    );
    expect(component.passesByNumber).toBeTruthy();

    component.onShowPassReview(undefined);
    expect(component.itemCalculatorHeader).toBe(component.itemCalculatorLabel);
    component.onShowPassReview({ type: "add", passNumber: 1});
    expect(component.itemCalculatorHeader.startsWith(component.itemCalculatorPassPrefix)).toBeTruthy();
  });

  describe('showLinkedItems', () => {
    it('should send message to parent when annotation group is selected', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);
      const mockAnnotationGroup = { id: 'test-annotation-id' } as AnnotationGroup;
      
      component.selectedAnnotationGroup = mockAnnotationGroup;
      
      component.showLinkedItems();
      
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith(
        'showLinkedItems', 
        { annotationId: 'test-annotation-id' }
      );
    });

    it('should show warning when no annotation group is selected', () => {
      component.selectedAnnotationGroup = null;
      
      // Spy on the TranslocoService to return a known value for the translation
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.callFake((key: any) => {
        if (key === 'canvasSidePanel.noAnnotationSelected') {
          return 'No annotation selected';
        }
        return key;
      });
      
      component.showLinkedItems();
      
      expect(snackbarService.show).toHaveBeenCalledWith(
        'ecui-takeoff-calculator', 
        SnackbarEntryMessageType.Warning,
        'canvasSidePanel.noAnnotationSelected', 
        SnackbarEntryActionType.None
      );
    });
  });
});
