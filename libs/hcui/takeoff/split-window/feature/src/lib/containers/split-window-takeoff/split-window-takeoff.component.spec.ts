import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

import { TakeoffToolbarComponent } from '@hcworkspace/takeoff/estimate/ui';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';

import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { SplitWindowDrawingFacade, SplitWindowTakeoffFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { CustomItemsTakeoffApi } from '@hcworkspace/takeoff/custom-items/api';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import {
  AdaptiveLayoutTakeoffContainerComponent,
  TakeoffContainerComponent,
  TakeoffReplaceItemComponent,
} from '@hcworkspace/takeoff/estimate/feature';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { EMPTY, of, Subject } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitWindowTakeoffComponent } from './split-window-takeoff.component';

describe('SplitWindowTakeoffComponent', () => {
  let component: SplitWindowTakeoffComponent;
  let fixture: ComponentFixture<SplitWindowTakeoffComponent>;

  let coreTakeoffFacade: CoreTakeoffFacade;
  let estimateTakeoffApi: EstimateTakeoffApi;
  let takeoffOrchestratorApi: TakeoffOrchestratorApi;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let splitWindowTakeoffFacade: SplitWindowTakeoffFacade;
  let isScaleChangeInProgressSignal: WritableSignal<boolean>;
  let stateService: PrimaryDrawingStateService;
  let authenticateApi: AuthenticateApi;
  let customItemsTakeoffApi: CustomItemsTakeoffApi;
  const takeoffFinishedSubject = new Subject<void>();
  const takeoffErrorSubject = new Subject<void>();

  beforeEach(async () => {
    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    spyOnAllFunctions(splitWindowDrawingFacade);
    splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ = new Subject<{
      isWindowDrawingLoaded: boolean;
    }>();
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new Subject<boolean>();

    isScaleChangeInProgressSignal = signal(false);

    splitWindowTakeoffFacade = MockService(SplitWindowTakeoffFacade, {
      isScaleChangeInProgress: isScaleChangeInProgressSignal,
    });

    stateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(stateService);
    stateService.selectedEstimateId$ = EMPTY;

    authenticateApi = MockService(AuthenticateApi);
    spyOnAllFunctions(authenticateApi);
    authenticateApi.userId$ = EMPTY;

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
      linkedMeasureCommitRequested$: EMPTY,
      takeoffContext$: EMPTY,
    });
    spyOnAllFunctions(coreTakeoffFacade);

    customItemsTakeoffApi = MockService(CustomItemsTakeoffApi, {
      loadCustomItems: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [
        SplitWindowTakeoffComponent,
        MockComponent(TakeoffContainerComponent),
        MockComponent(TakeoffToolbarComponent),
        MockComponent(AdaptiveLayoutTakeoffContainerComponent),
        MockComponent(TakeoffReplaceItemComponent),
        MockDirective(SpinnerDirective),
      ],
      imports: [RouterModule.forRoot([])],
      providers: [
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: SplitWindowTakeoffFacade, useValue: splitWindowTakeoffFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: PrimaryDrawingStateService, useValue: stateService },
        { provide: EstimateTakeoffApi, useValue: estimateTakeoffApi },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: CustomItemsTakeoffApi, useValue: customItemsTakeoffApi },
        provideZoneChangeDetection(),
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
        .query(By.directive(AdaptiveLayoutTakeoffContainerComponent))
        .injector.get(AdaptiveLayoutTakeoffContainerComponent);
      expect(takeoffContainerComponent.hasGraphicalTakeoff).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should call createTakeoffHubConnection estimate id and user id', () => {
      stateService.selectedEstimateId$ = of('selectEstimateId');
      authenticateApi.userId$ = of('userId');

      const fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      const transactionId = fixture.componentInstance['transactionId'];
      fixture.detectChanges();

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
      stateService.selectedEstimateId$ = of('selectEstimateId');
      authenticateApi.userId$ = of('userId');

      const fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      const transactionId = fixture.componentInstance['transactionId'];
      fixture.detectChanges();

      fixture.componentInstance.ngOnDestroy();

      expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalledWith(
        'selectEstimateId',
        'userId',
        transactionId
      );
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
      (
        splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ as Subject<{
          isWindowDrawingLoaded: boolean;
        }>
      ).next({ isWindowDrawingLoaded: true });
      isScaleChangeInProgressSignal.set(true);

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
      TakeoffContainerType.Assemblies,
      TakeoffContainerType.AuditTrail,
      TakeoffContainerType.CustomItem,
      TakeoffContainerType.EstimateAssemblies,
      TakeoffContainerType.Favorites,
      TakeoffContainerType.HVAC,
      TakeoffContainerType.Library,
      TakeoffContainerType.Recommended,
    ].forEach((testCase) => {
      it(`should set the ${testCase} container`, () => {
        component.activeContainer = undefined;

        component.onTakeoffToolbarMenuClicked(testCase);

        expect(component.activeContainer).toBe(testCase);
      });
    });
  });

  describe('linkedMeasureCommitRequested$', () => {
    const linkedMeasureCommitRequestedSubject = new Subject<void>();
    const activeTakeoffSubject = new Subject<ActiveTakeoff>();

    beforeEach(() => {
      coreTakeoffFacade.linkedMeasureCommitRequested$ = linkedMeasureCommitRequestedSubject.asObservable();
      coreTakeoffFacade.activeTakeoff$ = activeTakeoffSubject.asObservable();
    });

    it('should call commitGraphicalTakeoff when in Add mode', () => {
      component.ngOnInit();
      activeTakeoffSubject.next({ isLinked: true, mode: TakeoffMode.Add } as ActiveTakeoff);
      linkedMeasureCommitRequestedSubject.next();

      expect(splitWindowDrawingFacade.commitGraphicalTakeoff).toHaveBeenCalled();
    });

    it('should NOT call commitGraphicalTakeoff when in Edit mode', () => {
      component.ngOnInit();
      activeTakeoffSubject.next({ isLinked: true, mode: TakeoffMode.Edit } as ActiveTakeoff);
      linkedMeasureCommitRequestedSubject.next();

      expect(splitWindowDrawingFacade.commitGraphicalTakeoff).not.toHaveBeenCalled();
    });
  });

  describe('takeoffContext$ constructor subscription', () => {
    it('should gray out canvas when isTwoStageCommit and isLinkedMeasureCommitted is true', () => {
      const takeoffContextSubject = new Subject<{ isTwoStageCommit: boolean; isLinkedMeasureCommitted: boolean }>();
      coreTakeoffFacade.takeoffContext$ = takeoffContextSubject.asObservable();

      const localFixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      localFixture.detectChanges();

      takeoffContextSubject.next({ isTwoStageCommit: true, isLinkedMeasureCommitted: true });

      expect(splitWindowDrawingFacade.setIsWindowDrawingDisabled).toHaveBeenCalledWith(true);
    });

    it('should un-gray canvas when isTwoStageCommit and isLinkedMeasureCommitted is false', () => {
      const takeoffContextSubject = new Subject<{ isTwoStageCommit: boolean; isLinkedMeasureCommitted: boolean }>();
      coreTakeoffFacade.takeoffContext$ = takeoffContextSubject.asObservable();

      const localFixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      localFixture.detectChanges();

      takeoffContextSubject.next({ isTwoStageCommit: true, isLinkedMeasureCommitted: false });

      expect(splitWindowDrawingFacade.setIsWindowDrawingDisabled).toHaveBeenCalledWith(false);
    });

    it('should not call setIsWindowDrawingDisabled when isTwoStageCommit is false', () => {
      const takeoffContextSubject = new Subject<{ isTwoStageCommit: boolean; isLinkedMeasureCommitted: boolean }>();
      coreTakeoffFacade.takeoffContext$ = takeoffContextSubject.asObservable();

      // Reset the spy call count
      (splitWindowDrawingFacade.setIsWindowDrawingDisabled as jest.Mock).mockClear();

      const localFixture = TestBed.createComponent(SplitWindowTakeoffComponent);
      localFixture.detectChanges();

      takeoffContextSubject.next({ isTwoStageCommit: false, isLinkedMeasureCommitted: true });

      expect(splitWindowDrawingFacade.setIsWindowDrawingDisabled).not.toHaveBeenCalled();
    });
  });

  describe('onReplacementSuccess', () => {
    it('should call loadCustomItems on CustomItemsTakeoffApi when onReplacementSuccess is called', () => {
      // Act
      component.onReplacementSuccess();

      // Assert
      expect(customItemsTakeoffApi.loadCustomItems).toHaveBeenCalledTimes(1);
    });
  });
});
