import { signal, WritableSignal } from '@angular/core';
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
import { EMPTY, Observable, Subject, of, throwError } from 'rxjs';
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
  let selectedBidBreakdownDefinition: WritableSignal<BidBreakdownDefinition | null>;
  let activeHubEstimateId: WritableSignal<string | null>;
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

    selectedBidBreakdownDefinition = signal<BidBreakdownDefinition | null>(null);
    activeHubEstimateId = signal<string | null>(null);
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition,
      activeHubEstimateId,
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
    // Re-apply the default stubs so the spies are active for the next test's getEffects().
    // jest.clearAllMocks resets mockReturnValue but keeps the spy wrapper intact,
    // which avoids the NgRx 'Cannot redefine property' error from calling spyOn again.
    (ngrxSignalr.switchMapHubToAction as jest.Mock).mockReturnValue(emptyHubStub as any);
    (ngrxSignalr.findHub as jest.Mock).mockReturnValue(undefined);
  });

  // Spies set once at describe-scope to avoid the NgRx createEffect property-sealing
  // 'Cannot redefine property' issue when jest.spyOn is called multiple times.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  beforeAll(() => {
    jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockReturnValue(emptyHubStub as any);
    jest.spyOn(ngrxSignalr, 'findHub').mockReturnValue(undefined);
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
          BidBreakdownActions.bidBreakdownsLoaded({
            bidBreakdowns: mockBidBreakdowns,
            calculationStatus: 'CompletedCalculation',
          })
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
    it('should dispatch createSignalRHub when no hub exists', (done) => {
      // Arrange
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(undefined);
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.createBidBreakdownCalculationHub({ estimateId: 'estimate-123' }));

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

    it('should dispatch startSignalRHub when hub already exists', (done) => {
      // Arrange
      const existingHub = {} as ISignalRHub;
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(existingHub);
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.createBidBreakdownCalculationHub({ estimateId: 'estimate-123' }));

      // Act
      subject.createBidBreakdownCalculationHub$.subscribe((action) => {
        // Assert
        expect(action).toEqual(
          ngrxSignalr.startSignalRHub({
            url: `${hubConfig.url}?estimateId=estimate-123`,
            hubName: hubConfig.hubName,
          })
        );
        done();
      });
    });
  });

  describe('listenToBidBreakdownCalculationEvents$', () => {
    it('should dispatch bidBreakdownCalculationCompleted when completed event arrives', (done) => {
      // Arrange
      const payload = { estimateId: 'est-1', applicationId: 'app-1', customerId: 'customer-1' };
      const hub = {
        on: jest.fn((eventName: string) => (eventName === 'BidBreakdownCalculationCompleted' ? of(payload) : EMPTY)),
      } as unknown as ISignalRHub;
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(hub);

      const subject = getEffects();
      actions$ = of(signalrConnected(hubConfig));

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.bidBreakdownCalculationCompleted(payload));
        done();
      });
    });

    it('should dispatch bidBreakdownCalculationFailed when failed event arrives', (done) => {
      // Arrange
      const payload = { estimateId: 'est-1', applicationId: 'app-1', customerId: 'customer-1', result: 'Error' };
      const hub = {
        on: jest.fn((eventName: string) => (eventName === 'BidBreakdownCalculationFailed' ? of(payload) : EMPTY)),
      } as unknown as ISignalRHub;
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(hub);

      const subject = getEffects();
      actions$ = of(signalrConnected(hubConfig));

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.bidBreakdownCalculationFailed(payload));
        done();
      });
    });

    it('should not dispatch when hub is not found', () => {
      // Arrange
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(undefined);

      const subject = getEffects();
      actions$ = of(signalrConnected(hubConfig));
      const emits: Action[] = [];

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });

    it('should not dispatch when hub name does not match', () => {
      // Arrange
      const subject = getEffects();
      actions$ = of(signalrConnected({ hubName: 'DifferentHub', url: 'http://other', connectionId: undefined }));
      const emits: Action[] = [];

      // Act
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });

    it('should stop dispatching hub events after the hub is stopped', () => {
      // Arrange
      const completedEvents$ = new Subject<{
        estimateId: string;
        applicationId: string;
        customerId: string;
      }>();
      const failedEvents$ = new Subject<{
        estimateId: string;
        applicationId: string;
        customerId: string;
        result: string;
      }>();
      const hub = {
        on: jest.fn((eventName: string) =>
          eventName === 'BidBreakdownCalculationCompleted' ? completedEvents$ : failedEvents$
        ),
      } as unknown as ISignalRHub;
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(hub);

      const subject = getEffects();
      const hubActions$ = new Subject<Action>();
      actions$ = hubActions$.asObservable();
      const emits: Action[] = [];
      subject.listenToBidBreakdownCalculationEvents$.subscribe((action) => emits.push(action));
      hubActions$.next(signalrConnected(hubConfig));
      completedEvents$.next({ estimateId: 'est-1', applicationId: 'app-1', customerId: 'customer-1' });

      // Act
      hubActions$.next(ngrxSignalr.stopSignalRHub(hubConfig));
      completedEvents$.next({ estimateId: 'est-2', applicationId: 'app-2', customerId: 'customer-2' });

      // Assert
      expect(emits).toEqual([
        BidBreakdownActions.bidBreakdownCalculationCompleted({
          estimateId: 'est-1',
          applicationId: 'app-1',
          customerId: 'customer-1',
        }),
      ]);
    });
  });

  describe('startHubAfterCreation$', () => {
    it('should dispatch startSignalRHub when hub is unstarted and hub name matches', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(signalrHubUnstarted(hubConfig));

      // Act
      subject.startHubAfterCreation$.subscribe((action) => {
        // Assert
        expect(action).toEqual(ngrxSignalr.startSignalRHub({ hubName: hubConfig.hubName, url: hubConfig.url }));
        done();
      });
    });

    it('should not dispatch when hub name does not match', () => {
      // Arrange
      const subject = getEffects();
      actions$ = of(signalrHubUnstarted({ hubName: 'DifferentHub', url: 'http://other' }));
      const emits: Action[] = [];

      // Act
      subject.startHubAfterCreation$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits).toEqual([]);
    });
  });

  describe('stopBidBreakdownCalculationHub$', () => {
    it('should dispatch stopSignalRHub using the estimateId from the action payload', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-123' }));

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

    it('should stop the hub using the estimateId in the payload even if the selected estimate changed', (done) => {
      // Arrange
      const subject = getEffects();
      estimatesApi.selectedEstimateId = signal('estimate-456');
      actions$ = of(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-123' }));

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
      selectedBidBreakdownDefinition.set({
        id: 'def-123',
        estimateId: 'est-1',
        name: 'System',
        groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
        roundTotal: 10,
        autoAllocationMethod: 'Material',
      });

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
      selectedBidBreakdownDefinition.set(null);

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
      expect(translocoService.translate).toHaveBeenCalledWith('bidBreakdownDataAccess.calculationFailed');
      expect(toastService.error).toHaveBeenCalledWith('Bid breakdown calculation failed.');
    });
  });

  describe('toastOnLoadError$', () => {
    it('should show translated load error toast', () => {
      // Arrange
      const subject = getEffects();
      translocoService.translate = jest.fn().mockReturnValue('Bid breakdown load failed.');
      actions$ = of(BidBreakdownActions.bidBreakdownsLoadError({ error: { message: 'Network error' } }));

      // Act
      subject.toastOnLoadError$.subscribe();

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith('bidBreakdownDataAccess.loadError');
      expect(toastService.error).toHaveBeenCalledWith('Bid breakdown load failed.');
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
    it('should dispatch createBidBreakdownCalculationHub with the currently selected estimateId', (done) => {
      // Arrange
      const subject = getEffects();
      actions$ = of(BidBreakdownActions.initBidBreakdownView());

      // Act
      subject.initBidBreakdownView$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.createBidBreakdownCalculationHub({ estimateId: 'estimate-123' }));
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
      selectedBidBreakdownDefinition.set(selectedDefinition);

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
      selectedBidBreakdownDefinition.set(selectedDefinition);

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
      selectedBidBreakdownDefinition.set(null);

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
        activeHubEstimateId.set('estimate-active');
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
          expect(action).toEqual(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-active' }));
          done();
        });
      });
    });

    it('should fall back to the currently selected estimateId when no hub is active', (done) => {
      // Arrange
      activeHubEstimateId.set(null);
      const subject = getEffects();
      actions$ = of(
        BidBreakdownActions.bidBreakdownsLoaded({
          bidBreakdowns: [],
          calculationStatus: 'NotFound',
        })
      );

      // Act
      subject.stopHubOnTerminalState$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-123' }));
        done();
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

    it('should dispatch stopBidBreakdownCalculationHub when calculation fails via SignalR', (done) => {
      // Arrange
      activeHubEstimateId.set('estimate-active');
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
      subject.stopHubOnTerminalState$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-active' }));
        done();
      });
    });

    it('should dispatch stopBidBreakdownCalculationHub when loading breakdowns fails', (done) => {
      // Arrange
      activeHubEstimateId.set('estimate-active');
      const subject = getEffects();
      const error = { message: 'Network error' };
      actions$ = of(BidBreakdownActions.bidBreakdownsLoadError({ error }));

      // Act
      subject.stopHubOnTerminalState$.subscribe((action) => {
        // Assert
        expect(action).toEqual(BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-active' }));
        done();
      });
    });
  });
});
