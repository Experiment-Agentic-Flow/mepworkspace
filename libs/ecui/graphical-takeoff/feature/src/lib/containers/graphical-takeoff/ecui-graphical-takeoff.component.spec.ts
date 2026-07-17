import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { UnitDto, UnitRepository, UnitTypeDto, UnitTypeTypeName } from '@hcworkspace/ecui/shared/units/data-access';
import { BsSimpleModalComponent, TitleBarService, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { MultiWindowMessage, MultiWindowManager } from '@hcworkspace/ecui/utils-common';
import { ValueAndUnit } from '@hcworkspace/ecui/utils-common-model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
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
  let userSettingsApi: UserSettingsApi;
  let annotationsFacade: AnnotationsFacade;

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

    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: (_key, defaultValue) => signal(defaultValue),
    });

    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroup$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get annotationGroupsLoaded$() {
        return EMPTY;
      },
      selectAnnotationsByTakeoffIds: jest.fn(),
      closeRightCanvasPanel: jest.fn(),
      setRightCanvasPanel: jest.fn(),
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
    // MockService creates stub functions; spy on them so toHaveBeenCalled assertions work
    jest.spyOn(titleBarService, 'setTitleBarItem');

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
      persistGroups: jest.fn(),
    });

    messageSubject = new Subject<MultiWindowMessage>();
    const multiWindowManager = {
      multiWindowMessage$: messageSubject.asObservable(),
      sendMessageToParent: jest.fn(),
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
        { provide: UserSettingsApi, useValue: userSettingsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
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
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should set the right canvas panel when the takeoff calculator panel is open', () => {
      const setRightCanvasPanelSpy = sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock;
      const closeRightCanvasPanelSpy = sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock;

      setRightCanvasPanelSpy.mockClear();
      closeRightCanvasPanelSpy.mockClear();

      toggler.toggleTakeoffCalculatorPanel();
      fixture.detectChanges();

      expect(setRightCanvasPanelSpy).toHaveBeenCalled();
      expect(setRightCanvasPanelSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'ecuiTakeoffCalculator',
          title: 'canvasSidePanel.itemCalculator',
          templateRef: component.rightCanvasPanelTemplate,
          headerTemplateRef: component.rightCanvasPanelHeaderTemplate,
          onClose: expect.any(Function),
        })
      );
      expect(closeRightCanvasPanelSpy).not.toHaveBeenCalled();
    });

    it('should close the right canvas panel when the takeoff calculator panel is closed', () => {
      const setRightCanvasPanelSpy = sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock;
      const closeRightCanvasPanelSpy = sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock;

      setRightCanvasPanelSpy.mockClear();
      closeRightCanvasPanelSpy.mockClear();

      toggler.toggleTakeoffCalculatorPanel();
      toggler.toggleTakeoffCalculatorPanel();
      fixture.detectChanges();

      expect(closeRightCanvasPanelSpy).toHaveBeenCalled();
    });

    it('should set the toggler state to false when panel onClose is called', () => {
      const setRightCanvasPanelSpy = sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock;
      const closeRightCanvasPanelSpy = sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock;

      setRightCanvasPanelSpy.mockClear();
      closeRightCanvasPanelSpy.mockClear();

      toggler.toggleTakeoffCalculatorPanel();
      fixture.detectChanges();

      const panelConfig = setRightCanvasPanelSpy.mock.calls[setRightCanvasPanelSpy.mock.calls.length - 1][0];
      const closeTakeoffCalculatorPanelSpy = jest.spyOn(toggler, 'closeTakeoffCalculatorPanel');

      panelConfig.onClose();
      fixture.detectChanges();

      expect(closeTakeoffCalculatorPanelSpy).toHaveBeenCalled();

      expect(toggler.isTakeoffCalculatorPanelOpen()).toBe(false);
      expect(closeRightCanvasPanelSpy).toHaveBeenCalled();
    });

    it('should set the annotationGroups when annotationGroups$ is called', () => {
      const mockAnnotationGroup = {
        id: 'ag-123',
        annotations: [{ id: 'an-123' }],
      } as AnnotationGroup;

      const stateService = TestBed.inject(StateService);
      const annotationGroups$ = new Subject<AnnotationGroup[]>();
      jest.spyOn(stateService, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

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
      jest.spyOn(stateService, 'deleteAnnotationGroupById');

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

    describe('autoOpen', () => {
      it('should open the takeoff calculator panel when auto-open is enabled and an annotation is selected', () => {
        const selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup | undefined>(undefined);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup$;
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((_key, _defaultValue) => signal(true) as any);

        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        jest.spyOn(toggler, 'openTakeoffCalculatorPanel').mockImplementation();

        selectedAnnotationGroup$.next({ annotations: [{}] } as AnnotationGroup);
        fixture.detectChanges();

        expect(toggler.openTakeoffCalculatorPanel).toHaveBeenCalled();
      });

      it('should close the takeoff calculator panel when auto-open is enabled and annotation is deselected', () => {
        const selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup | undefined>({
          annotations: [{}],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup$;
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((_key, _defaultValue) => signal(true) as any);

        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        jest.spyOn(toggler, 'closeTakeoffCalculatorPanel').mockImplementation();

        selectedAnnotationGroup$.next(undefined);
        fixture.detectChanges();

        expect(toggler.closeTakeoffCalculatorPanel).toHaveBeenCalled();
      });

      it('should not close the takeoff calculator panel on initialisation when no annotation is selected and auto-open is enabled', () => {
        // Arrange
        const selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup | undefined>(undefined);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup$;
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((_key, _defaultValue) => signal(true) as any);

        const localToggler = TestBed.inject(GraphicalTakeoffCalculatorToggler);
        const closeSpy = jest.spyOn(localToggler, 'closeTakeoffCalculatorPanel').mockImplementation();

        // Act
        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        // Assert
        expect(closeSpy).not.toHaveBeenCalled();
      });

      it('should not close the takeoff calculator panel when it was opened manually (not auto-opened) and annotation is deselected', () => {
        // Arrange
        const selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup | undefined>(undefined);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup$;
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((_key, _defaultValue) => signal(true) as any);

        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        // Act – open the panel manually (not through auto-open)
        toggler.openTakeoffCalculatorPanel();
        fixture.detectChanges();

        const closeSpy = jest.spyOn(toggler, 'closeTakeoffCalculatorPanel').mockImplementation();

        selectedAnnotationGroup$.next(undefined);
        fixture.detectChanges();

        // Assert – panel must NOT be closed because it was not auto-opened
        expect(closeSpy).not.toHaveBeenCalled();
      });

      it('should not close the panel when auto-open is toggled OFF then ON and no annotation is selected (stale flag reset)', () => {
        // Arrange – start with auto-open ON and an annotation selected so the flag is set
        const selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup | undefined>({
          annotations: [{}],
        } as AnnotationGroup);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup$;
        const autoOpenSignal = signal(true);
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((_key, _defaultValue) => autoOpenSignal as any);

        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        // autoOpenedTakeoffCalculatorPanel is now true

        // Turn auto-open OFF (flag must be cleared on the early-return path)
        autoOpenSignal.set(false);
        fixture.detectChanges();

        // Deselect annotation while auto-open is OFF (effect returns early, so flag stays cleared)
        selectedAnnotationGroup$.next(undefined);
        fixture.detectChanges();

        // Re-enable auto-open – no annotation selected, flag should be false → no close
        const closeSpy = jest.spyOn(toggler, 'closeTakeoffCalculatorPanel').mockImplementation();
        autoOpenSignal.set(true);
        fixture.detectChanges();

        // Assert
        expect(closeSpy).not.toHaveBeenCalled();
      });

      it('should not affect the panel when auto-open is disabled and an annotation is selected', () => {
        const selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup | undefined>(undefined);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup$;

        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        jest.spyOn(toggler, 'openTakeoffCalculatorPanel').mockImplementation();
        jest.spyOn(toggler, 'closeTakeoffCalculatorPanel').mockImplementation();

        selectedAnnotationGroup$.next({ annotations: [{}] } as AnnotationGroup);
        fixture.detectChanges();

        expect(toggler.openTakeoffCalculatorPanel).not.toHaveBeenCalled();
        expect(toggler.closeTakeoffCalculatorPanel).not.toHaveBeenCalled();
      });

      it('should update the auto-open setting when setAutoOpen is called', () => {
        fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.autoOpenEnabled()).toBe(false);
        component.setAutoOpen({ value: true });
        expect(component.autoOpenEnabled()).toBe(true);
      });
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
        init: jest.fn(),
        show: jest.fn(),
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
      jest.spyOn(stateService, 'currentAnnotation$', 'get').mockReturnValue(currentAnnotation$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const multiWindowManager = TestBed.inject(MultiWindowManager);
      (multiWindowManager.sendMessageToParent as jest.Mock).mockClear();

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
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith(
        'graphicalTakeoffAnnotationChanged',
        expect.objectContaining({ id: 'ag-123' })
      );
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
      jest.spyOn(stateService, 'annotationsSaved$', 'get').mockReturnValue(annotationsSaved$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const multiWindowManager = TestBed.inject(MultiWindowManager);
      (multiWindowManager.sendMessageToParent as jest.Mock).mockClear();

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
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith(
        'graphicalTakeoffAnnotationChanged',
        expect.objectContaining({ id: 'ag-123' })
      );
    });

    it('should select all objects by takeoffIds when selected estimate item defined and loaded', () => {
      const stateService = TestBed.inject(StateService);
      const mockEstimateItem = new EstimateItem('1', 'estimate-item-id');
      mockEstimateItem.takeoffId = 'takeoff-id';
      stateService.selectedEstimateItem$ = of(mockEstimateItem);
      const annotationGroupsLoaded$ = new Subject<void>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'annotationGroupsLoaded$', 'get').mockReturnValue(annotationGroupsLoaded$);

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

      const getQtySpy = jest.spyOn(stateService, 'getAnnotationGroupQuantities');
      (multiWindowManager.sendMessageToParent as jest.Mock).mockClear();

      component.linkedAnnotationQuantitiesChanged(mockAnnotationGroup);

      expect(getQtySpy).toHaveBeenCalledWith(mockAnnotationGroup);
      expect(multiWindowManager.sendMessageToParent).toHaveBeenCalledWith(
        'graphicalTakeoffAnnotationChanged',
        expect.objectContaining({
          id: 'ag-123',
          count: expect.objectContaining({ value: 1, unit: 'each' }),
          length: expect.objectContaining({ value: 1, unit: 'ft' }),
          area: expect.objectContaining({ value: 1, unit: 'sqft' }),
        })
      );
    });
  });

  describe('isInvalidLink', () => {
    it('should show modal when value is undefined', () => {
      const mockModal = new BsSimpleModalComponent();
      component.annotationCantLinkModal = mockModal;
      const initSpy = jest.spyOn(mockModal, 'init');
      const showSpy = jest.spyOn(mockModal, 'show');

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
      const initSpy = jest.spyOn(mockModal, 'init');
      const showSpy = jest.spyOn(mockModal, 'show');

      component.isInvalidLink({ value: 5, unit: 'ft', annotationUnitTypeName: UnitTypeTypeName.Length });

      expect(initSpy).not.toHaveBeenCalled();
      expect(showSpy).not.toHaveBeenCalled();
    });
  });

  describe('showAnnotationCantLinkModal', () => {
    it('should init and show annotation modal with unit mismatch description when unit and annotationUnitTypeName provided', () => {
      const mockModal = new BsSimpleModalComponent();
      const initSpy = jest.spyOn(mockModal, 'init');
      const showSpy = jest.spyOn(mockModal, 'show');

      component.showAnnotationCantLinkModal(mockModal, 'ft', 'Length');

      expect(initSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          modalClass: 'modal-lg',
          width: '560px',
          title: 'canvasSidePanel.cantLinkAnnotationTitle',
        })
      );
      expect(showSpy).toHaveBeenCalled();
    });

    it('should init and show annotation modal with generic description when unit or annotationUnitTypeName is missing', () => {
      const mockModal = new BsSimpleModalComponent();
      const initSpy = jest.spyOn(mockModal, 'init');
      const showSpy = jest.spyOn(mockModal, 'show');

      component.showAnnotationCantLinkModal(mockModal, '', '');

      expect(initSpy).toHaveBeenCalledWith(
        expect.objectContaining({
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

      const emitSpy = jest.spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoLinkEnabledChanged(true);
      expect(component.autoLinkEnabled).toBe(true);
      expect(emitSpy).toHaveBeenCalledWith(true, 'graphicalTakeoff', 'autoLinkEnabled');
    });

    it('should not call setSettingByKeys when value is unchanged', () => {
      component.autoLinkEnabled = true;

      const emitSpy = jest.spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoLinkEnabledChanged(true);
      expect(component.autoLinkEnabled).toBe(true);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onAutoUpdateEnabledChanged', () => {
    it('should update autoUpdateEnabled and call setSettingByKeys when value changes', () => {
      component.autoUpdateEnabled = false;

      const emitSpy = jest.spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoUpdateEnabledChanged(true);
      expect(component.autoUpdateEnabled).toBe(true);
      expect(emitSpy).toHaveBeenCalledWith(true, 'graphicalTakeoff', 'autoUpdateEnabled');
    });

    it('should not call setSettingByKeys when value is unchanged', () => {
      component.autoUpdateEnabled = true;

      const emitSpy = jest.spyOn(component.userAppSettingManager, 'setSettingByKeys');

      component.onAutoUpdateEnabledChanged(true);
      expect(component.autoUpdateEnabled).toBe(true);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });
});
