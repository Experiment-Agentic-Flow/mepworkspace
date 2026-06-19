import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/closeout/tokens';
import { BidBreakdown, BidBreakdownDefinition, CalculationStatus } from '@hcworkspace/hcui/bid-breakdowns/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownEffects, ngrxSignalr } from './bid-breakdown.effects';
import { BidBreakdownFacade } from './bid-breakdown.facade';

// Default stub for switchMapHubToAction: returns a fresh Observable each call
// to avoid the NgRx createEffect 'Cannot redefine property' error that occurs
// when the EMPTY singleton is reused across tests.
const emptyHubStub = () => new Observable<never>();

describe('BidBreakdownEffects', () => {
  let actions$: Observable<Action>;
  let bidBreakdownService: BidBreakdownService;
  let estimatesApi: EstimatesApi;
  let bidBreakdownFacade: BidBreakdownFacade;
  let toastService: ToastService;
  let translocoService: TranslocoService;

  const mockBidBreakdownDefinitions: BidBreakdownDefinition[] = [
    {
      id: '1',
      estimateId: 'est-1',
      name: 'System',
      groupedBy: ['System'],
      roundTotal: 10,
      autoAllocationMethod: 'Labour',
    },
  ];

  const hubConfig = {
    hubName: 'BidBreakdownCalculationHub',
    url: 'http://closeout.service/bidBreakdownCalculationHub',
  };

  beforeEach(() => {
    bidBreakdownService = MockService(BidBreakdownService, {
      getBidBreakdownDefinitions: jest.fn(),
      getBidBreakdowns: jest.fn(),
      getCalculationStatus: jest.fn(),
      forceCalculation: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: jest.fn(() => 'estimate-123'),
    });

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: signal<BidBreakdownDefinition | null>(null),
    });

    toastService = MockService(ToastService, {
      error: jest.fn(),
    });

    translocoService = MockService(TranslocoService, {
      translate: jest.fn(() => 'Bid breakdown calculation failed.'),
    });

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownEffects,
        provideMockActions(() => actions$),
        { provide: BidBreakdownService, useValue: bidBreakdownService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
        { provide: ToastService, useValue: toastService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE, useValue: hubConfig },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    // Re-apply the default stub so the spy is active for the next test's getEffects().
    // jest.clearAllMocks resets mockReturnValue but keeps the spy wrapper intact,
    // which avoids the NgRx 'Cannot redefine property' error from calling spyOn again.
    (ngrxSignalr.switchMapHubToAction as jest.Mock).mockReturnValue(emptyHubStub as any);
  });

  // Spy set once at describe-scope to avoid the NgRx createEffect property-sealing
  // 'Cannot redefine property' issue when jest.spyOn is called multiple times.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  beforeAll(() => {
    jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockReturnValue(emptyHubStub as any);
  });

  // Helper to obtain the effects singleton from the current TestBed context.
  const getEffects = () => TestBed.inject(BidBreakdownEffects);

  describe('getCalculationStatus$', () => {
    it('should dispatch getCalculationStatusSuccess on success', (done) => {
      // Arrange
      const mockStatus: CalculationStatus = { estimateId: 'est-1', currentState: 'Completed' };
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.getCalculationStatus());
      jest.spyOn(bidBreakdownService, 'getCalculationStatus').mockReturnValue(of(mockStatus));

      // Act
      subject.getCalculationStatus$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.getCalculationStatusSuccess({ status: mockStatus }));
        done();
      });
    });

    it('should dispatch getCalculationStatusFailed on failure', (done) => {
      // Arrange
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.getCalculationStatus());
      jest.spyOn(bidBreakdownService, 'getCalculationStatus').mockReturnValue(throwError(() => new Error('error')));

      // Act
      subject.getCalculationStatus$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.getCalculationStatusFailed());
        done();
      });
    });
  });

  describe('triggerForceCalculationOnWaiting$', () => {
    it('should dispatch forceCalculationSuccess when status is Waiting', (done) => {
      // Arrange
      const waitingStatus: CalculationStatus = { estimateId: 'est-1', currentState: 'Waiting' };
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.getCalculationStatusSuccess({ status: waitingStatus }));
      jest.spyOn(bidBreakdownService, 'forceCalculation').mockReturnValue(of([]));

      // Act
      subject.triggerForceCalculationOnWaiting$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.forceCalculationSuccess());
        done();
      });
    });

    it('should dispatch forceCalculationFailed when forceCalculation throws', (done) => {
      // Arrange
      const waitingStatus: CalculationStatus = { estimateId: 'est-1', currentState: 'Waiting' };
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.getCalculationStatusSuccess({ status: waitingStatus }));
      jest.spyOn(bidBreakdownService, 'forceCalculation').mockReturnValue(throwError(() => new Error('error')));

      // Act
      subject.triggerForceCalculationOnWaiting$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.forceCalculationFailed());
        done();
      });
    });

    it('should not dispatch when status is not Waiting', () => {
      // Arrange
      const completedStatus: CalculationStatus = { estimateId: 'est-1', currentState: 'Completed' };
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.getCalculationStatusSuccess({ status: completedStatus }));
      const emits: Action[] = [];

      // Act
      subject.triggerForceCalculationOnWaiting$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });
  });

  describe('loadBidBreakdownDefinitions$', () => {
    it('should dispatch bidBreakdownDefinitionsLoaded when service succeeds', (done) => {
      // Arrange
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.loadBidBreakdownDefinitions());
      jest.spyOn(bidBreakdownService, 'getBidBreakdownDefinitions').mockReturnValue(of(mockBidBreakdownDefinitions));

      // Act
      subject.loadBidBreakdownDefinitions$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          BidBreakdownActions.bidBreakdownDefinitionsLoaded({ bidBreakdownDefinitions: mockBidBreakdownDefinitions })
        );
        done();
      });
    });

    it('should dispatch bidBreakdownDefinitionsLoadError when service fails', (done) => {
      // Arrange
      const subject = getEffects();

      const error = { message: 'Network error' };
      actions$ = of(BidBreakdownActions.loadBidBreakdownDefinitions());
      jest.spyOn(bidBreakdownService, 'getBidBreakdownDefinitions').mockReturnValue(throwError(() => error));

      // Act
      subject.loadBidBreakdownDefinitions$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.bidBreakdownDefinitionsLoadError({ error }));
        done();
      });
    });
  });

  describe('loadBidBreakdowns$', () => {
    it('should dispatch bidBreakdownsLoaded when service succeeds', (done) => {
      // Arrange
      const subject = getEffects();

      const bidBreakdownDefinitionId = 'def-1';
      const mockBidBreakdowns: BidBreakdown[] = [{ id: 'bd-1', description: 'Test Breakdown' }];
      actions$ = of(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(of(mockBidBreakdowns));

      // Act
      subject.loadBidBreakdowns$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns }));
        done();
      });
    });

    it('should dispatch bidBreakdownsLoadError when service fails', (done) => {
      // Arrange
      const subject = getEffects();

      const error = { message: 'Network error' };
      const bidBreakdownDefinitionId = 'def-1';
      actions$ = of(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(throwError(() => error));

      // Act
      subject.loadBidBreakdowns$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoadError({ error }));
        done();
      });
    });
  });

  describe('createHubWhenPending$', () => {
    it('should dispatch createBidBreakdownCalculationHub when status is Waiting', (done) => {
      // Arrange
      const subject = getEffects();
      const status: CalculationStatus = { estimateId: 'est-1', currentState: 'Waiting' };
      actions$ = of(BidBreakdownActions.getCalculationStatusSuccess({ status }));

      // Act
      subject.createHubWhenPending$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.createBidBreakdownCalculationHub());
        done();
      });
    });

    it('should not dispatch when status is terminal', () => {
      // Arrange
      const subject = getEffects();
      const status: CalculationStatus = { estimateId: 'est-1', currentState: 'CompletedCalculation' };
      actions$ = of(BidBreakdownActions.getCalculationStatusSuccess({ status }));
      const emits: Action[] = [];

      // Act
      subject.createHubWhenPending$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });
  });

  describe('createBidBreakdownCalculationHub$', () => {
    it('should dispatch createSignalRHub with configured bid breakdown hub', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.createBidBreakdownCalculationHub());

      // Act
      subject.createBidBreakdownCalculationHub$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          ngrxSignalr.createSignalRHub({
            url: `${hubConfig.url}?estimateId=estimate-123`,
            hubName: hubConfig.hubName,
            automaticReconnect: true,
          })
        );
        done();
      });
    });
  });

  describe('listenToBidBreakdownCalculationEvents$', () => {
    it('should dispatch completed event and startSignalRHub when completed event arrives', (done) => {
      // Arrange
      const payload = { estimateId: 'est-1', applicationId: 'app-1', customerId: 'customer-1' };
      const hub = {
        on: jest.fn((eventName: string) => (eventName === 'BidBreakdownCalculationCompleted' ? of(payload) : EMPTY)),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub } as { hub: ISignalRHub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return { type: 'fake-startSignalRHub', hub: _hub } as Action;
      }) as any);

      const subject = getEffects();
      actions$ = of(signalrHubUnstarted(hubConfig));

      const emits: Action[] = [];

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => {
        emits.push(action);
        if (emits.length === 2) {
          // Assert
          expect(emits).toContainEqual(BidBreakdownActions.bidBreakdownCalculationCompleted(payload));
          expect(emits).toContainEqual({ type: 'fake-startSignalRHub', hub });
          done();
        }
      });
    });

    it('should dispatch failed event when failed event arrives', (done) => {
      // Arrange
      const payload = { estimateId: 'est-1', applicationId: 'app-1', customerId: 'customer-1', result: 'Error' };
      const hub = {
        on: jest.fn((eventName: string) => (eventName === 'BidBreakdownCalculationFailed' ? of(payload) : EMPTY)),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub } as { hub: ISignalRHub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return { type: 'fake-startSignalRHub', hub: _hub } as Action;
      }) as any);

      const subject = getEffects();
      actions$ = of(signalrHubUnstarted(hubConfig));

      const emits: Action[] = [];

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => {
        emits.push(action);
        if (emits.length === 2) {
          // Assert
          expect(emits).toContainEqual(BidBreakdownActions.bidBreakdownCalculationFailed(payload));
          done();
        }
      });
    });

    it('should not process events for a different hub name', () => {
      // Arrange - let the real filter run by using an action with a different hub name.
      // The spy must support being called (pipe operator syntax) but produce no output.
      const switchMapSpy = jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(() => () => EMPTY as any);

      const subject = getEffects();
      actions$ = of(signalrHubUnstarted({ hubName: 'DifferentHub', url: 'http://other' }));
      const emits: Action[] = [];

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => emits.push(action));

      // Assert: switchMapHubToAction operator was set up (pipe constructed) but
      // since no matching action passes the filter, the callback is never invoked.
      expect(emits).toEqual([]);
      expect(switchMapSpy).toHaveBeenCalled();
    });
  });

  describe('stopHubOnCompletion$', () => {
    it('should dispatch stopBidBreakdownCalculationHub when calculation is completed', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(
        BidBreakdownActions.bidBreakdownCalculationCompleted({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
        })
      );

      // Act
      subject.stopHubOnCompletion$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.stopBidBreakdownCalculationHub());
        done();
      });
    });
  });

  describe('stopBidBreakdownCalculationHub$', () => {
    it('should dispatch stopSignalRHub with configured bid breakdown hub', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.stopBidBreakdownCalculationHub());

      // Act
      subject.stopBidBreakdownCalculationHub$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          ngrxSignalr.stopSignalRHub({
            url: `${hubConfig.url}?estimateId=estimate-123`,
            hubName: hubConfig.hubName,
          })
        );
        done();
      });
    });
  });

  describe('reloadBidBreakdownsOnCompleted$', () => {
    it('should dispatch loadBidBreakdowns when selected definition exists', (done) => {
      // Arrange
      const selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>({
        id: 'def-123',
        estimateId: 'est-1',
        name: 'System',
        groupedBy: ['System'],
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      });
      (bidBreakdownFacade as any).selectedBidBreakdownDefinition = selectedBidBreakdownDefinition;

      const subject = getEffects();

      actions$ = of(
        BidBreakdownActions.bidBreakdownCalculationCompleted({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
        })
      );

      // Act
      subject.reloadBidBreakdownsOnCompleted$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId: 'def-123' }));
        done();
      });
    });

    it('should not dispatch when no selected definition exists', () => {
      // Arrange
      (bidBreakdownFacade as any).selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>(null);

      const subject = getEffects();

      actions$ = of(
        BidBreakdownActions.bidBreakdownCalculationCompleted({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
        })
      );
      const emits: Action[] = [];

      // Act
      subject.reloadBidBreakdownsOnCompleted$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });
  });

  describe('toastOnCalculationFailed$', () => {
    it('should show translated error toast', () => {
      // Arrange
      const subject = getEffects();

      actions$ = of(
        BidBreakdownActions.bidBreakdownCalculationFailed({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
          result: 'Failure',
        })
      );

      // Act
      subject.toastOnCalculationFailed$.subscribe();

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith('bidBreakdownFeature.calculationFailed');
      expect(toastService.error).toHaveBeenCalledWith('Bid breakdown calculation failed.');
    });
  });
});
