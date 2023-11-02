import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  QuantityAnnotationType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { CrudOperation, LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  MainGraphicalTakeoffComponent,
  StateService as SharedGraphicalTakeoffFeatureStateService,
  ToolsProvider,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ColumnNames } from '../../components/takeoff-item-grid/configuration/takeoff-item-grid-config';
import { TakeoffManagerOverviewComponent } from '../takeoff-manager-overview/quantity-takeoff-manager-overview.component';
import { TakeoffContainerComponent } from './quantity-takeoff-container.component';
import { Guid } from 'guid-typescript';

describe('TakeoffContainerComponent', () => {
  let canvasManager: CanvasManager;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;
  let stateService: StateService;
  let quantityTakeoffFacade: QuantityTakeoffFacade;

  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;

  beforeEach(async () => {
    const newItem = {
      id: '1',
      itemDescription: 'desc',
      itemType: QuantityTakeoffItemType.other,
      estimateId: '1',
    };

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
      quantityValueCleared$: EMPTY
    });
    spyOnAllFunctions(quantityTakeoffItemQuantitiesFacade);

    stateService = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      activeDrawingId$: EMPTY,
      currentAnnotation$: EMPTY,
      currentAnnotationLinkedQty$: EMPTY,
      loadAnnotationsForDrawing: jasmine.createSpy(),
      saveAnnotationGroups: jasmine.createSpy(),
      deleteAnnotationGroupsByQuantityTakeoffIds: jasmine.createSpy(),
    });

    let guidIndex = 0;
    spyOn(Guid, 'create').and.callFake(() => ({ toString: () => `new-guid-${++guidIndex}` } as Guid));

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffContainerComponent,
        MockComponent(TakeoffManagerOverviewComponent),
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [
        { provide: CanvasManager, useValue: canvasManager },
        { provide: QuantityTakeoffFacade, useValue: quantityTakeoffFacade },
        { provide: QuantityTakeoffItemQuantitiesFacade, useValue: quantityTakeoffItemQuantitiesFacade },
        { provide: StateService, useValue: stateService },
        { provide: SharedGraphicalTakeoffFeatureStateService, useValue: {} },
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

  describe('onCanvasCallback', () => {
    describe('endRunCallback', () => {
      it('should resolve quantity', () => {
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

        createComponent();
        const updateTakeoffWithAreaAnnotationSpy = spyOn(component, 'updateTakeoffWithAreaAnnotation');
        component.activeQuantity = { name: ColumnNames.perimeter, annotationType: QuantityAnnotationType.area };

        component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: annotationGroup });

        expect(updateTakeoffWithAreaAnnotationSpy).toHaveBeenCalledWith(annotationGroup);
        expect(stateService.saveAnnotationGroups).toHaveBeenCalledWith([
          { annotationGroup, crudOperation: CrudOperation.save, actionType: null },
        ]);
        expect(component.quantitiesResolvedWithAnnotation).toBeTruthy();
        expect(quantityTakeoffFacade.quantityResolved).toHaveBeenCalledWith(ColumnNames.perimeter);
      });
    });

    describe('cancelRunCallBack', () => {
      it('should reset quantity value when cancelling with incomplete annotation drawn', () => {
        const annotationGroupId = 'ag-id';

        createComponent();
        component.onCanvasCallback({
          name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
          data: { groupId: annotationGroupId, isExternal: true },
        });

        expect(quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId).toHaveBeenCalledWith(
          annotationGroupId
        );
      });

      it('should cancel quantity takeoff when cancelling by undo', () => {
        const annotationGroupId = 'ag-id';

        createComponent();
        component.isNewTakeoffInProgress = true;
        component.activeQuantityChanged = false;
        component.onCanvasCallback({
          name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
          data: { groupId: annotationGroupId, isExternal: false },
        });

        expect(quantityTakeoffFacade.cancelQuantityTakeoff).toHaveBeenCalled();
      });

      it('should cancel quantity takeoff when cancelling with escape key', () => {
        const annotationGroupId = 'ag-id';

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
    const toolsProvider = TestBed.inject(ToolsProvider);
    const expectedTakeoffTool = {
      ...toolsProvider.manualCountTakeoffAnnotation,
      tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'QTI Description' },
    };
    expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(expectedTakeoffTool, 'new-guid-1');
  }));

  it('should reset current takeoff when quantity takeoff has cancelled', () => {
    quantityTakeoffFacade.quantityTakeoffCancelled$ = of(<any>{ id: '1' });

    createComponent();
    fixture.detectChanges();

    expect(component.isNewTakeoffInProgress).toBeFalsy();
    expect(component.estimateLineItemId).toBeUndefined();
    expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
    expect(component.quantitiesResolvedWithAnnotation).toBeFalsy();
  });

  it('should reset current takeoff when quantity value is cleared', () => {
    quantityTakeoffItemQuantitiesFacade.quantityValueCleared$ = of({quantityName: "count"  });
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: 'count',
      annotationType: QuantityAnnotationType.count,
    });
    createComponent();
    fixture.detectChanges();

    const toolsProvider = TestBed.inject(ToolsProvider);
    const expectedTakeoffTool = {
      ...toolsProvider.manualCountTakeoffAnnotation,
      tool: { ...toolsProvider.manualCountTakeoffAnnotation.tool, itemDescription: 'desc' },
    };
    expect(canvasManager.setTakeoffTool).toHaveBeenCalledTimes(2);
  });

  it('should reset current takeoff when quantity takeoff has committed', () => {
    quantityTakeoffFacade.quantityTakeoffCommitted$ = of(<any>{ id: '1' });

    createComponent();
    fixture.detectChanges();

    expect(component.isNewTakeoffInProgress).toBeFalsy();
    expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
    expect(component.quantitiesResolvedWithAnnotation).toBeFalsy();
  });

  it('should update takeoff count value with current annotation quantities counted count value', () => {
    const quantity = { countedCount: 1 } as Quantities;
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: '1' });
    stateService.currentAnnotationLinkedQty$ = of(quantity);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: 'count',
      annotationType: QuantityAnnotationType.count,
    });

    createComponent();
    fixture.detectChanges();

    expect(quantityTakeoffFacade.updateQuantityTakeoffCount).toHaveBeenCalled();
  });

  it('should update takeoff width value with current annotation quantities counted count length', () => {
    const quantity = { countedLength: 1 } as Quantities;
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: '1' });
    stateService.currentAnnotationLinkedQty$ = of(quantity);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: ColumnNames.width,
      annotationType: QuantityAnnotationType.length,
    });

    createComponent();
    fixture.detectChanges();

    expect(quantityTakeoffFacade.updateQuantityTakeoffWidth).toHaveBeenCalledWith({
      quantityTakeoffId: 'new-guid-1',
      value: 1,
    });
  });

  it('should update takeoff height value with current annotation quantities counted count length', () => {
    const quantity = { countedLength: 1 } as Quantities;
    const stateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(<any>{ id: '1' });
    stateService.currentAnnotationLinkedQty$ = of(quantity);
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: ColumnNames.height,
      annotationType: QuantityAnnotationType.length,
    });

    createComponent();
    fixture.detectChanges();

    expect(quantityTakeoffFacade.updateQuantityTakeoffHeight).toHaveBeenCalledWith({
      quantityTakeoffId: 'new-guid-1',
      value: 1,
    });
  });

  it('should update takeoff perimeter value when annotation updated', () => {
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: ColumnNames.perimeter,
      annotationType: QuantityAnnotationType.area,
    });
    createComponent();
    fixture.detectChanges();

    const annotationGroup = {
      id: 'annotationgroup-id',
      annotations: [{ length: 12 }],
    } as LegacyAnnotationGroup;
    component.updateTakeoffWithAreaAnnotation(annotationGroup);

    expect(quantityTakeoffFacade.updateQuantityTakeoffPerimeter).toHaveBeenCalledWith({
      quantityTakeoffId: 'new-guid-1',
      value: 12,
      annotationId: annotationGroup.id,
    });
  });

  it('should update takeoff element surface area value when annotation updated', () => {
    quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ = of({
      name: ColumnNames.elementSurfaceArea,
      annotationType: QuantityAnnotationType.area,
    });
    createComponent();
    fixture.detectChanges();

    const annotationGroup = {
      id: 'annotationgroup-id',
      annotations: [{ area: 33 }],
    } as LegacyAnnotationGroup;
    component.updateTakeoffWithAreaAnnotation(annotationGroup);

    expect(quantityTakeoffFacade.updateQuantityTakeoffElementSurfaceArea).toHaveBeenCalledWith({
      quantityTakeoffId: 'new-guid-1',
      value: 33,
      annotationId: annotationGroup.id,
    });
  });

  it('should delete annotation group by quantity takeoff item id if the quantities are resolved with annotation', () => {
    const quantityTakeoffFacade = TestBed.inject(QuantityTakeoffFacade);
    quantityTakeoffFacade.quantityTakeoffStarted$ = of(<any>{ id: 'ei-1' });
    quantityTakeoffFacade.quantityTakeoffCancelled$ = of(<any>{ id: '1' });
    quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$ = of(<any>{
      count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
    });

    createComponent();
    component.quantitiesResolvedWithAnnotation = true;
    fixture.detectChanges();

    expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['1']);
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
