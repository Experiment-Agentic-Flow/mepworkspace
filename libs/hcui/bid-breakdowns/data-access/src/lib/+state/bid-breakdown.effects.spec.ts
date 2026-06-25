import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/closeout/tokens';
import {
  BidBreakdown,
  BidBreakdownDefinition,
  BidBreakdownGroupBy,
  BidBreakdownResponse,
  CalculationStatusState,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { ISignalRHub, signalrConnected, signalrHubUnstarted } from 'ngrx-signalr-core';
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
      groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
      roundTotal: 10,
      autoAllocationMethod: 'Labour',
    },
  ];

  const hubConfig = {
    hubName: 'BidBreakdownCalculationHub',
    url: 'http://closeout.service/bidBreakdownCalculationHub',
    connectionId: undefined,
  };

  beforeEach(() => {
    bidBreakdownService = MockService(BidBreakdownService, {
      getBidBreakdownDefinitions: jest.fn(),
      getBidBreakdowns: jest.fn(),
      forceCalculation: jest.fn(),
      getBidBreakdownsWithSagaState: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal('estimate-123');

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: signal<BidBreakdownDefinition | null>(null),
    });

    toastService = MockService(ToastService, {
      error: jest.fn(),
    });

    translocoService = MockService(TranslocoService);
    translocoService.translate = jest.fn().mockReturnValue('Bid breakdown calculation failed.');

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownEffects,
        provideMockActions(() => actions$),
        { provide: BidBreakdownService, useValue: bidBreakdownService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
        { provide: ToastService, useValue: toastService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: CLOSEOUT_BID_BREAKDOWN_CALCULATION_HUB_HOST_URI_BASE, useValue: hubConfig },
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

  describe('triggerForceCalculationOnWaiting$', () => {
    it('should dispatch forceCalculationSuccess when status is Waiting', (done) => {
      // Arrange
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: [], calculationStatus: 'Waiting' }));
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
      const subject = getEffects();

      actions$ = of(BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: [], calculationStatus: 'Waiting' }));
      jest.spyOn(bidBreakdownService, 'forceCalculation').mockReturnValue(throwError(() => new Error('error')));

      // Act
      subject.triggerForceCalculationOnWaiting$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.forceCalculationFailed());
        done();
      });
    });

    ['Initial', 'PendingCalculation', 'CompletedCalculation', 'FailedCalculation', 'NotFound'].forEach(
      (nonWaitingStatus) => {
        it(`should not dispatch when status is ${nonWaitingStatus}`, () => {
          // Arrange
          const subject = getEffects();

          actions$ = of(
            BidBreakdownActions.bidBreakdownsLoaded({
              bidBreakdowns: [],
              calculationStatus: nonWaitingStatus as CalculationStatusState,
            })
          );
          const emits: Action[] = [];

          // Act
          subject.triggerForceCalculationOnWaiting$.subscribe((action) => emits.push(action));

          // Assert
          expect(emits).toEqual([]);
        });
      }
    );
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
      const mockBidBreakdowns: BidBreakdown[] = [{ id: 'bd-1', description: 'Test Breakdown' }] as BidBreakdown[];
      actions$ = of(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(of(mockBidBreakdowns));

      // Act
      subject.loadBidBreakdowns$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns, calculationStatus: 'NotFound' })
        );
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
      } as unknown as ISignalRHub;

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action: signalrHubUnstarted(hubConfig), hub });
        return (_: Observable<Action>) => result;
      }) as typeof ngrxSignalr.switchMapHubToAction);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return { type: 'fake-startSignalRHub', hub: _hub } as Action;
      }) as typeof ngrxSignalr.startSignalRHub);

      const subject = getEffects();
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
      } as unknown as ISignalRHub;

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ action: signalrHubUnstarted(hubConfig), hub });
        return (_: Observable<Action>) => result;
      }) as typeof ngrxSignalr.switchMapHubToAction);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return { type: 'fake-startSignalRHub', hub: _hub } as Action;
      }) as typeof ngrxSignalr.startSignalRHub);

      const subject = getEffects();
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

    it('should pass action through filter when hub name matches configured hub name', () => {
      // Arrange
      // This mock subscribes to its source so the filter callback actually executes
      // (unlike the other tests where the source-ignoring mock bypasses the filter).
      const handlerInvoked = jest.fn();
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((cb) => {
        return (source$: Observable<any>) =>
          new Observable((subscriber) => {
            const sub = source$.subscribe({
              next: () => {
                handlerInvoked();
                subscriber.complete();
              },
              error: (err) => subscriber.error(err),
              complete: () => subscriber.complete(),
            });
            return () => sub.unsubscribe();
          });
      }) as typeof ngrxSignalr.switchMapHubToAction);

      const subject = getEffects();
      actions$ = of(signalrHubUnstarted(hubConfig));

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe();

      // Assert
      expect(handlerInvoked).toHaveBeenCalled();
    });

    it('should block action through filter when hub name does not match configured hub name', () => {
      // Arrange
      const handlerInvoked = jest.fn();
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((cb) => {
        return (source$: Observable<any>) =>
          new Observable((subscriber) => {
            const sub = source$.subscribe({
              next: () => {
                handlerInvoked();
                subscriber.complete();
              },
              error: (err) => subscriber.error(err),
              complete: () => subscriber.complete(),
            });
            return () => sub.unsubscribe();
          });
      }) as typeof ngrxSignalr.switchMapHubToAction);

      const subject = getEffects();
      actions$ = of(signalrHubUnstarted({ hubName: 'DifferentHub', url: 'http://other' }));

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe();

      // Assert
      expect(handlerInvoked).not.toHaveBeenCalled();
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
        groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      });
      bidBreakdownFacade.selectedBidBreakdownDefinition = selectedBidBreakdownDefinition;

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
      bidBreakdownFacade.selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>(null);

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

  describe('loadBidBreakdownsWithSagaState$', () => {
    it('should dispatch bidBreakdownsLoaded when service succeeds', (done) => {
      // Arrange
      const subject = getEffects();
      const bidBreakdownDefinitionId = 'def-1';
      const mockBidBreakdowns: BidBreakdown[] = [
        { id: 'bd-1', description: 'Test Breakdown 1' } as BidBreakdown,
        { id: 'bd-2', description: 'Test Breakdown 2' } as BidBreakdown,
      ];
      const mockResponse: BidBreakdownResponse = {
        items: mockBidBreakdowns,
        currentState: 'Waiting',
      };

      actions$ = of(BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdownsWithSagaState').mockReturnValue(of(mockResponse));

      // Act
      subject.loadBidBreakdownsWithSagaState$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          BidBreakdownActions.bidBreakdownsLoaded({
            bidBreakdowns: mockBidBreakdowns,
            calculationStatus: 'Waiting',
          })
        );
        done();
      });
    });

    it('should dispatch bidBreakdownsLoadError when service fails', (done) => {
      // Arrange
      const subject = getEffects();
      const bidBreakdownDefinitionId = 'def-1';
      const error = { message: 'Network error' };

      actions$ = of(BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdownsWithSagaState').mockReturnValue(throwError(() => error));

      // Act
      subject.loadBidBreakdownsWithSagaState$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoadError({ error }));
        done();
      });
    });

    it('should pass the correct bidBreakdownDefinitionId to the service', (done) => {
      // Arrange
      const subject = getEffects();
      const bidBreakdownDefinitionId = 'def-123';
      const mockResponse: BidBreakdownResponse = {
        items: [],
        currentState: 'NotFound',
      };

      actions$ = of(BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId }));
      const serviceCall = jest
        .spyOn(bidBreakdownService, 'getBidBreakdownsWithSagaState')
        .mockReturnValue(of(mockResponse));

      // Act
      subject.loadBidBreakdownsWithSagaState$.subscribe(() => {
        // Assert
        expect(serviceCall).toHaveBeenCalledWith(bidBreakdownDefinitionId);
        done();
      });
    });
  });

  describe('initBidBreakdownView$', () => {
    it('should dispatch createBidBreakdownCalculationHub when initBidBreakdownView is dispatched', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.initBidBreakdownView());

      // Act
      subject.initBidBreakdownView$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.createBidBreakdownCalculationHub());
        done();
      });
    });
  });

  describe('loadDataAfterHubStarts$', () => {
    it('should dispatch loadBidBreakdownsWithSagaState when hub connects and definition exists', (done) => {
      // Arrange
      const subject = getEffects();
      const selectedDefinition: BidBreakdownDefinition = {
        id: 'def-456',
        estimateId: 'est-1',
        name: 'System',
        groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
        roundTotal: 10,
        autoAllocationMethod: 'Labour',
      };
      bidBreakdownFacade.selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>(selectedDefinition);

      actions$ = of(signalrConnected(hubConfig));

      // Act
      subject.loadDataAfterHubStarts$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          BidBreakdownActions.loadBidBreakdownsWithSagaState({ bidBreakdownDefinitionId: 'def-456' })
        );
        done();
      });
    });

    it('should not dispatch when hub name does not match', () => {
      // Arrange
      const subject = getEffects();
      const selectedDefinition: BidBreakdownDefinition = {
        id: 'def-456',
        estimateId: 'est-1',
        name: 'System',
        groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
        roundTotal: 10,
        autoAllocationMethod: 'Labour',
      };
      bidBreakdownFacade.selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>(selectedDefinition);

      actions$ = of(signalrConnected({ hubName: 'DifferentHub', url: 'http://other', connectionId: undefined }));
      const emits: Action[] = [];

      // Act
      subject.loadDataAfterHubStarts$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });

    it('should not dispatch when selected definition is null', () => {
      // Arrange
      const subject = getEffects();
      bidBreakdownFacade.selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>(null);

      actions$ = of(signalrConnected(hubConfig));
      const emits: Action[] = [];

      // Act
      subject.loadDataAfterHubStarts$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });
  });

  describe('stopHubOnTerminalState$', () => {
    ['NotFound', 'CompletedCalculation', 'FailedCalculation'].forEach((terminalState) => {
      it(`should dispatch stopBidBreakdownCalculationHub when status is ${terminalState}`, (done) => {
        // Arrange
        const subject = getEffects();
        actions$ = of(
          BidBreakdownActions.bidBreakdownsLoaded({
            bidBreakdowns: [],
            calculationStatus: terminalState as CalculationStatusState,
          })
        );

        // Act
        subject.stopHubOnTerminalState$.subscribe((action) => {
          // Assert
          expect(action).toEqual(BidBreakdownActions.stopBidBreakdownCalculationHub());
          done();
        });
      });
    });

    ['Initial', 'Waiting', 'PendingCalculation'].forEach((nonTerminalState) => {
      it(`should not dispatch when status is ${nonTerminalState}`, () => {
        // Arrange
        const subject = getEffects();
        actions$ = of(
          BidBreakdownActions.bidBreakdownsLoaded({
            bidBreakdowns: [],
            calculationStatus: nonTerminalState as CalculationStatusState,
          })
        );
        const emits: Action[] = [];

        // Act
        subject.stopHubOnTerminalState$.subscribe((action) => emits.push(action));

        // Assert
        expect(emits).toEqual([]);
      });
    });
  });
});
