import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  OriginType,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffManagerOverviewComponent } from '../takeoff-manager-overview/quantity-takeoff-manager-overview.component';
import { TakeoffContainerComponent } from './quantity-takeoff-container.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';

describe('TakeoffContainerComponent', () => {
  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let quantityTakeoffFacade: QuantityTakeoffFacade;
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

    autocountFacade = MockService(AutocountFacade, {
      activeContextRequiresCanvas$: of(false),
    });
    spyOnAllFunctions(autocountFacade);

    quantityTakeoffFacade = MockService(QuantityTakeoffFacade, {
      quantityTakeoffCancelled$: EMPTY,
      quantityTakeoffItem$: of(newItem),
      quantityTakeoffPanelOpened$: of(false),
    });
    spyOnAllFunctions(quantityTakeoffFacade);

    stateService = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      activeDrawingId$: EMPTY,
      loadAnnotationsForDrawing: jest.fn(),
    });
    spyOnAllFunctions(stateService);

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
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: QuantityTakeoffFacade, useValue: quantityTakeoffFacade },
        { provide: StateService, useValue: stateService },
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
