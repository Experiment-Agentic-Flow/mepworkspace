import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  AnnotationGroup,
  CrudOperation,
  LegacyAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ColumnNames } from '../../components/takeoff-item-grid/configuration/takeoff-item-grid-config';
import { TakeoffManagerOverviewComponent } from '../takeoff-manager-overview/quantity-takeoff-manager-overview.component';
import { TakeoffContainerComponent } from './quantity-takeoff-container.component';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('TakeoffContainerComponent', () => {
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;

  const newItem = {
    id: '1',
    itemDescription: 'desc',
    itemType: QuantityTakeoffItemType.manual,
    estimateId: '1',
  };

  const takeoffFacade = MockService(QuantityTakeoffFacade, {
    quantityTakeoffStarted$: EMPTY,
    quantityTakeoffCommitted$: EMPTY,
    quantityTakeoffCancelled$: EMPTY,
    quantityTakeoffItem$: of(newItem),
    quantityTakeoffPanelOpened$: of(false),
    cancelQuantityTakeoff: () => {},
    quantityResolved: () => {},
    updateQuantityTakeoffCount: () => {},
    updateQuantityTakeoffWidth: () => {},
    updateQuantityTakeoffHeight: () => {},
    updateQuantityTakeoffPerimeter: () => {},
    updateQuantityTakeoffElementSurfaceArea: () => {},
  });

  const quantityTakeoffItemQuantitiesFacadeStub = MockService(QuantityTakeoffItemQuantitiesFacade, {
    activeQuantityChanged$: EMPTY,
    takeoffItemQuantitiesDetails$: EMPTY,
    resetQuantityValueByAnnotationId: () => {},
    perimeterUpdated: () => {},
    elementSurfaceAreaUpdated: () => {},
  });

  const stateServiceStub = MockService(StateService, {
    selectedEstimateId$: EMPTY,
    activeDrawingId$: EMPTY,
    currentAnnotation$: EMPTY,
    currentAnnotationQuantities$: EMPTY,
    createAnnotationGroup: () => {},
    resetCurrentTakeoff: () => {},
    loadAnnotationsForDrawing: (drawingId: string) => {},
    saveAnnotationGroups: () => {},
    deleteAnnotationGroupsByQuantityTakeoffIds: (takeoffIds: string[]) => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TakeoffContainerComponent,
        MockComponent(TakeoffManagerOverviewComponent),
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [
        { provide: QuantityTakeoffFacade, useFactory: () => takeoffFacade },
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => quantityTakeoffItemQuantitiesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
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

  it('should be configured to load the component with the newly calculated canvas and bottom panel sizes based on the locally stored split size', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    spyOn(localStorageService, 'get').and.returnValue(50);
    createComponent();

    fixture.detectChanges();
    expect(component.bottomPanelSplitSize).toBe(50);
    expect(component.defaultBottomPanelSplit).toBe(10);
    expect(component.defaultCanvasSplit).toBe(100);
  });

  it('should store the size of the bottom panel in local storage when dragging the slider', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    const localStorageSpy = spyOn(localStorageService, 'set');

    createComponent();
    fixture.detectChanges();
    component.onDragEnd({ sizes: [35, 65] });
    expect(localStorageSpy).toHaveBeenCalledOnceWith(component.splitSizeStorageKey, 65);
  });

  it('should collapse bottom panel on side panel open', () => {
    createComponent();
    const event = { element: { nativeElement: { id: "split area" } }};
    component.splitArea = <any>[event];
    component.splitComponent = {unit: 'percent'} as any;
    
    component.onPanelOpenStateChange(true);
    expect(component.isSplitDisabled).toBeTrue();
    expect(component.isBottomPanelOpen).toBeFalse();
    expect(component.splitComponent.unit).toEqual('pixel');
    expect(component.bottomPanelSplitSize).toEqual(46);
  });

  it('should expand bottom panel on side panel close', () => {
    createComponent();
    const event = { element: { nativeElement: { id: "split area" } }};
    component.splitArea = <any>[event];
    component.splitComponent = {unit: 'pixel'} as any;

    component.onPanelOpenStateChange(false);
    expect(component.isSplitDisabled).toBeFalse();
    expect(component.isBottomPanelOpen).toBeTrue();
    expect(component.splitComponent.unit).toEqual('percent');
  });

  describe('onCanvasCallback', () => {
    it('should quantity to be resolved when the callback is endRunCallback', () => {
      const annotationGroup = {
        id: 'id1',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        measureType: null,
        annotations: [<any>{ id: 'test', area: 11 }],
        user: {
          id: 'def43',
          name: 'potter',
        },
      };
      const stateService = TestBed.inject(StateService);
      let saveAnnotationGroupsSpy = spyOn(stateService, 'saveAnnotationGroups');

      const takeoffFacade = TestBed.inject(QuantityTakeoffFacade);
      spyOn(takeoffFacade, 'quantityResolved');

      createComponent();
      const updateTakeoffWithAreaAnnotationSpy = spyOn(component, 'updateTakeoffWithAreaAnnotation');
      component.activeQuantity = { name: ColumnNames.perimeter, annotationType: 'area' };

      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: annotationGroup });

      expect(updateTakeoffWithAreaAnnotationSpy).toHaveBeenCalledWith(annotationGroup);
      expect(saveAnnotationGroupsSpy).toHaveBeenCalledWith([
        { annotationGroup, crudOperation: CrudOperation.save, actionType: null },
      ]);
      expect(component.quantitiesResolvedWithAnnotation).toBeTruthy();
      expect(takeoffFacade.quantityResolved).toHaveBeenCalledWith(ColumnNames.perimeter);
    });

    it('should reset quantity value when the callback is cancelRunCallBack with incomplete annotation drawn', () => {
      const annotationGroupId = 'ag-id';
      const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      spyOn(quantityTakeoffItemQuantitiesFacade, 'resetQuantityValueByAnnotationId');

      createComponent();
      component.onCanvasCallback({
        name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
        data: { groupId: annotationGroupId, isExternal: null },
      });

      expect(quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId).toHaveBeenCalledWith(
        annotationGroupId
      );
    });

    it('should cancel quantity takeoff when the callback is cancelRunCallBack with undo cancel', () => {
      const annotationGroupId = 'ag-id';
      const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      spyOn(quantityTakeoffItemQuantitiesFacade, 'resetQuantityValueByAnnotationId');

      const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
      spyOn(quantityTakeoffFacade, 'cancelQuantityTakeoff');

      createComponent();
      component.isNewTakeoffInProgress = true;
      component.activeQuantityChanged = false;
      component.onCanvasCallback({
        name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
        data: { groupId: annotationGroupId, isExternal: false },
      });

      expect(quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId).toHaveBeenCalledWith(
        annotationGroupId
      );
      expect(quantityTakeoffFacade.cancelQuantityTakeoff).toHaveBeenCalled();
    });

    it('should cancel quantity takeoff when the callback is cancelRunCallBack with esc key', () => {
      const annotationGroupId = 'ag-id';
      const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
      spyOn(quantityTakeoffFacade, 'cancelQuantityTakeoff');

      createComponent();
      component.isNewTakeoffInProgress = true;
      component.activeQuantityChanged = false;
      component.onCanvasCallback({
        name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
        data: { groupId: annotationGroupId, isExternal: undefined },
      });

      expect(quantityTakeoffFacade.cancelQuantityTakeoff).toHaveBeenCalled();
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
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffStarted$ = of(<any>{ id: 'ei-1' });

    const stateService = TestBed.inject(StateService);
    let resetCurrentTakeoffSpy = spyOn(stateService, 'resetCurrentTakeoff');

    createComponent();
    fixture.detectChanges();

    expect(resetCurrentTakeoffSpy).toHaveBeenCalled();
  });

  it('should create annotation group when quantity has changed', fakeAsync(() => {
    const takeoffItemId = '1';
    const description = 'new';
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffItem$ = of(<any>{ id: takeoffItemId, itemDescription: description });

    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({ name: 'count', annotationType: 'count' });

    createComponent();

    const stateService = TestBed.inject(StateService);
    let resetCurrentTakeoffSpy = spyOn(stateService, 'resetCurrentTakeoff');
    let createAnnotationGroupSpy = spyOn(stateService, 'createAnnotationGroup');

    fixture.detectChanges();
    tick();

    expect(component.activeQuantity).toEqual({ name: 'count', annotationType: 'count' });
    expect(resetCurrentTakeoffSpy).toHaveBeenCalled();
    expect(createAnnotationGroupSpy).toHaveBeenCalled();
  }));

  it('should reset current takeoff when quantity takeoff has cancelled', () => {
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffCancelled$ = of(<any>{ id: '1' });

    const stateService = TestBed.inject(StateService);
    let resetCurrentTakeoffSpy = spyOn(stateService, 'resetCurrentTakeoff');

    createComponent();
    fixture.detectChanges();

    expect(component.isNewTakeoffInProgress).toBeFalsy();
    expect(component.estimateLineItemId).toBeUndefined();
    expect(resetCurrentTakeoffSpy).toHaveBeenCalled();
    expect(component.quantitiesResolvedWithAnnotation).toBeFalsy();
  });

  it('should reset current takeoff when quantity takeoff has committed', () => {
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffCommitted$ = of(<any>{ id: '1' });

    const stateService = TestBed.inject(StateService);
    let resetCurrentTakeoffSpy = spyOn(stateService, 'resetCurrentTakeoff');

    createComponent();
    fixture.detectChanges();

    expect(component.isNewTakeoffInProgress).toBeFalsy();
    expect(resetCurrentTakeoffSpy).toHaveBeenCalled();
    expect(component.quantitiesResolvedWithAnnotation).toBeFalsy();
  });

  it('should update takeoff count value with current annotation quantities counted count value', () => {
    const quantity = { countedCount: 1 };
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: '1' });
    stateService.currentAnnotationQuantities$ = of(quantity);

    const takeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    spyOn(takeoffFacade, 'updateQuantityTakeoffCount');

    createComponent();
    component.activeQuantity = { name: ColumnNames.count, annotationType: 'count' };
    component.activeQuantityTakeoffId = '1';
    fixture.detectChanges();

    expect(takeoffFacade.updateQuantityTakeoffCount).toHaveBeenCalled();
  });

  it('should update takeoff width value with current annotation quantities counted count length', () => {
    const quantity = { countedLength: 1 };
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: '1' });
    stateService.currentAnnotationQuantities$ = of(quantity);

    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of(undefined);

    const takeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    spyOn(takeoffFacade, 'updateQuantityTakeoffWidth');

    createComponent();
    component.activeQuantity = { name: ColumnNames.width, annotationType: 'length' };
    component.activeQuantityTakeoffId = '1';
    fixture.detectChanges();

    expect(takeoffFacade.updateQuantityTakeoffWidth).toHaveBeenCalledWith({ quantityTakeoffId: '1', value: 1 });
  });

  it('should update takeoff height value with current annotation quantities counted count length', () => {
    const quantity = { countedLength: 1 };
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: '1' });
    stateService.currentAnnotationQuantities$ = of(quantity);

    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of(undefined);

    const takeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    spyOn(takeoffFacade, 'updateQuantityTakeoffHeight');

    createComponent();
    component.activeQuantity = { name: ColumnNames.height, annotationType: 'length' };
    component.activeQuantityTakeoffId = '1';
    fixture.detectChanges();

    expect(takeoffFacade.updateQuantityTakeoffHeight).toHaveBeenCalledWith({ quantityTakeoffId: '1', value: 1 });
  });

  it('should update takeoff perimeter value when annotation updated', () => {
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    spyOn(quantityTakeoffItemQuantitiesFacade, 'perimeterUpdated');
    createComponent();

    const annotationGroup = {
      id: 'annotationgroup-id',
      annotations: [{ length: 12 }],
    } as LegacyAnnotationGroup;
    component.activeQuantity = { name: ColumnNames.perimeter, annotationType: 'area' };
    component.activeQuantityTakeoffId = '1';
    component.updateTakeoffWithAreaAnnotation(annotationGroup);

    fixture.detectChanges();

    expect(quantityTakeoffItemQuantitiesFacadeStub.perimeterUpdated).toHaveBeenCalledWith({
      quantityTakeoffId: '1', 
      value: 12,
      annotationId: annotationGroup.id,
    });
  });

  it('should update takeoff element surface area value when annotation updated', () => {
    const quantityTakeoffItemQuantitiesFacade = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
    spyOn(quantityTakeoffItemQuantitiesFacade, 'elementSurfaceAreaUpdated');
    createComponent();

    const annotationGroup = {
      id: 'annotationgroup-id',
      annotations: [{ area: 33 }],
    } as LegacyAnnotationGroup;
    component.activeQuantity = { name: ColumnNames.elementSurfaceArea, annotationType: 'area' };
    component.activeQuantityTakeoffId = '1';
    component.updateTakeoffWithAreaAnnotation(annotationGroup);

    fixture.detectChanges();

    expect(quantityTakeoffItemQuantitiesFacadeStub.elementSurfaceAreaUpdated).toHaveBeenCalledWith({
      quantityTakeoffId: '1',
      value: 33,
      annotationId: annotationGroup.id,
    });
  });

  it('should delete annotation group by quantity takeoff item id if the quantities are resolved with annotation', () => {
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffStarted$ = of(<any>{ id: 'ei-1' });
    quantityTakeoffFacade.quantityTakeoffCancelled$ = of(<any>{ id: '1' });
    quantityTakeoffItemQuantitiesFacadeStub.takeoffItemQuantitiesDetails$ = of(<any>{count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' }});

    const stateService = TestBed.inject(StateService);
    let deleteAnnotationGroupByQuantityTakeoffIdSpy = spyOn(stateService, 'deleteAnnotationGroupsByQuantityTakeoffIds');

    createComponent();
    component.quantitiesResolvedWithAnnotation = true;
    fixture.detectChanges();

    expect(deleteAnnotationGroupByQuantityTakeoffIdSpy).toHaveBeenCalledWith(['1']);
  });
  it('should set show3D on toggle', () => {
    createComponent();
    component.show3DViewer = false;
    component.toShow3DViewer(true);
    expect(component.show3DViewer).toBeTrue();
  });
  
  it('should emit selected Takeoff Id From Grid', () => {
    createComponent();
    let spy = spyOn(component.selectedTakeoffId$, 'next');
    component.selectedTakeoffIdFromGrid('123');
    expect(spy).toHaveBeenCalledWith('123');
  });
});
