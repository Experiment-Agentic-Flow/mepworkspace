import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { TakeoffContainerComponent } from './takeoff-container.component';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitComponent, SplitAreaDirective } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TakeoffManagerOverviewComponent } from '../takeoff-manager-overview/takeoff-manager-overview.component';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { By } from '@angular/platform-browser';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { QuantityTakeoffFacade, QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

describe('TakeoffContainerComponent', () => {
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;

  const newItem = {
    id: '1',
    itemDescription: 'desc',
    itemType: 1,
    estimateId: '1'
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
    resetQuantityValueByAnnotationId: () => {},
  })

  const stateServiceStub = MockService(StateService, {
    selectedEstimateId$: EMPTY,
    activeDrawingId$: EMPTY,
    currentAnnotation$: EMPTY,
    currentAnnotationQuantities$: EMPTY, 
    createAnnotationGroup: () => {},
    resetCurrentTakeoff: () => {},
    loadAnnotationsForDrawing: (drawingId: string) => {},
  })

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
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be configured to load the component with the newly calculated canvas and bottom panel sizes based on the locally stored split size', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    spyOn(localStorageService, 'get').and.returnValue(50);
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.bottomPanelSplitSize).toBe(50);
    expect(component.defaultBottomPanelSplit).toBe(10);
    expect(component.defaultCanvasSplit).toBe(100);
  });

  it('should store the size of the bottom panel in local storage when dragging the slider', () => {
    const localStorageService = TestBed.inject(LocalStorageService);
    const localStorageSpy = spyOn(localStorageService, 'set');
    fixture.detectChanges();
    component.onDragEnd({ sizes: [35, 65] });
    expect(localStorageSpy).toHaveBeenCalledOnceWith(component.splitSizeStorageKey, 65);
  });

  it('should collapse bottom panel on side panel open', () => {
    component.onPanelOpenStateChange(true);
    expect(component.isSplitDisabled).toBeTrue();
    expect(component.isBottomPanelOpen).toBeFalse();
  });

  it('should expand bottom panel on side panel close', () => {
    component.onPanelOpenStateChange(false);
    expect(component.isSplitDisabled).toBeFalse();
    expect(component.isBottomPanelOpen).toBeTrue();
  });

  describe('Canvas cancel run', () => {
    let canvasPanel: MainGraphicalTakeoffComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      canvasPanel = fixture.debugElement
        .query(By.directive(MainGraphicalTakeoffComponent))
        .injector.get(MainGraphicalTakeoffComponent);
    });

    it('should cancel takeOff when the user has pressed the Escape key and the active run has segments', () => {
      const takeoffFacade = TestBed.inject(QuantityTakeoffFacade);
      spyOn(takeoffFacade, 'cancelQuantityTakeoff');
      component.isNewTakeoffInProgress = true;

      canvasPanel.canvasCallback.emit({
        name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
        data: { isExternal: undefined, groupId: 'group-id' },
      });

      expect(takeoffFacade.cancelQuantityTakeoff).toHaveBeenCalled();
    });
  });
});
