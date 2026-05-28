import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { UnitDto, UnitRepository, UnitTypeDto, UnitTypeTypeName } from '@hcworkspace/ecui/shared/units/data-access';
import { BsSimpleModalComponent, TitleBarService, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { MultiWindowMessage, MultiWindowManager } from '@hcworkspace/ecui/utils-common';
import { ValueAndUnit } from '@hcworkspace/ecui/utils-common-model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupSaveObject, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { GraphicalTakeoffCalculatorToggler } from '../../application-services/graphical-takeoff-calculator-toggler';
import { StateService } from '../../application-services/state.service';
import { EcuiTakeoffCalculatorComponent } from '../../components/ecui-takeoff-calculator/ecui-takeoff-calculator.component';
import { EcuiGraphicalTakeoffComponent } from './ecui-graphical-takeoff.component';

// not sure why annotationSaved$ does not have its own interface
export interface AnnotationSaved {
  annotationGroupIds: string[];
  drawingId: string;
  replacedAnnotationGroups: AnnotationGroup[];
  correlationId: string;
}

describe('EcuiGraphicalTakeoffComponent', () => {
  let component: EcuiGraphicalTakeoffComponent;
  let fixture: ComponentFixture<EcuiGraphicalTakeoffComponent>;
  let messageSubject: Subject<MultiWindowMessage>;
  let canvasManager: CanvasManager;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let titleBarService: TitleBarService;
  let annotationsApi: AnnotationsApi;
  let toggler: GraphicalTakeoffCalculatorToggler;

  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  function createUnitDto(code: string, name: string, unitTypeId?: string) {
    const dto = new UnitDto();
    dto.code = code;
    dto.name = name;
    dto.unitTypeId = unitTypeId;
    return dto;
  }

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
    [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')],
    [unitTypeDto],
    'Number'
  );

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get annotationGroupsLoaded$() {
        return EMPTY;
      },
      selectAnnotationsByTakeoffIds: jasmine.createSpy('selectAnnotationsByTakeoffIds'),
      closeRightCanvasPanel: jasmine.createSpy('closeRightCanvasPanel'),
      setRightCanvasPanel: jasmine.createSpy('setRightCanvasPanel'),
    });

    const navigationFacadeStub = MockService(NavigationFacade);
    const toastServiceStub = MockService(ToastService);
    const stateServiceStub = MockService(StateService, {
      selectedEstimateItem$: EMPTY,
      selectedEstimate$: EMPTY,
      get annotationGroups$() {
        return EMPTY;
      },
      get currentAnnotation$() {
        return EMPTY;
      },
      get annotationsSaved$() {
        return EMPTY;
      },
      getAnnotationGroupQuantities: (annotationGroup: AnnotationGroup) => {
        return {
          count: new ValueAndUnit(1, 'each'),
          length: new ValueAndUnit(1, 'ft'),
          area: new ValueAndUnit(1, 'sqft'),
        };
      },
      selectEstimateItem: (estimateItem: EstimateItem) => {},
      clearEstimateItem: () => {},
      saveAnnotationGroupsByAction: (annotationGroups: AnnotationGroupSaveObject[]) => {},
      clearSelectedAnnotationGroup: () => {},
      deleteAnnotationGroupById: (id: string) => {},
      getDrawingAreaUnit: () => {
        return 'sqft';
      },
      getDrawingLengthUnit: () => {
        return 'ft';
      },
      getDrawingCountUnit: () => {
        return 'each';
      },
    });

    titleBarService = MockService(TitleBarService);
    spyOnAllFunctions(titleBarService);

    const unitRepositoryStub = <any>{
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

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of();
      },

      setSettingByKeys(value, key) {},

      getSettings() {
        return of({});
      },
    };

    annotationsApi = MockService(AnnotationsApi, {
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<TakeoffAnnotationGroup>(),
      persistGroups: jasmine.createSpy('persistGroups'),
    });

    messageSubject = new Subject<MultiWindowMessage>();
    const multiWindowManager = {
      multiWindowMessage$: messageSubject.asObservable(),
      sendMessageToParent: jasmine.createSpy('sendMessageToParent'),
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
        EcuiGraphicalTakeoffComponent,
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(EcuiTakeoffCalculatorComponent),
        MockDirective(SpinnerDirective),
        MockComponent(BsSimpleModalComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: MultiWindowManager, useValue: multiWindowManager },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        { provide: TitleBarService, useValue: titleBarService },
        { provide: AnnotationsApi, useValue: annotationsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    toggler = TestBed.inject(GraphicalTakeoffCalculatorToggler);
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should set the right canvas panel when the takeoff calculator panel is open', () => {
      const setRightCanvasPanelSpy = sharedGraphicalTakeoffApi.setRightCanvasPanel as jasmine.Spy;
      const closeRightCanvasPanelSpy = sharedGraphicalTakeoffApi.closeRightCanvasPanel as jasmine.Spy;

      setRightCanvasPanelSpy.calls.reset();
      closeRightCanvasPanelSpy.calls.reset();

      toggler.toggleTakeoffCalculatorPanel();
      fixture.detectChanges();

      expect(setRightCanvasPanelSpy).toHaveBeenCalled();
      expect(setRightCanvasPanelSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({
          id: 'ecuiTakeoffCalculator',
          title: 'canvasSidePanel.itemCalculator',
          templateRef: component.rightCanvasPanelTemplate,
          headerTemplateRef: component.rightCanvasPanelHeaderTemplate,
          onClose: jasmine.any(Function),
        })
      );
      expect(closeRightCanvasPanelSpy).not.toHaveBeenCalled();
    });

    it('should close the right canvas panel when the takeoff calculator panel is closed', () => {
      const setRightCanvasPanelSpy = sharedGraphicalTakeoffApi.setRightCanvasPanel as jasmine.Spy;
      const closeRightCanvasPanelSpy = sharedGraphicalTakeoffApi.closeRightCanvasPanel as jasmine.Spy;

      setRightCanvasPanelSpy.calls.reset();
      closeRightCanvasPanelSpy.calls.reset();

      toggler.toggleTakeoffCalculatorPanel();
      toggler.toggleTakeoffCalculatorPanel();
      fixture.detectChanges();

      expect(closeRightCanvasPanelSpy).toHaveBeenCalled();
    });

    it('should set the toggler state to false when panel onClose is called', () => {
      const setRightCanvasPanelSpy = sharedGraphicalTakeoffApi.setRightCanvasPanel as jasmine.Spy;
      const closeRightCanvasPanelSpy = sharedGraphicalTakeoffApi.closeRightCanvasPanel as jasmine.Spy;

      setRightCanvasPanelSpy.calls.reset();
      closeRightCanvasPanelSpy.calls.reset();

      toggler.toggleTakeoffCalculatorPanel();
      fixture.detectChanges();

      const panelConfig = setRightCanvasPanelSpy.calls.mostRecent().args[0];
      const closeTakeoffCalculatorPanelSpy = spyOn(toggler, 'closeTakeoffCalculatorPanel').and.callThrough();

      panelConfig.onClose();
      fixture.detectChanges();

      expect(closeTakeoffCalculatorPanelSpy).toHaveBeenCalled();

      expect(toggler.isTakeoffCalculatorPanelOpen()).toBeFalse();
      expect(closeRightCanvasPanelSpy).toHaveBeenCalled();
    });

    it('should set the annotationGroups when annotationGroups$ is called', () => {
      const mockAnnotationGroup = {
        id: 'ag-123',
        annotations: [{ id: 'an-123' }],
      } as AnnotationGroup;

      const stateService = TestBed.inject(StateService);
      const annotationGroups$ = new Subject<AnnotationGroup[]>();
      spyOnProperty(stateService, 'annotationGroups$', 'get').and.returnValue(annotationGroups$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.annotationGroups = [];
      expect(component.annotationGroups.length).toBe(0);
      annotationGroups$.next([mockAnnotationGroup]);
      expect(component.annotationGroups.length).toBe(1);
    });

    it('should set title bar item based on state service', () => {
      const estimate = { id: '1', name: 'Estimate 1' };
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);

      const titleBarService = TestBed.inject(TitleBarService);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(titleBarService.setTitleBarItem).toHaveBeenCalledWith({ id: '', name: estimate.name });
    });

    it('should delete annotation group and set unlinkDetails when linkedAnnotationGroupsDeletionRequiresHandling$ emits', () => {
      const annotationGroupToDelete = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const linkedAnnotationGroupsDeletionRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$ as Subject<AnnotationGroup>;

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'deleteAnnotationGroupById');

      component.selectedAnnotationGroup = annotationGroupToDelete;

      linkedAnnotationGroupsDeletionRequiresHandling$.next(annotationGroupToDelete);

      expect(stateService.deleteAnnotationGroupById).toHaveBeenCalledWith(annotationGroupToDelete.id);
      expect(component.unlinkDetails.annotationGroupId).toEqual(annotationGroupToDelete.id);
      expect(component.unlinkDetails.itemId).toContain(annotationGroupToDelete.id);
    });

    it('should persist the annotation groups', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });
  });

  describe('ngOnInit', () => {
    it('should set selectedEstimateItem when selectedItem event with takeoffEstimateItem type is received', () => {
      component.selectedEstimateItem = undefined;
      const estimateItem = new EstimateItem('1', '');

      messageSubject.next({
        event: 'selectedItem',
        data: { estimateId: '1', type: 'takeoffEstimateItem', item: estimateItem },
      } as MultiWindowMessage);

      expect(component.selectedEstimateItem).toBe(estimateItem);
      expect(component.selectedEstimateItem.estimateId).toEqual('1');
    });

    it('should clear selectedEstimateItem when selectedItem event with estimateItem type is received', () => {
      component.selectedEstimateItem = { id: '1' } as EstimateItemModel;

      const estimateItem = new EstimateItem('2', '');

      messageSubject.next({
        event: 'selectedItem',
        data: { estimateId: '1', type: 'estimateItem', item: estimateItem },
      } as MultiWindowMessage);

      expect(component.selectedEstimateItem).toBeUndefined();
    });

    it('should clear selectedEstimateItem when selectedItem event has no item', () => {
      component.selectedEstimateItem = { id: '1' } as EstimateItemModel;

      messageSubject.next({
        event: 'selectedItem',
        data: { estimateId: '1', type: 'takeoffEstimateItem', item: undefined },
      } as MultiWindowMessage);

      expect(component.selectedEstimateItem).toBeUndefined();
    });

    it('should clear selectedEstimateItem when selectedItem event has an unknown type', () => {
      component.selectedEstimateItem = { id: '1' } as EstimateItemModel;

      const estimateItem = new EstimateItem('2', '');

      messageSubject.next({
        event: 'selectedItem',
        data: { estimateId: '1', type: 'unknownType', item: estimateItem },
      } as MultiWindowMessage);

      expect(component.selectedEstimateItem).toBeUndefined();
    });

    it('should init and show modal when estimateItemAddedNotVisible event is received', () => {
      component.selectedEstimateItem = { id: '1' } as EstimateItemModel;

      const mockModal = {
        init: jasmine.createSpy('init'),
        show: jasmine.createSpy('show'),
      };
      component.noAddedItemVisible = mockModal as unknown as BsSimpleModalComponent;

      messageSubject.next({ event: 'estimateItemAddedNotVisible', data: {} } as MultiWindowMessage);

      expect(mockModal.init).toHaveBeenCalled();
      expect(mockModal.show).toHaveBeenCalled();
    });

    it('should call linkedAnnotationQuantitiesChanged when currentAnnotation$ emits a linked annotation group with autoUpdateEnabled and a matching group', () => {
      const mockAnnotationGroup = {
        id: 'ag-123',
        estimateLineItemId: 'itemid',
        annotations: [{ id: 'an-123' }],
      } as AnnotationGroup;
      const stateService = TestBed.inject(StateService);
      const currentAnnotation$ = new Subject<AnnotationGroup>();
      spyOnProperty(stateService, 'currentAnnotation$', 'get').and.returnValue(currentAnnotation$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const multiWindowManager = TestBed.inject(MultiWindowManager);
      (multiWindowManager.sendMessageToParent as jasmine.Spy).calls.reset();

      component.autoUpdateEnabled = false;
      component.annotationGroups = [];
      currentAnnotation$.next(mockAnnotationGroup);
      expect(multiWindowManager.sendMessageToParent).not.toHaveBeenCalled();

      component.annotationGroups = [mockAnnotationGroup];
      currentAnnotation$.next(mockAnnotationGroup);
      expect(multiWindowManager.sendMessageToParent).not.toHaveBeenCalled();

      component.autoUpdateEnabled = true;
      component.annotationGroups = [mockAnnotationGroup];
      currentAnnotation$.next(mockAnnotationGroup);
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledTimes(1);
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith('graphicalTakeoffAnnotationChanged', jasmine.objectContaining({ id: 'ag-123' }));
    });

    it('should call linkedAnnotationQuantitiesChanged when annotationsSaved$ emits with a matching linked annotation group and autoUpdateEnabled is true', () => {
      const mockAnnotationGroup = {
        id: 'ag-123',
        estimateLineItemId: 'itemid',
        annotations: [{ id: 'an-123' }],
      } as AnnotationGroup;
      const mockAnnotationSaved = {
        drawingId: 'd-123',
        annotationGroupIds: ['ag-123'],
        replacedAnnotationGroups: [],
        correlationId: '',
      } as AnnotationSaved;
      const stateService = TestBed.inject(StateService);
      const annotationsSaved$ = new Subject<AnnotationSaved>();
      spyOnProperty(stateService, 'annotationsSaved$', 'get').and.returnValue(annotationsSaved$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const multiWindowManager = TestBed.inject(MultiWindowManager);
      (multiWindowManager.sendMessageToParent as jasmine.Spy).calls.reset();

      component.annotationGroups = [];
      annotationsSaved$.next(mockAnnotationSaved);
      expect(multiWindowManager.sendMessageToParent).not.toHaveBeenCalled();

      component.autoUpdateEnabled = false;
      component.annotationGroups = [mockAnnotationGroup];
      annotationsSaved$.next(mockAnnotationSaved);
      expect(multiWindowManager.sendMessageToParent).not.toHaveBeenCalled();

      component.autoUpdateEnabled = true;
      annotationsSaved$.next(mockAnnotationSaved);
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledTimes(1);
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith('graphicalTakeoffAnnotationChanged', jasmine.objectContaining({ id: 'ag-123' }));
    });

    it('should select all objects by takeoffIds when selected estimate item defined and loaded', () => {
      const stateService = TestBed.inject(StateService);
      const mockEstimateItem = new EstimateItem('1', 'estimate-item-id');
      mockEstimateItem.takeoffId = 'takeoff-id';
      stateService.selectedEstimateItem$ = of(mockEstimateItem);
      const annotationGroupsLoaded$ = new Subject<void>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'annotationGroupsLoaded$', 'get').and.returnValue(annotationGroupsLoaded$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      annotationGroupsLoaded$.next();

      expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith({
        takeoffIds: ['takeoff-id'],
        isExternal: true,
      });
    });

    it('should send a multiWindow graphicalTakeoffInitialized message when ngOnInit is called', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);

      component.ngOnInit();

      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith('graphicalTakeoffInitialized', {});
    });
  });
  describe('linkedAnnotationQuantitiesChanged', () => {
    it('should send annotation quantities to parent window when linkedAnnotationQuantitiesChanged is called', () => {
      const mockAnnotationGroup = {
        id: 'ag-123',
        annotations: [{ id: 'an-123' }],
      } as AnnotationGroup;
      const stateService = TestBed.inject(StateService);
      const multiWindowManager = TestBed.inject(MultiWindowManager);

      const getQtySpy = spyOn(stateService, 'getAnnotationGroupQuantities').and.callThrough();
      (multiWindowManager.sendMessageToParent as jasmine.Spy).calls.reset();

      component.linkedAnnotationQuantitiesChanged(mockAnnotationGroup);

      expect(getQtySpy).toHaveBeenCalledWith(mockAnnotationGroup);
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith(
        'graphicalTakeoffAnnotationChanged',
        jasmine.objectContaining({
          id: 'ag-123',
          count: jasmine.objectContaining({ value: 1, unit: 'each' }),
          length: jasmine.objectContaining({ value: 1, unit: 'ft' }),
          area: jasmine.objectContaining({ value: 1, unit: 'sqft' }),
        })
      );
    });
  });

  describe('isInvalidLink', () => {
    it('should show modal when value is undefined', () => {
      const mockModal = new BsSimpleModalComponent();
      component.annotationCantLinkModal = mockModal;
      const initSpy = spyOn(mockModal, 'init');
      const showSpy = spyOn(mockModal, 'show');

      component.isInvalidLink({ value: undefined, unit: 'ft', annotationUnitTypeName: UnitTypeTypeName.Length });
      component.isInvalidLink({ value: undefined, unit: '', annotationUnitTypeName: UnitTypeTypeName.Length });
      component.isInvalidLink({ value: undefined, unit: 'ft', annotationUnitTypeName: '' });
      component.isInvalidLink({ value: undefined, unit: '', annotationUnitTypeName: '' });

      expect(initSpy).toHaveBeenCalledTimes(4);
      expect(showSpy).toHaveBeenCalledTimes(4);
    });

    it('should not show modal when value is defined', () => {
      const mockModal = new BsSimpleModalComponent();
      component.annotationCantLinkModal = mockModal;
      const initSpy = spyOn(mockModal, 'init');
      const showSpy = spyOn(mockModal, 'show');

      component.isInvalidLink({ value: 5, unit: 'ft', annotationUnitTypeName: UnitTypeTypeName.Length });

      expect(initSpy).not.toHaveBeenCalled();
      expect(showSpy).not.toHaveBeenCalled();
    });
  });

  describe('showAnnotationCantLinkModal', () => {
    it('should init and show annotation modal with unit mismatch description when unit and annotationUnitTypeName provided', () => {
      const mockModal = new BsSimpleModalComponent();
      const initSpy = spyOn(mockModal, 'init');
      const showSpy = spyOn(mockModal, 'show');

      component.showAnnotationCantLinkModal(mockModal, 'ft', 'Length');

      expect(initSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({
          modalClass: 'modal-lg',
          width: '560px',
          title: 'canvasSidePanel.cantLinkAnnotationTitle',
        })
      );
      expect(showSpy).toHaveBeenCalled();
    });

    it('should init and show annotation modal with generic description when unit or annotationUnitTypeName is missing', () => {
      const mockModal = new BsSimpleModalComponent();
      const initSpy = spyOn(mockModal, 'init');
      const showSpy = spyOn(mockModal, 'show');

      component.showAnnotationCantLinkModal(mockModal, '', '');

      expect(initSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({
          modalClass: 'modal-lg',
          width: '560px',
          title: 'canvasSidePanel.cantLinkAnnotationTitle',
        })
      );
      expect(showSpy).toHaveBeenCalled();
    });

    it('should not init or show modal when modal is falsy', () => {
      expect(() => component.showAnnotationCantLinkModal(null, 'ft', 'Length')).not.toThrow();
    });
  });

  describe('onSelectedAnnotationGroup', () => {
    it('should set selected annotation group', () => {
      const mockAnnotationGroup = {
        id: 'ag-123',
        annotations: [{ id: 'an-123' }],
      } as AnnotationGroup;

      component.onSelectedAnnotationGroup(mockAnnotationGroup);

      expect(component.selectedAnnotationGroup).toEqual(mockAnnotationGroup);
    });
  });

  describe('onAutoLinkEnabledChanged', () => {
    it('should update autoLinkEnabled and call setSettingByKeys when value changes', () => {
      component.autoLinkEnabled = false;

      const emitSpy = spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoLinkEnabledChanged(true);
      expect(component.autoLinkEnabled).toBe(true);
      expect(emitSpy).toHaveBeenCalledWith(true, 'graphicalTakeoff', 'autoLinkEnabled');
    });

    it('should not call setSettingByKeys when value is unchanged', () => {
      component.autoLinkEnabled = true;

      const emitSpy = spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoLinkEnabledChanged(true);
      expect(component.autoLinkEnabled).toBe(true);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onAutoUpdateEnabledChanged', () => {
    it('should update autoUpdateEnabled and call setSettingByKeys when value changes', () => {
      component.autoUpdateEnabled = false;

      const emitSpy = spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoUpdateEnabledChanged(true);
      expect(component.autoUpdateEnabled).toBe(true);
      expect(emitSpy).toHaveBeenCalledWith(true, 'graphicalTakeoff', 'autoUpdateEnabled');
    });

    it('should not call setSettingByKeys when value is unchanged', () => {
      component.autoUpdateEnabled = true;

      const emitSpy = spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoUpdateEnabledChanged(true);
      expect(component.autoUpdateEnabled).toBe(true);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });
});
