import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  OriginType,
  QuantityAnnotationType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffManagerOverviewComponent } from '../takeoff-manager-overview/quantity-takeoff-manager-overview.component';
import { TakeoffContainerComponent } from './quantity-takeoff-container.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';

describe('TakeoffContainerComponent', () => {
  let annotationsApi: AnnotationsApi;
  let autocountFacade: AutocountFacade;
  let canvasManager: CanvasManager;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;
  let stateService: StateService;
  let quantityTakeoffFacade: QuantityTakeoffFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;

  beforeEach(async () => {
    const newItem = {
      id: '1',
      itemDescription: 'desc',
      itemType: QuantityTakeoffItemType.other,
      estimateId: '1',
      origin: OriginType.manual,
    };

    annotationsApi = MockService(AnnotationsApi, {
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      persistGroups: jest.fn(),
    });
    spyOnAllFunctions(annotationsApi);

    autocountFacade = MockService(AutocountFacade, {
      activeContextRequiresCanvas$: of(false),
    });
    spyOnAllFunctions(autocountFacade);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    quantityTakeoffFacade = MockService(QuantityTakeoffFacade, {
      quantityTakeoffStarted$: EMPTY,
      quantityTakeoffCommitted$: EMPTY,
      quantityTakeoffCancelled$: EMPTY,
      quantityTakeoffItem$: of(newItem),
      quantityTakeoffPanelOpened$: of(false),
    });
    spyOnAllFunctions(quantityTakeoffFacade);

    quantityTakeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade, {
      activeQuantityChanged$: EMPTY,
      takeoffItemQuantitiesDetails$: EMPTY,
      quantityValueCleared$: EMPTY,
    });
    spyOnAllFunctions(quantityTakeoffItemQuantitiesFacade);

    stateService = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      activeDrawingId$: EMPTY,
      loadAnnotationsForDrawing: jest.fn(),
    });
    spyOnAllFunctions(stateService);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get cancelRunSuccess$() {
        return EMPTY;
      },
      takeoffInProgressQty: signal(undefined),
      startTakeoff: jest.fn(),
    });

    let guidIndex = 0;
    jest.spyOn(Guid, 'create').mockImplementation(
      () =>
        ({
          toString: () => `new-guid-${++guidIndex}`,
        }) as Guid
    );

    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      isDrawingSelected$: of(true),
      show3DView$: of(true),
      set3DView: jest.fn(),
      isQuantityTakeoffLoading: signal(false)
    });
    spyOnAllFunctions(quantityTakeoffManagerFacade);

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
        TakeoffContainerComponent,
        MockComponent(TakeoffManagerOverviewComponent),
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockDirective(SpinnerDirective)
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: QuantityTakeoffFacade, useValue: quantityTakeoffFacade },
        { provide: QuantityTakeoffItemQuantitiesFacade, useValue: quantityTakeoffItemQuantitiesFacade },
        { provide: StateService, useValue: stateService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    createComponent();
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show spinner initially when quantity takeoff is loading', () => {
    const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.isQuantityTakeoffLoading = signal(true);

    createComponent();
    fixture.detectChanges();

    const spinnerDirective = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinnerDirective.mepSpinner).toBeTruthy();
    expect(spinnerDirective.mepSpinnerPosition).toEqual('centre');
    expect(spinnerDirective.mepSpinnerSize).toEqual('small');
  });

  it('should be configured to load the component with the newly calculated canvas and bottom panel sizes based on the locally stored split size', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    jest.spyOn(localStorageService, 'get').mockReturnValue(50);
    createComponent();

    fixture.detectChanges();
    expect(component.bottomPanelSplitSize).toBe(50);
    expect(component.defaultBottomPanelSplit).toBe(10);
    expect(component.defaultCanvasSplit).toBe(100);
  });

  it('should store the size of the bottom panel in local storage when dragging the slider', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    const localStorageSpy = jest.spyOn(localStorageService, 'set');

    createComponent();
    fixture.detectChanges();
    component.onDragEnd({ sizes: [35, 65] });

    expect(component.showIframeHider).toBeFalsy();
    expect(localStorageSpy).toHaveBeenCalledExactlyOnceWith(component.splitSizeStorageKey, 65);
    expect(component.newGridHeight).toBe(65);
  });

  it('should collapse bottom panel on side panel open', () => {
    createComponent();
    const event = { element: { nativeElement: { id: 'split area' } } };
    component.splitArea = <any>[event];
    component.splitComponent = { unit: 'percent' } as any;

    component.onPanelOpenStateChange(true);
    expect(component.isSplitDisabled).toBeTrue();
    expect(component.isBottomPanelOpen).toBeFalse();
    expect(component.splitComponent.unit).toEqual('pixel');
    expect(component.bottomPanelSplitSize).toEqual(46);
  });

  it('should expand bottom panel on side panel close', () => {
    createComponent();
    const event = { element: { nativeElement: { id: 'split area' } } };
    component.splitArea = <any>[event];
    component.splitComponent = { unit: 'pixel' } as any;

    component.onPanelOpenStateChange(false);
    expect(component.isSplitDisabled).toBeFalse();
    expect(component.isBottomPanelOpen).toBeTrue();
    expect(component.splitComponent.unit).toEqual('percent');
  });

  describe('showBottomPanel$', () => {
    it('should emit false if autocount context requires canvas', async () => {
      autocountFacade.activeContextRequiresCanvas$ = of(true);

      createComponent();

      expect(await firstValueFrom(component.showBottomPanel$)).toBe(false);
    });

    it('can emit true if autocount context does not require canvas', async () => {
      autocountFacade.activeContextRequiresCanvas$ = of(false);

      createComponent();

      expect(await firstValueFrom(component.showBottomPanel$)).toBe(true);
    });
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('should persist the annotation groups when there is no new takeoff in progress ', () => {
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as BehaviorSubject<AnnotationGroupPersistenceData>;

      createComponent();
      component.isNewTakeoffInProgress = false;

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });

    it('should commit annotation group to state and mark quantity as resolved when there is a new takeoff in progress', () => {
      const annotationGroup = {
        id: 'id1',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        measureType: null,
        annotations: [<any>{ id: 'test', area: 11, length: 1 }],
        user: {
          id: 'def43',
          name: 'potter',
        },
        order: 1,
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
      } as AnnotationGroupPersistenceData;

      const linkedAnnotationGroupsPersistenceRequiresHandling$ =
        annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

      createComponent();
      component.isNewTakeoffInProgress = true;
      component.activeQuantity = { name: 'count', annotationType: QuantityAnnotationType.count };

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      // Verify the annotation group is committed to state
      expect(quantityTakeoffItemQuantitiesFacade.commitAnnotationGroup).toHaveBeenCalledWith(annotationGroup);

      // Verify quantitiesResolvedWithAnnotation is set to true
      expect(component.quantitiesResolvedWithAnnotation).toBeTruthy();

      // Verify quantityResolved is called with the active quantity name
      expect(quantityTakeoffFacade.quantityResolved).toHaveBeenCalledWith('count');
    });
  });

  describe('handleCancelRunSuccess', () => {
    it('should reset quantity value when cancelling with incomplete annotation drawn', () => {
      const annotationGroupId = 'ag-id';
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
        .mockReturnValue(of({ groupId: annotationGroupId, isExternal: true }));

      createComponent();

      expect(quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId).toHaveBeenCalledWith(
        annotationGroupId
      );
    });

    it('should cancel quantity takeoff when cancelling by undo', () => {
      const cancelRunSuccess$ = new Subject<{ groupId: string; isExternal: boolean }>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get').mockReturnValue(cancelRunSuccess$);

      const quantityTakeoffStarted$ = new Subject<QuantityTakeoffItem>();
      quantityTakeoffFacade.quantityTakeoffStarted$ = quantityTakeoffStarted$;

      createComponent();
      fixture.detectChanges();
      quantityTakeoffStarted$.next({} as QuantityTakeoffItem);
      cancelRunSuccess$.next({ groupId: 'group-id', isExternal: false });

      expect(quantityTakeoffFacade.cancelQuantityTakeoff).toHaveBeenCalled();
    });

    it('should cancel quantity takeoff when cancelling with escape key', () => {
      const cancelRunSuccess$ = new Subject<{ groupId: string; isExternal: boolean }>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get').mockReturnValue(cancelRunSuccess$);

      const quantityTakeoffStarted$ = new Subject<QuantityTakeoffItem>();
      quantityTakeoffFacade.quantityTakeoffStarted$ = quantityTakeoffStarted$;

      createComponent();
      fixture.detectChanges();
      quantityTakeoffStarted$.next({} as QuantityTakeoffItem);
      cancelRunSuccess$.next({ groupId: 'group-id', isExternal: undefined });

      expect(quantityTakeoffFacade.cancelQuantityTakeoff).toHaveBeenCalled();
    });
  });

  describe('getAnnotationGroupTypeFromQuantityAnnotationType', () => {
    it('should return lengthTakeoff annotation group type when annotationType is length', () => {
      createComponent();

      // Using private method via type casting to access it directly for testing
      const result = component[`getAnnotationGroupTypeFromQuantityAnnotationType`](QuantityAnnotationType.length);

      expect(result).toBe(AnnotationGroupType.lengthTakeoff);
    });

    it('should return areaTakeoff annotation group type when annotationType is area', () => {
      createComponent();

      // Using private method via type casting to access it directly for testing
      const result = (component as any).getAnnotationGroupTypeFromQuantityAnnotationType(QuantityAnnotationType.area);

      expect(result).toBe(AnnotationGroupType.areaTakeoff);
    });

    it('should return manualCountTakeoff annotation group type when annotationType is count', () => {
      createComponent();

      // Using private method via type casting to access it directly for testing
      const result = (component as any).getAnnotationGroupTypeFromQuantityAnnotationType(QuantityAnnotationType.count);

      expect(result).toBe(AnnotationGroupType.manualCountTakeoff);
    });
  });

  it('should set selected estimate id', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('e-1');

    createComponent();
    fixture.detectChanges();

    expect(component.selectedEstimateId).toBe('e-1');
  });

  it('should set selected drawing id', () => {
    const stateService = TestBed.inject(StateService);
    stateService.activeDrawingId$ = of('d-1');

    createComponent();
    fixture.detectChanges();

    expect(component.selectedDrawingId).toBe('d-1');
  });

  it('should reset current takeoff when quantity takeoff has started', () => {
    quantityTakeoffFacade.quantityTakeoffStarted$ = of(<any>{ id: 'ei-1' });

    createComponent();
    fixture.detectChanges();

    expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
  });

  it('should set takeoff tool when quantity has changed', fakeAsync(() => {
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
    } as QuantityTakeoffItem;
    quantityTakeoffFacade.quantityTakeoffItem$ = of(quantityTakeoffItem);
    quantityTakeoffFacade.quantityTakeoffStarted$ = of(quantityTakeoffItem);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: 'count',
      annotationType: QuantityAnnotationType.count,
    });

    createComponent();
    fixture.detectChanges();
    tick();

    expect(component.activeQuantity).toEqual({ name: 'count', annotationType: QuantityAnnotationType.count });

    expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
      takeoffId: 'new-guid-1',
      itemDescription: undefined,
      annotationGroupType: AnnotationGroupType.manualCountTakeoff,
      isLinkToEstimatingStep: false,
      canDraw: true,
      presentation: 'primary',
    } as TakeoffInProgress);
  }));

  it('should reset current takeoff when quantity takeoff has cancelled', () => {
    quantityTakeoffFacade.quantityTakeoffCancelled$ = of(<any>{ id: '1' });

    createComponent();
    fixture.detectChanges();

    expect(component.isNewTakeoffInProgress).toBeFalsy();
    expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
    expect(component.quantitiesResolvedWithAnnotation).toBeFalsy();
  });

  it('should reset current takeoff when quantity value is cleared', () => {
    quantityTakeoffItemQuantitiesFacade.quantityValueCleared$ = of({ quantityName: 'count' });
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: 'count',
      annotationType: QuantityAnnotationType.count,
    });
    createComponent();
    fixture.detectChanges();

    expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledTimes(2);
  });

  it('should reset current takeoff when quantity takeoff has committed', () => {
    quantityTakeoffFacade.quantityTakeoffCommitted$ = of(<any>{ id: '1' });

    createComponent();
    fixture.detectChanges();

    expect(component.isNewTakeoffInProgress).toBeFalsy();
    expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
    expect(component.quantitiesResolvedWithAnnotation).toBeFalsy();
  });

  it('should update takeoff count value with current annotation quantities value', () => {
    const quantity = { countedCount: 1 } as Quantities;
    jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgressQty').mockImplementation(signal(quantity));
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: 'count',
      annotationType: QuantityAnnotationType.count,
    });

    createComponent();
    fixture.detectChanges();

    expect(quantityTakeoffFacade.updateTakeoffQuantity).toHaveBeenCalled();
  });

  it('should reload annotations for drawing to remove the unsaved annotations', () => {
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffStarted$ = of(<any>{ id: 'ei-1' });
    quantityTakeoffFacade.quantityTakeoffCancelled$ = of(<any>{ id: '1' });
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$ = of(<any>{
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
    });

    createComponent();
    component.quantitiesResolvedWithAnnotation = true;
    fixture.detectChanges();

    expect(stateService.loadAnnotationsForDrawing).toHaveBeenCalled();
  });

  it('should emit selected Takeoff Id From Grid', () => {
    createComponent();
    let spy = jest.spyOn(component.selectedTakeoffId$, 'next');
    component.selectedTakeoffIdFromGrid('123');
    expect(spy).toHaveBeenCalledWith('123');
  });

  it('on split area drag start should set showIframeHider to true', () => {
    createComponent();
    component.onDragStart();

    expect(component.showIframeHider).toBeTruthy();
  });

  it('should set show3DView to false when isDrawingSelected is true', () => {
    createComponent();
    component.ngOnInit();
    expect(component.show3DView).toBeFalse();
  });
  it('should set show3DView to true when isDrawingSelected is false', () => {
    createComponent();
    quantityTakeoffManagerFacade.isDrawingSelected$ = of(false);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.show3DView).toBeTrue();
  });

  it('should dispatch clearSelection action on ngOnDestroy', () => {
    createComponent();
    component.ngOnDestroy();
    expect(quantityTakeoffManagerFacade.clearDrawingSelection).toHaveBeenCalled();
  });

  describe('show3DView$', () => {
    it('should return false when show3DView is false', () => {
      quantityTakeoffManagerFacade.show3DView$ = of(false);

      createComponent();
      fixture.detectChanges();

      expect(component.show3DView).toBeFalsy();
    });
  });
});
