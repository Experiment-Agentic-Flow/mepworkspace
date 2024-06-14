import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffToolbarComponent } from '@hcworkspace/takeoff/estimate/ui';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { SplitWindowTakeoffComponent } from './split-window-takeoff.component';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { TakeoffContainerComponent } from '@hcworkspace/takeoff/estimate/feature';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { EMPTY, Subject, of } from 'rxjs';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';

describe('SplitWindowTakeoffComponent', () => {
  let component: SplitWindowTakeoffComponent;
  let fixture: ComponentFixture<SplitWindowTakeoffComponent>;

  let coreTakeoffFacade: CoreTakeoffFacade;
  let estimateTakeoffApi: EstimateTakeoffApi;
  let takeoffOrchestratorApi: TakeoffOrchestratorApi;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let stateService: PrimaryDrawingStateService;

  const takeoffFinishedSubject = new Subject<void>();
  const takeoffErrorSubject = new Subject<void>();

  beforeEach(async () => {
    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    spyOnAllFunctions(splitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.broadcastedSetIsPrimaryDrawingLoaded$ = new Subject<{
      isPrimaryDrawingLoaded: boolean;
    }>();
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new Subject<boolean>();

    stateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(stateService);
    stateService.selectedEstimateId$ = EMPTY;
    stateService.userId$ = EMPTY;
    stateService.currentAnnotationLinkedQty$ = EMPTY;
    stateService.isPrimaryDrawingDetachable$ = EMPTY;

    estimateTakeoffApi = MockService(EstimateTakeoffApi);
    estimateTakeoffApi.linkAnnotation$ = EMPTY;
    estimateTakeoffApi.toggleTakeoff$ = EMPTY;

    takeoffOrchestratorApi = MockService(TakeoffOrchestratorApi, {
      createTakeoffHubConnection() {},
      disconnectTakeoffHub() {},
    });
    spyOnAllFunctions(takeoffOrchestratorApi);

    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffStarted$: EMPTY,
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
      takeoffError$: takeoffErrorSubject.asObservable(),
    });
    spyOnAllFunctions(coreTakeoffFacade);

    await TestBed.configureTestingModule({
      declarations: [
        SplitWindowTakeoffComponent,
        MockComponent(TakeoffContainerComponent),
        MockComponent(TakeoffToolbarComponent),
        MockDirective(SpinnerDirective),
      ],
      imports: [RouterModule.forRoot([])],
      providers: [
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: PrimaryDrawingStateService, useValue: stateService },
        { provide: EstimateTakeoffApi, useValue: estimateTakeoffApi },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initial values', () => {
    it('should set hasGraphicalTakeoff on true for takeoff container', () => {
      let takeoffContainerComponent = fixture.debugElement
        .query(By.directive(TakeoffContainerComponent))
        .injector.get(TakeoffContainerComponent);
      expect(takeoffContainerComponent.hasGraphicalTakeoff).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should call createTakeoffHubConnection estimate id and user id', () => {
      stateService.selectedEstimateId$ = of('selectEstimateId');
      stateService.userId$ = of('userId');

      component.ngOnInit();

      expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledWith('selectEstimateId', 'userId');
    });

    it('should navigate to graphical takeoff when the primary window is not detached', () => {
      stateService.isPrimaryDrawingDetachable$ = of(true);
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(false);

      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');

      component.ngOnInit();

      expect(spy).toHaveBeenCalledWith(['graphical-takeoff']);
    });

    it('should not navigate to graphical takeoff when the primary window is already detached', () => {
      stateService.isPrimaryDrawingDetachable$ = of(true);
      splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(true);

      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');

      component.ngOnInit();

      expect(spy).not.toHaveBeenCalled();
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffCount with updated quantity when currentAnnotationLinkedQty emits', () => {
      const expectedCount = 1;
      const expectedLength = 2;
      const mockQuantity = {
        countedCount: expectedCount,
        countedLength: expectedLength,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(coreTakeoffFacade.updateTakeoffCount).toHaveBeenCalledOnceWith(expectedCount);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffCount with null when currentAnnotationLinkedQty emits without countedCount', () => {
      const expectedLength = 2;
      const mockQuantity = {
        countedLength: expectedLength,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(coreTakeoffFacade.updateTakeoffCount).toHaveBeenCalledOnceWith(null);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffLength with updated quantity when currentAnnotationLinkedQty emits', () => {
      const expectedCount = 1;
      const expectedLength = 2;
      const mockQuantity = {
        countedCount: expectedCount,
        countedLength: expectedLength,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(coreTakeoffFacade.updateTakeoffLength).toHaveBeenCalledOnceWith(expectedLength);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffLength with null when currentAnnotationLinkedQty emits without countedLenght', () => {
      const expectedCount = 1;
      const mockQuantity = {
        countedCount: expectedCount,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(coreTakeoffFacade.updateTakeoffLength).toHaveBeenCalledOnceWith(null);
    });

    [true, false].forEach((toggleTakeoff) => {
      it('should toggle Takeoff Bottom panel and Takeoff Toolbar when estimateTakeoffApi.toggleTakeoff$ emits', () => {
        const spyOnDisableToolbar = spyOn(component.isTakeoffToolbarDisabled$, 'next');
        const spyOnDisableBottomPanel = spyOn(component.isTakeoffBottomPanelDisabled$, 'next');
        estimateTakeoffApi.toggleTakeoff$ = of({ toggleTakeoff });

        component.ngOnInit();

        expect(spyOnDisableToolbar).toHaveBeenCalledOnceWith(toggleTakeoff);
        expect(spyOnDisableBottomPanel).toHaveBeenCalledOnceWith(toggleTakeoff);
      });
    });
  });

  describe('onSelectItemIdFromAuditTrail', () => {
    it('should call selectAnnotationByEstimateLineItemId method in order to select annotation corresponding to selected audit trail item', () => {
      const selectedLineItemId = 'test_id';

      component.onSelectItemIdFromAuditTrail(selectedLineItemId);

      expect(splitPrimaryDrawingFacade.selectAnnotationByEstimateLineItemId).toHaveBeenCalledOnceWith(
        selectedLineItemId
      );
    });
  });

  describe('ngOnDestroy', () => {
    it('should disconnect takeoff hub', () => {
      component.ngOnDestroy();

      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalled();
    });

    it('should call combine primary drawing', () => {
      component.ngOnDestroy();

      expect(splitPrimaryDrawingFacade.combinePrimaryDrawing).toHaveBeenCalled();
    });
  });

  describe('linkAnnotation', () => {
    it('should set isTakeoffToolbarDisabled on true when linkAnnotation$ emits', () => {
      const linkItem = {
        selectedLineItemId: 'selectedLineItemId',
        itemDescription: 'desc',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      };

      estimateTakeoffApi.linkAnnotation$ = of(linkItem);

      let emit = false;
      component.isTakeoffToolbarDisabled$.subscribe((isTakeoffToolbarDisabled) => {
        emit = isTakeoffToolbarDisabled;
      });
      component.ngOnInit();

      expect(emit).toBeTruthy();
    });

    it('should set isTakeoffBottomPanelDisabled on true when linkAnnotation$ emits', () => {
      const linkItem = {
        selectedLineItemId: 'selectedLineItemId',
        itemDescription: 'desc',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      };

      estimateTakeoffApi.linkAnnotation$ = of(linkItem);

      let emit = false;
      component.isTakeoffBottomPanelDisabled$.subscribe((isTakeoffBottomPanelDisabled) => {
        emit = isTakeoffBottomPanelDisabled;
      });
      component.ngOnInit();

      expect(emit).toBeTruthy();
    });
  });

  describe('isPrimaryDrawingDisabled', () => {
    [
      { mode: TakeoffMode.Add, isLinked: false, expectedPrimaryDrawingStatus: false },
      { mode: TakeoffMode.Edit, isLinked: false, expectedPrimaryDrawingStatus: true },
      { mode: TakeoffMode.Add, isLinked: true, expectedPrimaryDrawingStatus: true },
      { mode: TakeoffMode.Edit, isLinked: true, expectedPrimaryDrawingStatus: true },
    ].forEach((testCase) => {
      it('should dispatch splitPrimaryDrawingFacade.setIsPrimaryDrawingDisabled with correct values', () => {
        coreTakeoffFacade.takeoffStarted$ = of({ mode: testCase.mode, isLinked: testCase.isLinked } as ActiveTakeoff);

        component.ngOnInit();

        expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingDisabled).toHaveBeenCalledWith(
          testCase.expectedPrimaryDrawingStatus
        );
      });
    });

    [
      { mode: TakeoffMode.Add, isLinked: false, expectedPrimaryDrawingStatus: false },
      { mode: TakeoffMode.Edit, isLinked: false, expectedPrimaryDrawingStatus: true },
      { mode: TakeoffMode.Add, isLinked: true, expectedPrimaryDrawingStatus: true },
      { mode: TakeoffMode.Edit, isLinked: true, expectedPrimaryDrawingStatus: true },
    ].forEach((testCase) => {
      it('should toggle isTakeoffToolbarDisabled with correct value', () => {
        const spy = spyOn(component.isTakeoffToolbarDisabled$, 'next');
        coreTakeoffFacade.takeoffStarted$ = of({ mode: testCase.mode, isLinked: testCase.isLinked } as ActiveTakeoff);

        component.ngOnInit();

        expect(spy).toHaveBeenCalledOnceWith(testCase.expectedPrimaryDrawingStatus);
      });
    });
  });

  describe('broadcastedSetIsPrimaryDrawingLoaded$', () => {
    [true, false].forEach((testCase) => {
      it('should set isPrimaryDrawingLoaded based on the action payload', () => {
        component.isPrimaryDrawingLoaded = !testCase;

        (
          splitPrimaryDrawingFacade.broadcastedSetIsPrimaryDrawingLoaded$ as Subject<{
            isPrimaryDrawingLoaded: boolean;
          }>
        ).next({ isPrimaryDrawingLoaded: testCase });

        expect(component.isPrimaryDrawingLoaded).toEqual(testCase);
      });
    });

    it('should show the spinner when isPrimaryDrawingLoaded is false', () => {
      component.isPrimaryDrawingLoaded = true;

      (
        splitPrimaryDrawingFacade.broadcastedSetIsPrimaryDrawingLoaded$ as Subject<{ isPrimaryDrawingLoaded: boolean }>
      ).next({ isPrimaryDrawingLoaded: false });

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });
  });

  describe('takeoffFinished$', () => {
    it('should dispatch a setIsPrimaryDrawingDisabled action with false on takeoff finished', () => {
      takeoffFinishedSubject.next();

      expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingDisabled).toHaveBeenCalledWith(false);
    });

    it('should toggle isTakeoffToolbarDisabled with false on takeoffFinished emit', () => {
      const spy = spyOn(component.isTakeoffToolbarDisabled$, 'next');

      takeoffFinishedSubject.next();

      expect(spy).toHaveBeenCalledOnceWith(false);
    });
  });

  describe('takeoffError$', () => {
    it('should dispatch a setIsPrimaryDrawingDisabled action with false on takeoff error', () => {
      takeoffErrorSubject.next();

      expect(splitPrimaryDrawingFacade.setIsPrimaryDrawingDisabled).toHaveBeenCalledWith(false);
    });

    it('should toggle isTakeoffToolbarDisabled with false on takeoffError emit', () => {
      const spy = spyOn(component.isTakeoffToolbarDisabled$, 'next');

      takeoffErrorSubject.next();

      expect(spy).toHaveBeenCalledOnceWith(false);
    });
  });

  describe('onTakeoffToolbarMenuClicked', () => {
    [
      TakeoffBottomPanelType.Assemblies,
      TakeoffBottomPanelType.AuditTrail,
      TakeoffBottomPanelType.CustomItem,
      TakeoffBottomPanelType.EstimateAssemblies,
      TakeoffBottomPanelType.Favorites,
      TakeoffBottomPanelType.HVAC,
      TakeoffBottomPanelType.Library,
      TakeoffBottomPanelType.Recommended,
    ].forEach((testCase) => {
      it(`should set the ${testCase} bottom panel`, () => {
        component.activeBottomPanel = undefined;

        component.onTakeoffToolbarMenuClicked(testCase);

        expect(component.activeBottomPanel).toBe(testCase);
      });
    });
  });
});
