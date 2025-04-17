import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { UnitDto, UnitRepository, UnitTypeDto, UnitTypeTypeName } from '@hcworkspace/ecui/shared/units/data-access';
import { BsSimpleModalComponent, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Message, MultiWindowService } from 'ngx-multi-window';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EcuiTakeoffCalculatorComponent } from '../../components/ecui-takeoff-calculator/ecui-takeoff-calculator.component';
import { EcuiGraphicalTakeoffComponent } from './ecui-graphical-takeoff.component';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('EcuiGraphicalTakeoffComponent', () => {
  let component: EcuiGraphicalTakeoffComponent;
  let fixture: ComponentFixture<EcuiGraphicalTakeoffComponent>;
  let multiWindowService: MultiWindowService;
  let canvasManager: CanvasManager;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let titleBarService: TitleBarService;
  let annotationsApi: AnnotationsApi;
  let drawingsApi: DrawingsApi;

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
      get annotationsLoaded$() {
        return EMPTY;
      },
      selectAnnotationsByTakeoffIds: jasmine.createSpy('selectAnnotationsByTakeoffIds'),
    });

    multiWindowService = MockService(MultiWindowService);
    const estimateItem = { estimateId: '1', type: 'takeoffEstimateItem', item: { estimateId: '1', id: '2', description: 'estimate item'}};
    const message = {
      messageId: '1',
      sendTime: 1,
      senderId: '',
      event: 'selectedItem',
      recipientId: '12',
      type: 0,
      data: estimateItem,
    };
    spyOn(multiWindowService, 'onMessage').and.returnValue(of(message));

    const navigationFacadeStub = MockService(NavigationFacade);
    const toastServiceStub = MockService(ToastService);
    const stateServiceStub = MockService(StateService, {
      selectedEstimateItem$: EMPTY,
      selectedEstimate$: EMPTY,
      selectEstimateItem: (estimateItem: EstimateItem) => {},
      clearEstimateItem: () => {},
      saveAnnotationGroupsByAction: (annotationGroups: AnnotationGroupSaveObject[]) => {},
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
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<AnnotationGroup>(),
      persistGroups: jasmine.createSpy('persistGroups'),
    });

    drawingsApi = MockService(DrawingsApi, {
      scaleChangeRequested$: new Subject<({ changeScaleRequest: { scale: Scale, drawing: Drawing, scaleMultiplier: number } })>(),
      setScaleOnDrawing: jasmine.createSpy('setScaleOnDrawing'),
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
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: TitleBarService, useValue: titleBarService },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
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

    component.multiWindowServiceMessageHandler({ event: 'selectedItem', data: { estimateId: '1', type: "estimateItem" } } as Message);
    expect(component.selectedEstimateItem).toBeUndefined();
    component.multiWindowServiceMessageHandler({ event: 'selectedItem', data: { estimateId: '1', type: "estimateItem", item: {} } } as Message);
    expect(component.selectedEstimateItem).toBeUndefined();
    component.multiWindowServiceMessageHandler({ event: 'selectedItem', data: { estimateId: '1', type: "wbsItem", item: {} } } as Message);
    expect(component.selectedEstimateItem).toBeUndefined();
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling()', () => {
    it('should persist the annotation groups', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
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

  describe('annotationsLoaded$', () => {
    it('should select all objects by takeoffIds when selected estimate item defined and loaded', () => {
      const stateService = TestBed.inject(StateService);
      const mockEstimateItem = new EstimateItem('1', 'estimate-item-id');
      mockEstimateItem.takeoffId = 'takeoff-id';
      stateService.selectedEstimateItem$ = of(mockEstimateItem);
      (multiWindowService.onMessage as jasmine.Spy).and.returnValue(EMPTY);
      const annotationsLoaded$ = new Subject<void>();
      spyOnProperty(sharedGraphicalTakeoffApi, 'annotationsLoaded$', 'get').and.returnValue(annotationsLoaded$);

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      annotationsLoaded$.next();

      expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith({
        takeoffIds: ['takeoff-id'],
        isExternal: true,
      });
    });
  });

  it('should show modal if link is invalid and modal defined', () => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;

    const mockModal = new BsSimpleModalComponent();
    component.annotationCantLinkModal = mockModal;
    const showOkModalSpy = spyOn(component, 'showAnnotationCantLinkModal').and.callThrough();
    component.isInvalidLink({value: undefined, unit: "ft", annotationUnitTypeName: UnitTypeTypeName.Length});
    component.isInvalidLink({value: undefined, unit: "", annotationUnitTypeName: UnitTypeTypeName.Length});
    component.isInvalidLink({value: undefined, unit: "ft", annotationUnitTypeName: ""});
    component.isInvalidLink({value: undefined, unit: "", annotationUnitTypeName: ""});

    expect(showOkModalSpy).toHaveBeenCalledTimes(4);
  });

  it('should init and show annotation modal', () => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;

    const mockModal = new BsSimpleModalComponent();
    const initSpy = spyOn(mockModal, 'init');
    const showSpy = spyOn(mockModal, 'show');
    component.showAnnotationCantLinkModal(mockModal, "", "");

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

  it('should call startDeleteTakeoff on stateService when linkedAnnotationGroupsDeletionRequiresHandling$ is emitted', () => {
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

  describe('scaleChangeRequested$', () => {
    it('should call setScaleOnDrawing() method from drawingsApi', () => {
      const scaleChangeRequestData = {
        changeScaleRequest: {
          scale: { id: 'scaleId', name: 'Scale 1' } as Scale,
          drawing: { id: 'drawingId', name: 'Drawing 1' } as Drawing,
          scaleMultiplier: 2,
        } as { scale: Scale; drawing: Drawing; scaleMultiplier: number },
      };

      const scaleChangeRequested$ = drawingsApi.scaleChangeRequested$ as Subject<{
        changeScaleRequest: { scale: Scale; drawing: Drawing; scaleMultiplier: number };
      }>;

      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      scaleChangeRequested$.next(scaleChangeRequestData);

      expect(drawingsApi.setScaleOnDrawing).toHaveBeenCalledWith(
        scaleChangeRequestData.changeScaleRequest.scale,
        scaleChangeRequestData.changeScaleRequest.drawing,
        scaleChangeRequestData.changeScaleRequest.scaleMultiplier
      );
    });
  });
});
