import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { UnitDto, UnitRepository, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { BsSimpleModalComponent, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, EMPTY, NEVER, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EcuiTakeoffCalculatorComponent } from '../../components/ecui-takeoff-calculator/ecui-takeoff-calculator.component';
import { EcuiGraphicalTakeoffComponent } from './ecui-graphical-takeoff.component';

describe('EcuiGraphicalTakeoffComponent', () => {
  let activeCanvasService: ActiveCanvasService;
  let component: EcuiGraphicalTakeoffComponent;
  let fixture: ComponentFixture<EcuiGraphicalTakeoffComponent>;
  let multiWindowService: MultiWindowService;
  let canvasManager: CanvasManager;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let titleBarService: TitleBarService;
  let annotationsApi: AnnotationsApi;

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
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
    activeCanvasService.areAnyAnnotationsLoaded$ = NEVER;

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByTakeoffIds: jasmine.createSpy('selectAnnotationsByTakeoffIds'),
    });

    multiWindowService = MockService(MultiWindowService);
    const message = {
      messageId: '1',
      sendTime: 1,
      senderId: '',
      event: 'estimateItemSelected',
      recipientId: '12',
      type: 0,
      data: new EstimateItem('1', ''),
    };
    spyOn(multiWindowService, 'onMessage').and.returnValue(of(message));

    const navigationFacadeStub = MockService(NavigationFacade);
    const toastServiceStub = MockService(ToastService);
    const stateServiceStub = MockService(StateService, {
      selectedEstimateItem$: of(new EstimateItem('1', '')),
      selectedEstimate$: EMPTY,
      selectEstimateItem: (estimateItem: EstimateItem) => {},
      saveAnnotationGroupsByAction: (annotationGroups: AnnotationGroupSaveObject[]) => {},
      saveNonTakeoffAnnotations: (annotationGroup: AnnotationGroup) => {},
      clearSelectedAnnotationGroup: () => {},
      deleteAnnotationGroupById: (id: string) => {},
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

    annotationsApi = MockService(AnnotationsApi, {
      deleteLinkedGroupConfirmed$: new BehaviorSubject(null as AnnotationGroup),
    });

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
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
        { provide: TitleBarService, useValue: titleBarService },
        { provide: AnnotationsApi, useValue: annotationsApi },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should receive message from multiwindow service', () => {
    component.selectedEstimateItem = undefined;
    const estimateItem = new EstimateItem('1', '');
    component.ngOnInit();

    expect(component.selectedEstimateItem.estimateId).toEqual('1');

    component.multiWindowServiceMessageHandler({ event: 'estimateItemAddedNotVisible' } as Message);
  });

  describe('onCanvasCallback', () => {
    it('should call saveAnnotationGroup when the callback is endRunCallback', () => {
      spyOn(component, 'saveAnnotationGroup');
      const updateGroup = <any>{
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: updateGroup });

      expect(component.saveAnnotationGroup).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveAnnotationGroupsByAction on the state service when the callback is saveLinkedAnnotationGroupsCallBack', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'saveAnnotationGroupsByAction');
      const updateGroup = {
        annotationGroup: { annotations: [{ takeoffId: 'test-takeoff-id' }] },
      } as AnnotationGroupSaveObject;
      component.onCanvasCallback({
        name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
        data: [updateGroup],
      });

      expect(stateService.saveAnnotationGroupsByAction).toHaveBeenCalledWith([updateGroup]);
    });

    it('should not call saveAnnotationGroupsByAction on the state service when the callback is saveLinkedAnnotationGroupsCallBack and data does not contain groups to save', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'saveAnnotationGroupsByAction');
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack, data: [] });

      expect(stateService.saveAnnotationGroupsByAction).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call saveNonTakeoffAnnotations with the annotationGroup', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'saveNonTakeoffAnnotations');
      const annotationGroup = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.onCanvasLineItemAnnotationsUpdated({ annotationGroup });

      expect(stateService.saveNonTakeoffAnnotations).toHaveBeenCalledWith(annotationGroup);
    });
  });

  describe('saveAnnotationGroup', () => {
    it('should call graphicalTakeoff facade after populating estimateLineItemId', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'saveNonTakeoffAnnotations');
      const group = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.saveAnnotationGroup(group);

      expect(stateService.saveNonTakeoffAnnotations).toHaveBeenCalledWith(group);
    });
  });

  describe('onToggleSpinner()', () => {
    it('should show the spinner', () => {
      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isSpinnerVisible = false;

      component.onToggleSpinner(true);

      expect(component.isSpinnerVisible).toBe(true);
    });

    it('should hide the spinner', () => {
      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isSpinnerVisible = true;

      component.onToggleSpinner(false);

      expect(component.isSpinnerVisible).toBe(false);
    });
  });

  describe('areAnyAnnotationsLoaded$', () => {
    it('should select all objects by takeoffIds when selected estimate item defined and loaded', () => {
      const stateService = TestBed.inject(StateService);
      const mockEstimateItem = new EstimateItem('1', 'estimate-item-id');
      mockEstimateItem.takeoffId = 'takeoff-id';
      stateService.selectedEstimateItem$ = of(mockEstimateItem);

      const canvasService = TestBed.inject(ActiveCanvasService);
      canvasService.areAnyAnnotationsLoaded$ = of(true);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(graphicalTakeoffApi.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['takeoff-id'], true);
    });
  });

  it('should show modal if link is invalid and modal defined', () => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;

    const mockModal = new BsSimpleModalComponent();
    component.annotationCantLinkModal = mockModal;
    const showOkModalSpy = spyOn(component, 'showAnnotationCantLinkModal');
    component.isInvalidLink(true);

    expect(showOkModalSpy).toHaveBeenCalled();
  });

  it('should init and show annotation modal', () => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;

    const mockModal = new BsSimpleModalComponent();
    const initSpy = spyOn(mockModal, 'init');
    const showSpy = spyOn(mockModal, 'show');
    component.showAnnotationCantLinkModal(mockModal);

    expect(initSpy).toHaveBeenCalled();
    expect(showSpy).toHaveBeenCalled();
  });

  it('should init and show notvisibleitem modal', () => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;

    const mockModal = new BsSimpleModalComponent();
    const initSpy = spyOn(mockModal, 'init');
    const showSpy = spyOn(mockModal, 'show');
    component.showNoAddedItemVisibleModal(mockModal);

    expect(initSpy).toHaveBeenCalled();
    expect(showSpy).toHaveBeenCalled();
  });

  it('should set selected annotation group', () => {
    let mockAnnotationGroup = {
      id: 'ag-123',
      annotations: [{ id: 'an-123' }],
    } as AnnotationGroup;

    component.onSelectedAnnotationGroup(mockAnnotationGroup);

    expect(component.selectedAnnotationGroup).toEqual(mockAnnotationGroup);
  });

  it('should call startDeleteTakeoff on stateService when deleteLinkedGroupConfirmed$ is emitted', () => {
    const annotationGroupToDelete = {
      id: 'annotationGroupId',
      estimateId: 'estimateId',
      estimateLineItemId: 'estimateLineItemId',
    } as AnnotationGroup;

    const deleteLinkedGroupConfirmed$ = annotationsApi.deleteLinkedGroupConfirmed$ as BehaviorSubject<AnnotationGroup>;

    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'deleteAnnotationGroupById');

    component.selectedAnnotationGroup = annotationGroupToDelete;

    deleteLinkedGroupConfirmed$.next(annotationGroupToDelete);

    expect(stateService.deleteAnnotationGroupById).toHaveBeenCalledWith(annotationGroupToDelete.id);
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
});
