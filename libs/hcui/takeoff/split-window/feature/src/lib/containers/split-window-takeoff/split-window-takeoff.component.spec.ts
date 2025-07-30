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

import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import {
  AdaptiveLayoutTakeoffContainerComponent,
  TakeoffContainerComponent,
  TakeoffToolbarItemsService,
} from '@hcworkspace/takeoff/estimate/feature';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { EMPTY, Subject, of } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitWindowTakeoffComponent } from './split-window-takeoff.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';

describe('SplitWindowTakeoffComponent', () => {
  let component: SplitWindowTakeoffComponent;
  let fixture: ComponentFixture<SplitWindowTakeoffComponent>;
  let takeoffToolbarItemsServiceMock: Partial<TakeoffToolbarItemsService>;

  let coreTakeoffFacade: CoreTakeoffFacade;
  let estimateTakeoffApi: EstimateTakeoffApi;
  let featureFlagsApi: FeatureFlagsApi;
  let takeoffOrchestratorApi: TakeoffOrchestratorApi;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let stateService: PrimaryDrawingStateService;
  let authenticateApi: AuthenticateApi;
  const takeoffFinishedSubject = new Subject<void>();
  const takeoffErrorSubject = new Subject<void>();

  beforeEach(async () => {
    takeoffToolbarItemsServiceMock = {
      showHvacTakeoff: signal(true),
      showAssembliesTakeoff: signal(false),
      showEstimateAssembliesTakeoff: signal(true),
      showRecommendedTakeoff: signal(false),
      designationsEnabled: signal(true),
    };
    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    spyOnAllFunctions(splitWindowDrawingFacade);
    splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ = new Subject<{
      isWindowDrawingLoaded: boolean;
    }>();
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new Subject<boolean>();

    stateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(stateService);
    stateService.selectedEstimateId$ = EMPTY;
    stateService.currentAnnotationLinkedQty$ = EMPTY;

    authenticateApi = MockService(AuthenticateApi);
    spyOnAllFunctions(authenticateApi);
    authenticateApi.userId$ = EMPTY;

    estimateTakeoffApi = MockService(EstimateTakeoffApi);
    estimateTakeoffApi.linkAnnotation$ = EMPTY;
    estimateTakeoffApi.toggleTakeoff$ = EMPTY;

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(true),
    });

    takeoffOrchestratorApi = MockService(TakeoffOrchestratorApi, {
      createTakeoffHubConnection() {},
      disconnectTakeoffHub() {},
      isChangeScaleInProgress$: of(false),
    });
    spyOnAllFunctions(takeoffOrchestratorApi);

    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffStarted$: EMPTY,
      takeoffFinished$: takeoffFinishedSubject.asObservable(),
      takeoffError$: takeoffErrorSubject.asObservable(),
      panelCommitted$: EMPTY,
    });
    spyOnAllFunctions(coreTakeoffFacade);

    await TestBed.configureTestingModule({
      declarations: [
        SplitWindowTakeoffComponent,
        MockComponent(TakeoffContainerComponent),
        MockComponent(TakeoffToolbarComponent),
        MockComponent(AdaptiveLayoutTakeoffContainerComponent),
        MockDirective(SpinnerDirective),
      ],
      imports: [RouterModule.forRoot([])],
      providers: [
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: PrimaryDrawingStateService, useValue: stateService },
        { provide: EstimateTakeoffApi, useValue: estimateTakeoffApi },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('TakeoffToolbarItemsService properties', () => {
    it('should return showHvacTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showHvacTakeoff).toBe(true);
    });

    it('should return showAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showAssembliesTakeoff).toBe(false);
    });

    it('should return showEstimateAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showEstimateAssembliesTakeoff).toBe(true);
    });

    it('should return showRecommendedTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showRecommendedTakeoff).toBe(false);
    });
    it('should return designationsEnabled with correct value from takeoffToolbarItemsService ', () => {
      expect(component.designationsEnabled).toBe(true);
    });
  });
  describe('Initial values', () => {
    it('should set hasGraphicalTakeoff on true for takeoff container', () => {
      let takeoffContainerComponent = fixture.debugElement
        .query(By.directive(AdaptiveLayoutTakeoffContainerComponent))
        .injector.get(AdaptiveLayoutTakeoffContainerComponent);
      expect(takeoffContainerComponent.hasGraphicalTakeoff).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should call createTakeoffHubConnection estimate id and user id', () => {
      stateService.selectedEstimateId$ = of('selectEstimateId');
      authenticateApi.userId$ = of('userId');
      const transactionId = 'transactionId';

      const fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      fixture.componentInstance['transactionId'] = transactionId;
      fixture.detectChanges();

      component.ngOnInit();

      expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledWith(
        'selectEstimateId',
        'userId',
        transactionId
      );
    });

    it('should navigate to graphical takeoff when the primary window is not detached', () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(false);

      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate');

      component.ngOnInit();

      expect(spy).toHaveBeenCalledWith(['graphical-takeoff']);
    });

    it('should not navigate to graphical takeoff when the primary window is already detached', () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(true);

      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate');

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

      expect(coreTakeoffFacade.updateTakeoffCount).toHaveBeenCalledWith(expectedCount);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffCount with null when currentAnnotationLinkedQty emits without countedCount', () => {
      const expectedLength = 2;
      const mockQuantity = {
        countedLength: expectedLength,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(coreTakeoffFacade.updateTakeoffCount).toHaveBeenCalledWith(null);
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

      expect(coreTakeoffFacade.updateTakeoffLength).toHaveBeenCalledWith(expectedLength);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffLength with null when currentAnnotationLinkedQty emits without countedLenght', () => {
      const expectedCount = 1;
      const mockQuantity = {
        countedCount: expectedCount,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(coreTakeoffFacade.updateTakeoffLength).toHaveBeenCalledWith(null);
    });

    [true, false].forEach((toggleTakeoff) => {
      it('should toggle Takeoff Bottom panel and Takeoff Toolbar when estimateTakeoffApi.toggleTakeoff$ emits', () => {
        const spyOnDisableToolbar = jest.spyOn(component.isTakeoffToolbarDisabled$, 'next');
        const spyOnDisableBottomPanel = jest.spyOn(component.isTakeoffBottomPanelDisabled$, 'next');
        estimateTakeoffApi.toggleTakeoff$ = of({ toggleTakeoff });

        component.ngOnInit();

        expect(spyOnDisableToolbar).toHaveBeenCalledWith(toggleTakeoff);
        expect(spyOnDisableBottomPanel).toHaveBeenCalledWith(toggleTakeoff);
      });
    });
  });

  describe('onSelectItemIdFromAuditTrail', () => {
    it('should call selectAnnotationByEstimateLineItemId method in order to select annotation corresponding to selected audit trail item', () => {
      const selectedLineItemId = 'test_id';

      component.onSelectItemIdFromAuditTrail(selectedLineItemId);

      expect(splitWindowDrawingFacade.selectAnnotationByEstimateLineItemId).toHaveBeenCalledWith(selectedLineItemId);
    });
  });

  describe('ngOnDestroy', () => {
    it('should disconnect takeoff hub', () => {
      component.ngOnDestroy();

      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalled();
    });

    it('should call combine primary drawing', () => {
      component.ngOnDestroy();

      expect(splitWindowDrawingFacade.combineWindowDrawing).toHaveBeenCalled();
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

  describe('isWindowDrawingDisabled', () => {
    [
      { mode: TakeoffMode.Add, isLinked: false, expectedWindowDrawingStatus: false },
      { mode: TakeoffMode.Edit, isLinked: false, expectedWindowDrawingStatus: true },
      { mode: TakeoffMode.Add, isLinked: true, expectedWindowDrawingStatus: true },
      { mode: TakeoffMode.Edit, isLinked: true, expectedWindowDrawingStatus: true },
    ].forEach((testCase) => {
      it('should dispatch splitWindowDrawingFacade.setIsWindowDrawingDisabled with correct values', () => {
        coreTakeoffFacade.takeoffStarted$ = of({ mode: testCase.mode, isLinked: testCase.isLinked } as ActiveTakeoff);

        component.ngOnInit();

        expect(splitWindowDrawingFacade.setIsWindowDrawingDisabled).toHaveBeenCalledWith(
          testCase.expectedWindowDrawingStatus
        );
        expect(coreTakeoffFacade.setGraphicalTakeoff).toHaveBeenCalledWith(true);
      });
    });

    [
      { mode: TakeoffMode.Add, isLinked: false, expectedWindowDrawingStatus: false },
      { mode: TakeoffMode.Edit, isLinked: false, expectedWindowDrawingStatus: true },
      { mode: TakeoffMode.Add, isLinked: true, expectedWindowDrawingStatus: true },
      { mode: TakeoffMode.Edit, isLinked: true, expectedWindowDrawingStatus: true },
    ].forEach((testCase) => {
      it('should toggle isTakeoffToolbarDisabled with correct value', () => {
        const spy = jest.spyOn(component.isTakeoffToolbarDisabled$, 'next');
        coreTakeoffFacade.takeoffStarted$ = of({ mode: testCase.mode, isLinked: testCase.isLinked } as ActiveTakeoff);

        component.ngOnInit();

        expect(spy).toHaveBeenCalledWith(testCase.expectedWindowDrawingStatus);
      });
    });
  });

  describe('isSpinnerVisible', () => {
    it('should show spinner when drawing is not loaded', () => {
      (
        splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ as Subject<{
          isWindowDrawingLoaded: boolean;
        }>
      ).next({ isWindowDrawingLoaded: false });
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });

    it('should hide spinner when drawing is loaded', () => {
      (
        splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ as Subject<{
          isWindowDrawingLoaded: boolean;
        }>
      ).next({ isWindowDrawingLoaded: true });
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(false);
    });

    it('should show spinner when scale change is in progress', () => {
      takeoffOrchestratorApi.isChangeScaleInProgress$ = of(true);
      fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
    });
  });

  describe('takeoffFinished$', () => {
    it('should dispatch a setIsWindowDrawingDisabled action with false on takeoff finished', () => {
      takeoffFinishedSubject.next();

      expect(splitWindowDrawingFacade.setIsWindowDrawingDisabled).toHaveBeenCalledWith(false);
    });

    it('should toggle isTakeoffToolbarDisabled with false on takeoffFinished emit', () => {
      const spy = jest.spyOn(component.isTakeoffToolbarDisabled$, 'next');

      takeoffFinishedSubject.next();

      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('takeoffError$', () => {
    it('should dispatch a setIsWindowDrawingDisabled action with false on takeoff error', () => {
      takeoffErrorSubject.next();

      expect(splitWindowDrawingFacade.setIsWindowDrawingDisabled).toHaveBeenCalledWith(false);
    });

    it('should toggle isTakeoffToolbarDisabled with false on takeoffError emit', () => {
      const spy = jest.spyOn(component.isTakeoffToolbarDisabled$, 'next');

      takeoffErrorSubject.next();

      expect(spy).toHaveBeenCalledWith(false);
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

   describe('panelCommitted$', () => {
     const panelCommittedSubject = new Subject<void>();
     const activeTakeoffSubject = new Subject<ActiveTakeoff>();

     beforeEach(() => {
       coreTakeoffFacade.panelCommitted$ = panelCommittedSubject.asObservable();
       coreTakeoffFacade.activeTakeoff$ = activeTakeoffSubject.asObservable();
     });

     it('should call endRunThroughCanvasManager when takeoff is linked and in Add mode', () => {
       component.ngOnInit();
       activeTakeoffSubject.next({ isLinked: true, mode: TakeoffMode.Add } as ActiveTakeoff);
       panelCommittedSubject.next();

       expect(splitWindowDrawingFacade.endRunThroughCanvasManager).toHaveBeenCalled();
       expect(coreTakeoffFacade.commitTakeoff).not.toHaveBeenCalled();
     });

     it('should call commitTakeoff when takeoff is not linked and in Add mode', () => {
       component.ngOnInit();
       activeTakeoffSubject.next({ isLinked: false, mode: TakeoffMode.Add } as ActiveTakeoff);
       panelCommittedSubject.next();

       expect(splitWindowDrawingFacade.endRunThroughCanvasManager).not.toHaveBeenCalled();
       expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalled();
     });

     it('should call commitTakeoff when takeoff is linked but in Edit mode', () => {
       component.ngOnInit();
       activeTakeoffSubject.next({ isLinked: true, mode: TakeoffMode.Edit } as ActiveTakeoff);
       panelCommittedSubject.next();

       expect(splitWindowDrawingFacade.endRunThroughCanvasManager).not.toHaveBeenCalled();
       expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalled();
     });

     it('should call commitTakeoff when takeoff is not linked and in Edit mode', () => {
       component.ngOnInit();
       activeTakeoffSubject.next({ isLinked: false, mode: TakeoffMode.Edit } as ActiveTakeoff);
       panelCommittedSubject.next();

       expect(splitWindowDrawingFacade.endRunThroughCanvasManager).not.toHaveBeenCalled();
       expect(coreTakeoffFacade.commitTakeoff).toHaveBeenCalled();
     });
   });
});
