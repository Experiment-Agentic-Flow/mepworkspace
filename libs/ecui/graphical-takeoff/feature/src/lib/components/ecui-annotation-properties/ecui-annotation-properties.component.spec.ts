import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StateService } from './../../application-services/state.service'
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationLayerComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SliderPanelComponent, SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { translate, TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AnnotationAdderElevationComponent } from 'libs/shared/estimating/annotations/feature/src/lib/components/annotation-adder-elevation/annotation-adder-elevation.component';
import { AnnotationColorComponent } from 'libs/shared/estimating/annotations/feature/src/lib/components/annotation-color/annotation-color.component';
import { AnnotationDetailsComponent } from 'libs/shared/estimating/annotations/feature/src/lib/components/annotation-details/annotation-details.component';
import { AnnotationPointTextComponent } from 'libs/shared/estimating/annotations/feature/src/lib/components/annotation-point-text/annotation-point-text.component';
import { AnnotationStyleInputsComponent } from 'libs/shared/estimating/annotations/feature/src/lib/components/annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from 'libs/shared/estimating/annotations/feature/src/lib/components/annotation-style/annotation-style.component';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { EcuiAnnotationPropertiesComponent } from './ecui-annotation-properties.component';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { TakeoffCalculatorComponent, TakeoffCalculatorService, TakeoffVariable } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { MultiWindowService } from 'ngx-multi-window';
import { BsComponentModalComponent, SpinnerComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { UnitDto, UnitOfMeasureAndMetadata, UnitsFacade, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Variable } from '@hcworkspace/ecui/twine-persist';
import { StateService as SharedTakeoffCalulatorFeatureStateService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature'

describe('EcuiAnnotationPropertiesComponent', () => {
  let component: EcuiAnnotationPropertiesComponent;
  let fixture: ComponentFixture<EcuiAnnotationPropertiesComponent>;
  let takeoffCalculatorService: TakeoffCalculatorService;
  let multiWindowService: MultiWindowService;
  let canvasManager: CanvasManager;
  let unitsFacade: UnitsFacade;
  let messageSpy;
  let stateService: StateService;
  let sharedTakeoffCalulatorFeatureStateService: SharedTakeoffCalulatorFeatureStateService

  const { GROUP_TYPE } = AnnotationsConstants;

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.annotationGroupType$ = EMPTY,
    stateService.selectedAnnotationGroup$ = EMPTY,
    stateService.toggleAnnotationDetailsPanel = jasmine.createSpy('toggleAnnotationDetailsPanel'),
    stateService.clearSelectedAnnotationGroup = jasmine.createSpy('clearSelectedAnnotationGroup'),
    stateService.clearSelectedAnnotationIds = jasmine.createSpy('clearSelectedAnnotationIds'),

    sharedTakeoffCalulatorFeatureStateService = MockService(SharedTakeoffCalulatorFeatureStateService);
    sharedTakeoffCalulatorFeatureStateService.annotationLength$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationCount$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = EMPTY;
    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = EMPTY;
    
    takeoffCalculatorService = MockService(TakeoffCalculatorService);
    spyOnAllFunctions(takeoffCalculatorService);
    multiWindowService = MockService(MultiWindowService);
    let estimate = new Estimate('1');
    const message = { messageId: '1', sendTime: 1, senderId: '', event: 'estimateItemSelected',recipientId: '12', type: 0,data: {estimate}}
    messageSpy = spyOn(multiWindowService, 'onMessage').and.returnValue(of(message));

    canvasManager = MockService(CanvasManager);
    //spyOnAllFunctions(canvasManager);

    unitsFacade = MockService(UnitsFacade);
    spyOnAllFunctions(unitsFacade);

    const formulaRepositoryStub = <any>{
      getById() {
        return of([]);
      }
    };

    let store = {};
    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      }
    };
    spyOn(localStorage, 'getItem')
      .and.callFake(mockLocalStorage.getItem);
    spyOn(localStorage, 'setItem')
      .and.callFake(mockLocalStorage.setItem);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        EcuiAnnotationPropertiesComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(AnnotationStyleComponent),
        MockComponent(AnnotationColorComponent),
        MockComponent(AnnotationPointTextComponent),
        MockComponent(AnnotationLayerComponent),
        MockComponent(AnnotationDetailsComponent),
        MockComponent(AnnotationStyleInputsComponent),
        MockComponent(AnnotationAdderElevationComponent),
        MockComponent(TakeoffCalculatorComponent),
        MockComponent(BsComponentModalComponent),
        MockComponent(SpinnerComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateService },
        { provide: SharedTakeoffCalulatorFeatureStateService, useValue: sharedTakeoffCalulatorFeatureStateService },
        { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: UnitsFacade, useFactory: () => unitsFacade },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
      ],
    }).compileComponents();
  });
  
  function createComponent() {
    fixture = TestBed.createComponent(EcuiAnnotationPropertiesComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('selectedAnnotationGroup$', () => {
    [
      null,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }] } as AnnotationGroup,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.linkedView }] } as AnnotationGroup,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine }] } as AnnotationGroup,
    ].forEach((annotationGroup) =>
      it(`should return selected annotation value and toggle annotation details panel`, () => {
        stateService.selectedAnnotationGroup$ = of(annotationGroup);
        createComponent();
        component.ngOnInit();

        expect(stateService.toggleAnnotationDetailsPanel).toHaveBeenCalledTimes(1);
        expect(component.isOpen).toBe(
          annotationGroup &&
            annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
            annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView
        );
        expect(component.selectedAnnotationGroup).toBe(annotationGroup);
      })
    );

    let mockAnnotationGroup = {
      annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }],
    } as AnnotationGroup;

    it('should set annotation properties tab open to true if isOpen is true', () => {
      stateService.selectedAnnotationGroup$ = of(mockAnnotationGroup);
      createComponent();
      component.ecuiAnnotationPropertiesTab = new SliderPanelComponent(null);
      component.isOpen = true;

      component.ngOnInit();

      expect(component.ecuiAnnotationPropertiesTab.isOpen).toBeTruthy();
    });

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
  });

  it('should call onEmptyEstimateItemSelected function if empty item is selected', () => {
    localStorage.setItem('emptyItemSelected', 'true');
    expect(localStorage.getItem('emptyItemSelected')).toBeTruthy();

    createComponent();
    const onEmptyEstimateItemSelectedSpy = spyOn(component, 'onEmptyEstimateItemSelected');
    component.ngOnInit();

    expect(onEmptyEstimateItemSelectedSpy).toHaveBeenCalledTimes(1);
  });

  it('should open annotation properties tab if not opened', () => {
    createComponent();
    component.ecuiAnnotationPropertiesTab = new SliderPanelComponent(null);
    component.ecuiAnnotationPropertiesTab.isOpen = false;

    component.ngAfterViewInit();

    expect(component.isOpen).toBeTruthy();
    expect(component.ecuiAnnotationPropertiesTab.isOpen).toBeTruthy();
  });

  describe('canApplyFillColor$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: true },
      { groupType: GROUP_TYPE.areaAnnotation, expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, expected: true },
      { groupType: GROUP_TYPE.rectangle, expected: true },
      { groupType: GROUP_TYPE.circle, expected: true },
      { groupType: GROUP_TYPE.pointGroup, expected: true },
      { groupType: GROUP_TYPE.searchResults, expected: true },
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: true },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.searchBox, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
      { groupType: GROUP_TYPE.legend, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: GROUP_TYPE.drawReviewResult, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
    ].forEach((testCase) => {
      it(`canApplyFillColor$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        stateService.annotationGroupType$ = of(testCase.groupType);

        createComponent();
        component.ngOnInit();

        const result = [];
        component.canApplyFillColor$.subscribe((color) => result.push(color));
        expect(result[0]).toEqual(testCase.expected);
      });
    });
  });

  describe('canApplyOutlineColor$', () => {
    [
      { groupType: GROUP_TYPE.circle, expected: true },
      { groupType: GROUP_TYPE.pointGroup, expected: true },
      { groupType: GROUP_TYPE.searchResults, expected: true },
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: true },
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: false },
      { groupType: GROUP_TYPE.areaAnnotation, expected: false },
      { groupType: GROUP_TYPE.connectedPolygon, expected: false },
      { groupType: GROUP_TYPE.rectangle, expected: false },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.searchBox, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
      { groupType: GROUP_TYPE.legend, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: GROUP_TYPE.drawReviewResult, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
    ].forEach((testCase) => {
      it(`canApplyOutlineColor$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        stateService.annotationGroupType$ = of(testCase.groupType);

        createComponent();
        component.ngOnInit();

        const result = [];
        component.canApplyOutlineColor$.subscribe((color) => result.push(color));
        expect(result[0]).toEqual(testCase.expected);
      });
    });
  });

  describe('canApplyLineColor$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: true },
      { groupType: GROUP_TYPE.areaAnnotation, expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, expected: true },
      { groupType: GROUP_TYPE.rectangle, expected: true },
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: true },
      { groupType: GROUP_TYPE.dimensionLine, expected: true },
      { groupType: GROUP_TYPE.circle, expected: false },
      { groupType: GROUP_TYPE.pointGroup, expected: false },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.searchBox, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
      { groupType: GROUP_TYPE.legend, expected: false },
      { groupType: GROUP_TYPE.searchResults, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: GROUP_TYPE.drawReviewResult, expected: false },
    ].forEach((testCase) => {
      it(`canApplyLineColor$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        stateService.annotationGroupType$ = of(testCase.groupType);

        createComponent();
        component.ngOnInit();

        const result = [];
        component.canApplyLineColor$.subscribe((color) => result.push(color));
        expect(result[0]).toEqual(testCase.expected);
      });
    });
  });

  describe('getLineLabel$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.areaAnnotation, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.connectedPolygon, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.rectangle, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.connectedLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.arrow, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.dimensionLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.circle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.pointGroup, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.calibrationLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.polygonCircle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.highlighter, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.linkedView, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.searchBox, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.stickyNote, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.legend, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.searchResults, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.drawReviewResult, expected: 'en.sharedAnnotations.sidebar.line-label' },
    ].forEach((testCase) => {
      it(`getLineLabel$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        stateService.annotationGroupType$ = of(testCase.groupType);

        createComponent();
        component.ngOnInit();

        const result = [];
        component.getLineLabel$.subscribe((label) => result.push(label));
        expect(result[0]).toEqual(testCase.expected);
      });
    });
  });

  it('should call store function on TC service when click on Add button ', () => {
    createComponent();
    let expected = { value: '{"resultValue":3,"subtract":false}' };
    component.onAdd(3);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(component.takeoffQuantityResultKey, expected);
  });

  it('should call store function on TC service when click on Subtract button ', () => {
    createComponent();
    let expected = { value: '{"resultValue":3,"subtract":true}' };
    component.onSubtract(3);

    expect(takeoffCalculatorService.store).toHaveBeenCalledWith(component.takeoffQuantityResultKey, expected);
  });

  it("should set flags on panel close",()=>{
    createComponent();
    component.ecuiAnnotationPropertiesTab = new SliderPanelComponent(null);

    component.ngOnInit();
    expect(component.isOpen).toBeTruthy();
    expect(component.showAnnotationDetails).toBeFalsy();
    
    component.onPanelClosed();
    expect(component.isOpen).toBeFalsy();
    expect(component.showAnnotationDetails).toBeFalsy();

    component.ecuiAnnotationPropertiesTab = new SliderPanelComponent(null);

    stateService.selectedAnnotationGroup$ = of(undefined);

    component.estimateItemAddInProgress = true;
    component.keepAnnotationSelected = true;
    component.selectedAnnotationGroup =  {id : '1', annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }] } as AnnotationGroup;
    let spy = spyOn(canvasManager,'selectObjectsByGroupId');

    component.ngOnInit();
    expect(spy).toHaveBeenCalled();

  });

  it("message service should get all messages",()=>{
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
    component.selectedAnnotationGroup =  {id : '1', annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }] } as AnnotationGroup;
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

  })

  it("on Empty Estimate Item Selection on grid, should show item picker",()=>{
    createComponent();
    const estimate = new Estimate('1');
    localStorage.setItem("estimate", JSON.stringify(estimate));
    localStorage.setItem(estimate.id+"-parentTabId",'parent Id 1');
    component.onEmptyEstimateItemSelected();

    component.ecuiAnnotationPropertiesTab = new SliderPanelComponent(null);
    component.onEmptyEstimateItemSelected();

    expect(component.parentTabId).toEqual('parent Id 1');

    const message = { messageId: '1', sendTime: 1, senderId: '2', event: 'estimateItemSelected',recipientId: '12', type: 0, data: {estimate}}
    component.onEmptyEstimateItemSelected(message);
    expect(component.parentTabId).toEqual('2');

  })

  it("should show Add Item Popup, on clicking item picker",()=>{
    createComponent();
    component.estimateAddItemPopup = undefined;

    component.showAddItemPopup();
    component.hideAddItemPopup([[], []], 'cancel');
    expect(component.itemLogic.focused).toBeFalsy();
    expect(component.toolTipItem).toEqual("");

    component.estimateAddItemPopup = new BsComponentModalComponent();
    component.showAddItemPopup();

    const spy1 = spyOn(component.estimateAddItemPopup, 'show');
    component.showAddItemPopup();
    expect(spy1).toHaveBeenCalled();
    expect(component.itemLogic.focused).toBeTruthy();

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
    expect(component.toolTipItem).toEqual(item1.description);
    expect(component.itemLogic.focused).toBeFalsy();
  });

  it("should send message to add the chosen estimate item",()=>{
    createComponent();
    component.showItemPicker = true;
    component.addEstimateTakeoffItem = new AddEstimateTakeoffItem();

    component.addEstimateTakeoffItem.id = 'ei1';
    component.addEstimateTakeoffItem.code = '10:0001';
    component.addEstimateTakeoffItem.costCenterId = '1';
    component.addEstimateTakeoffItem.costLibraryId = '123';

    component.addEstimateItem(true);
    expect(component.showItemPicker).toBeFalsy();
    expect(component.estimateItemAddInProgress).toBeTruthy();
  });

  it("should select annotation and set value to text inputs",()=>{
    createComponent();
    const translocoService = TestBed.inject(TranslocoService);
    const unitsFacade = TestBed.inject(UnitsFacade);
    const formulaRepository = TestBed.inject(FormulaRepository);
    const unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata = {
      uom: [{id: '1', code: 'sqft'} as UnitDto],
      unitType: [ { id: '1', typeName: 'Area'} as UnitTypeDto],
      unitSystem: []
    };
    
    unitsFacade.allUnitOfMeasureAndMetadata$ = of(unitOfMeasureAndMetadata);
    sharedTakeoffCalulatorFeatureStateService.annotationLength$ = of(10);
    sharedTakeoffCalulatorFeatureStateService.annotationCount$ = of({counted: 10, totalCount: 11});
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
          }
        ],
      } as AnnotationGroup,
    ];
    const mockAnnotationsSaved = {
      annotationGroupIds: ['test-1-group-id', 'test-2-group-id'],
      correlationId: '1'
    }

    sharedTakeoffCalulatorFeatureStateService.annotationGroups$ = of(mockAnnotationGroups);
    sharedTakeoffCalulatorFeatureStateService.annotationsSaved$ = of(mockAnnotationsSaved);
    
    component.takeoffCalculator = new TakeoffCalculatorComponent(translocoService, null, formulaRepository, null, null, sharedTakeoffCalulatorFeatureStateService, takeoffCalculatorService, unitsFacade);
    component.selectedAnnotationGroup =  {id : '1', annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }] } as AnnotationGroup;
    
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
    expect(component.takeoffCalculator.linkedVariable.textInputLogic.value).toBeUndefined();

    component.takeoffCalculator.linkedVariable.linked = true;
    component.selectAnnotationAndValue();
    expect(component.takeoffCalculator.linkedVariable.textInputLogic.value).toEqual('3');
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
});