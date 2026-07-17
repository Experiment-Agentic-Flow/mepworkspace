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
import {
  BsComponentModalComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SpinnerComponent,
  TextInputLogic,
} from '@hcworkspace/ecui/ui-common';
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
  let messageSubject: Subject<MultiWindowMessage>;
  let snackbarService: { show: jest.Mock };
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
    stateService.selectedEstimate$ = EMPTY;
    stateService.clearSelectedAnnotationGroup = jest.fn();
    stateService.linkAnnotationGroup = jest.fn();
    stateService.unlinkTakeoffs = jest.fn();

    sharedTakeoffCalulatorFeatureStateService = MockService(SharedTakeoffCalulatorFeatureStateService);
    //sharedTakeoffCalulatorFeatureStateService.annotationLength$ = EMPTY;
    //sharedTakeoffCalulatorFeatureStateService.annotationCount$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.currentAnnotation$ = EMPTY;

    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    takeoffCalculatorService.changes$ = EMPTY;
    // MockService creates stub functions; spy on them so toHaveBeenCalledWith assertions work
    jest.spyOn(takeoffCalculatorService, 'clear');
    jest.spyOn(takeoffCalculatorService, 'store');

    messageSubject = new Subject<MultiWindowMessage>();
    const multiWindowManager = {
      multiWindowMessage$: messageSubject.asObservable(),
      sendMessageToParent: jest.fn(),
    };

    canvasManager = MockService(CanvasManager);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByGroupIds: jest.fn(),
      selectAnnotationsByTakeoffIds: jest.fn(),
      canvasTool$: EMPTY,
      cancelRunSuccess$: EMPTY,
      setCanvasTool: jest.fn(),
    });

    snackbarService = { show: jest.fn() };

    featureFlagsApiStub = {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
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
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
    component = fixture.componentInstance;
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('featureTakeoffCalculatorRefactoring', () => {
    it('should render twineworkspace-takeoff-calculator when flag is false', () => {
      featureFlagsApiStub.getFlagStatus = jest.fn().mockReturnValue(signal(false));
      fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
      component = fixture.componentInstance;
      component.set_selectedEstimateItem = {
        id: '1',
        estimateId: 'e1',
        description: 'Test Item',
        takeoffId: 't1',
        childItems: [],
        passesByNumber: {},
      };

      fixture.detectChanges();

      const legacyEl = fixture.debugElement.query(By.css('twineworkspace-takeoff-calculator'));
      const newEl = fixture.debugElement.query(By.css('twineworkspace-takeoff-calculator-new-graphicalview'));
      expect(legacyEl).toBeTruthy();
      expect(newEl).toBeNull();
    });

    it('should render twineworkspace-takeoff-calculator-new-graphicalview when flag is true', () => {
      featureFlagsApiStub.getFlagStatus = jest.fn().mockReturnValue(signal(true));
      fixture = TestBed.createComponent(EcuiTakeoffCalculatorComponent);
      component = fixture.componentInstance;
      component.set_selectedEstimateItem = {
        id: '1',
        estimateId: 'e1',
        description: 'Test Item',
        takeoffId: 't1',
        childItems: [],
        passesByNumber: {},
      };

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

    describe('should set estimateId from selectedEstimate$', () => {
      it(`should set estimateId when estimate is defined`, () => {
        stateService.selectedEstimate$ = of({ id: 'estimateId1', name: 'Estimate Name' });
        component.ngOnInit();
        expect(component.estimateId).toBe('estimateId1');
      });

      it(`should clear estimateId when estimate is undefined`, () => {
        stateService.selectedEstimate$ = of(undefined);
        component.ngOnInit();
        expect(component.estimateId).toBeFalsy();
      });
    });

    describe('selectedAnnotationGroup$', () => {
      [
        null,
        { annotations: [{ groupType: AnnotationGroupType.linkedView }] } as AnnotationGroup,
        { annotations: [{ groupType: AnnotationGroupType.dimension }] } as AnnotationGroup,
      ].forEach((annotationGroup) =>
        it(`should set selectedAnnotationGroup and toggle showAnnotationDetails when annotation group is ${annotationGroup ? 'defined' : 'null'}`, () => {
          stateService.selectedAnnotationGroup$ = of(annotationGroup);

          component.ngOnInit();

          expect(component.selectedAnnotationGroup).toBe(annotationGroup);
          expect(component.showAnnotationDetails).toBe(!!annotationGroup);
        })
      );

      it('should select annotation and value when previous annotation group defined and current annotation group undefined', () => {
        stateService.selectedAnnotationGroup$ = of(undefined);
        component.estimateItemAddInProgress = true;
        component.keepAnnotationSelected = true;
        component.selectedAnnotationGroup = mockAnnotationGroup;

        const selectAnnotationAndValueSpy = jest.spyOn(component, 'selectAnnotationAndValue');
        component.ngOnInit();

        expect(selectAnnotationAndValueSpy).toHaveBeenCalledTimes(1);
      });

      it('should emit selected annotation group and show annotation details when annotation group is defined and keepAnnotationSelected is false', () => {
        stateService.selectedAnnotationGroup$ = of(mockAnnotationGroup);
        component.keepAnnotationSelected = false;

        const onSelectedAnnotationGroupEmitSpy = jest.spyOn(component.onSelectedAnnotationGroup, 'emit');
        component.ngOnInit();

        expect(onSelectedAnnotationGroupEmitSpy).toHaveBeenCalledWith(mockAnnotationGroup);
        expect(component.showAnnotationDetails).toBe(true);
      });
    });

    describe('multiWindowMessage$', () => {
      it('should set keepAnnotationSelected to false when receiving selectedItem event', () => {
        component.keepAnnotationSelected = true;

        component.ngOnInit();

        messageSubject.next({
          event: 'selectedItem',
          data: { estimateId: '1', type: 'takeoffEstimateItem', item: {} },
        } as MultiWindowMessage);

        expect(component.keepAnnotationSelected).toBe(false);
      });

      it('should keep the annotation selected and invoke selectAnnotationAndValue on estimateItemAddedSuccessfully event when item add is in progress', () => {
        const graphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);

        component.keepAnnotationSelected = false;
        component.estimateItemAddInProgress = true;
        component.selectedAnnotationGroup = mockAnnotationGroup;

        component.ngOnInit();

        messageSubject.next({ event: 'estimateItemAddedSuccessfully', data: {} } as MultiWindowMessage);

        expect(component.keepAnnotationSelected).toBe(true);
        expect(component.estimateItemAddInProgress).toBe(false);
        expect(graphicalTakeoffApi.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['ag-123'], true);
      });

      it('should show warning message when receiving showLinkedItemsMessage event', () => {
        component.ngOnInit();

        messageSubject.next({
          event: 'showLinkedItemsMessage',
          data: { messageKey: 'warning_message_key' },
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

  describe('onMoveSelectionToNextPrevItem', () => {
    it('should call clear and store on TC service when onMoveSelectionToNextPrevItem is invoked', () => {
      const expected = { previous: false, moveToZero: false };
      component.onMoveSelectionToNextPrevItem(expected);

      expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.MoveToNextItem);
      expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.MoveToNextItem, expected);
    });
  });

  describe('onAddToQuantity', () => {
    it('should call clear and store on TC service when Add is triggered', () => {
      const expected = new TakeoffCalculatorResult();
      component.onAddToQuantity(expected);

      expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Add);
      expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Add, expected);
    });
  });

  describe('onSubtractFromQuantity', () => {
    it('should call clear and store on TC service when Subtract is triggered', () => {
      const expected = new TakeoffCalculatorResult();
      component.onSubtractFromQuantity(expected);

      expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Subtract);
      expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Subtract, expected);
    });
  });

  describe('onReplacePass', () => {
    it('should call clear and store on TC service when ReplacePass is triggered', () => {
      const expected = new TakeoffCalculatorResult();
      component.onReplacePass(expected);

      expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.ReplacePass);
      expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.ReplacePass, expected);
    });
  });

  describe('onRemovePass', () => {
    it('should call clear and store on TC service when RemovePass is triggered', () => {
      const expected = new TakeoffCalculatorResult();
      component.onRemovePass(expected);

      expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.RemovePass);
      expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.RemovePass, expected);
    });
  });

  describe('onUpdateQuantity', () => {
    it('should call clear and store on TC service when Update is triggered', () => {
      const expected = new TakeoffCalculatorResult();
      component.onUpdateQuantity(expected);

      expect(takeoffCalculatorService.clear).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Update);
      expect(takeoffCalculatorService.store).toHaveBeenCalledWith(TakeoffCalculatorMessageKey.Update, expected);
    });
  });

  describe('selectAnnotationAndValue', () => {
    it('should select annotation and set value to text inputs', () => {
      // COVERAGE_ONLY
      const translocoService = TestBed.inject(TranslocoService);
      const formulaRepository = TestBed.inject(FormulaRepository);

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
        drawingId: '2',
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
  });

  describe('setInvalidLink', () => {
    const results = [
      { value: 0, unit: 'each', annotationUnitTypeName: 'Count' },
      { value: undefined, unit: 'each', annotationUnitTypeName: 'Count' },
    ];
    results.forEach((result) =>
      it(`should emit isInvalidLink event with result when setInvalidLink is called with value ${result.value}`, () => {
        const emitSpy = jest.spyOn(component.isInvalidLink, 'emit');
        component.setInvalidLink(result);

        expect(emitSpy).toHaveBeenCalledWith(result);
      })
    );
  });

  describe('processTakeoffCalculatorServiceChange', () => {
    it('should respond to changes to linked annotations', () => {
      const changeValue = { takeoffId: 'some id', annotationsBefore: [], annotationsAfter: [] };
      fixture.detectChanges();

      component.processTakeoffCalculatorServiceChange('dummy', {});
      expect(component.stateService.unlinkTakeoffs).toHaveBeenCalledTimes(0);

      component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.AnnotationsChanged, [changeValue]);
      expect(component.stateService.unlinkTakeoffs).toHaveBeenCalledTimes(0);

      changeValue.annotationsBefore = ['123'];
      component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.AnnotationsChanged, [changeValue]);
      expect(component.stateService.unlinkTakeoffs).toHaveBeenCalledTimes(1);

      changeValue.annotationsBefore = ['123'];
      changeValue.annotationsAfter = ['123', 'abc'];
      component.processTakeoffCalculatorServiceChange(TakeoffCalculatorMessageKey.AnnotationsChanged, [changeValue]);
      expect(component.stateService.linkAnnotationGroup).toHaveBeenCalledTimes(1);

      component.processTakeoffCalculatorServiceChange(
        TakeoffCalculatorMessageKey.AnnotationsChanged,
        JSON.stringify([changeValue])
      );

      component.onSelectAnnotationGroup('123');
    });
  });

  describe('onShowPassReview', () => {
    it('should respond to changes to passes', () => {
      const estimateItemId = 'ei1';
      const changeValue = {
        estimateItemId: estimateItemId,
        passesByNumber: { passNumber_1: { type: 'add', passNumber: 1 } },
      };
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
      expect(component.showingPassReview).toBe(false);
      component.onShowPassReview({ type: 'add', passNumber: 1 });
      expect(component.showingPassReview).toBe(true);
    });
  });

  describe('showLinkedItems', () => {
    it('should send message to parent when annotation group is selected', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);
      const mockAnnotationGroup = { id: 'test-annotation-id' } as AnnotationGroup;

      component.selectedAnnotationGroup = mockAnnotationGroup;

      component.showLinkedItems();

      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith('showLinkedItems', {
        annotationId: 'test-annotation-id',
      });
    });

    it('should show warning snackbar with noAnnotationSelected label when no annotation group is selected', () => {
      component.selectedAnnotationGroup = null;

      component.showLinkedItems();

      expect(snackbarService.show).toHaveBeenCalledWith(
        'ecui-takeoff-calculator',
        SnackbarEntryMessageType.Warning,
        'canvasSidePanel.noAnnotationSelected',
        SnackbarEntryActionType.None
      );
    });
  });

  describe('showAddItemPopup', () => {
    it('should not show popup or set showAddItemScreen when estimateAddItemPopup is not set', () => {
      component.estimateAddItemPopup = undefined;

      component.showAddItemPopup();

      expect(component.showAddItemScreen).toBeUndefined();
    });

    it('should show popup and set showAddItemScreen to true when estimateAddItemPopup is set', () => {
      component.estimateAddItemPopup = new BsComponentModalComponent();
      const showSpy = jest.spyOn(component.estimateAddItemPopup, 'show');

      component.showAddItemPopup();

      expect(showSpy).toHaveBeenCalledTimes(1);
      expect(component.showAddItemScreen).toBe(true);
    });
  });

  describe('hideAddItemPopup', () => {
    it('should hide popup but not send message to parent when confirmClicked is false', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);
      component.estimateAddItemPopup = new BsComponentModalComponent();
      const hideSpy = jest.spyOn(component.estimateAddItemPopup, 'hide');

      component.hideAddItemPopup({ takeoffItems: [] }, false);

      expect(hideSpy).toHaveBeenCalledTimes(1);
      expect(multiWindowManager.sendMessageToParent).not.toHaveBeenCalled();
    });

    it('should hide popup and send AddNewEstimateItem message to parent when confirmed with takeoff items', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);
      component.estimateAddItemPopup = new BsComponentModalComponent();
      const hideSpy = jest.spyOn(component.estimateAddItemPopup, 'hide');

      const item = new AddEstimateTakeoffItem();
      item.id = 'ei1';
      item.code = '10:0001';
      item.description = 'item';

      component.hideAddItemPopup({ takeoffItems: [item] }, true);

      expect(hideSpy).toHaveBeenCalledTimes(1);
      const expectedPayload = new AddEstimateItemFromTakeoffCalculator('', 'ei1', '');
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith('AddNewEstimateItem', expectedPayload);
    });
  });
});
