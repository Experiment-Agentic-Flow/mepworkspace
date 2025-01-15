import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  DistributorPricingFacade,
  DistributorPricingService,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { HubConnection } from '@microsoft/signalr';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import { PricingStatusService } from './pricing-status.service';

describe('PricingStatusService', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const pricingServiceStub = MockService(DistributorPricingService);
    const pricingFacadeStub = MockService(DistributorPricingFacade, {
      pricingRequestId$: EMPTY,
    });
    const distributorPricingSignalrBuilderServiceStub = MockService(DistributorPricingSignalrBuilderService, {
      createHubConnection: (groupId: string) =>
        <HubConnection>{
          start: () => {
            return new Promise((resolve) => {
              resolve();
            });
          },
          stop: () => {},
          off: (methodName: string) => {},
          on: (methodName: string, newMethod: (...args: any[]) => void) => {},
        },
    });

    TestBed.configureTestingModule({
      providers: [
        PricingStatusService,
        { provide: DistributorPricingService, useFactory: () => pricingServiceStub },
        { provide: DistributorPricingFacade, useFactory: () => pricingFacadeStub },
        {
          provide: DistributorPricingSignalrBuilderService,
          useFactory: () => distributorPricingSignalrBuilderServiceStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(PricingStatusService);
    expect(subject).toBeTruthy();
  });

  describe('Create hub Connection', () => {
    const pricingRequestIdSubject = new BehaviorSubject(undefined);
    let hubConnectionOnMock: jest.Mock<(methodName: string, newMethod: (...args: any[]) => void) => void>;

    beforeEach(() => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.pricingRequestId$ = pricingRequestIdSubject.asObservable();

      const hubConnection = <HubConnection>{
        start: () => {
          return new Promise((resolve) => {
            resolve();
          });
        },
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };

      hubConnectionOnMock = jest.fn();
      hubConnection.on = hubConnectionOnMock;

      const distributorPricingSignalrBuilderService = TestBed.inject(DistributorPricingSignalrBuilderService);
      jest.spyOn(distributorPricingSignalrBuilderService, 'createHubConnection').mockImplementation((id: string) => {
        if (id === '1') {
          return hubConnection;
        } else if (id === '2') {
          return {
            ...hubConnection,
            start: () => {
              return new Promise((_, reject) => {
                reject();
              });
            },
          } as HubConnection;
        }
        return hubConnection;
      });
    });

    describe('Pricing Statuses', () => {
      Object.keys(PricingStatuses).forEach((key) => {
        it(`should emit '${key}' as pricing status`, fakeAsync(() => {
          const subject = TestBed.inject(PricingStatusService);
          let emit: PricingStatuses;
          let param: any;

          subject.pricingStatuses$.subscribe(([pricingStatus, arg]) => {
            emit = pricingStatus;
            param = arg;
          });

          pricingRequestIdSubject.next('1');
          tick();

          const call = hubConnectionOnMock.mock.calls.find((args) => args[0] === key);

          if (call) {
            call[1]();
          }

          expect(emit).toEqual(key);
          expect(param).toBeUndefined();
        }));
      });

      it(`should emit DistributorPricesReceivedProgressUpdated with arg`, fakeAsync(() => {
        const testParam = 123;
        const subject = TestBed.inject(PricingStatusService);
        let emit: PricingStatuses;
        let param: any;

        subject.pricingStatuses$.subscribe(([pricingStatus, arg]) => {
          emit = pricingStatus;
          param = arg;
        });

        pricingRequestIdSubject.next('1');
        tick();

        hubConnectionOnMock.mock.calls.find((args) => {
          return args[0] === PricingStatuses.DistributorPricesReceivedProgressUpdated;
        })[1](testParam);

        expect(emit).toEqual(PricingStatuses.DistributorPricesReceivedProgressUpdated);
        expect(param).toEqual(testParam);
      }));

      it(`should emit undefined as pricing status when there is a problem on hub connection`, fakeAsync(() => {
        const subject = TestBed.inject(PricingStatusService);
        let emit: PricingStatuses;
        subject.pricingStatuses$.subscribe(([pricingStatus, arg]) => {
          emit = pricingStatus;
        });

        pricingRequestIdSubject.next('2');
        tick();

        expect(emit).toBeUndefined();
      }));

      it(`should request the latest status after a connection has been established`, fakeAsync(() => {
        const pricingService = TestBed.inject(DistributorPricingService);
        const request = new Subject<any>();
        pricingService.notifyDistributorPricingStatus = jest
          .fn()
          .mockName('notifyDistributorPricingStatus')
          .mockReturnValue(request.asObservable());

        TestBed.inject(PricingStatusService);

        pricingRequestIdSubject.next('1');
        tick();

        expect(pricingService.notifyDistributorPricingStatus).toHaveBeenCalled();
        expect(request.observers.length).toBeGreaterThanOrEqual(1);
      }));
    });
  });

  describe('Refresh Prices Hub Connection', () => {
    let pricingRequestIdSubject: BehaviorSubject<any>;
    let hubConnectionOnSpy: jest.Mock<(methodName: string, newMethod: (...args: any[]) => void) => void>;
    let distributorPricingFacade: DistributorPricingFacade;
    let hubConnection: HubConnection;
    let distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService;
    let subject: PricingStatusService;
    let emit: PricingStatuses;
    let param: any;

    beforeEach(() => {
      pricingRequestIdSubject = new BehaviorSubject(undefined);
      distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.pricingRequestId$ = pricingRequestIdSubject.asObservable();
      hubConnection = <HubConnection>{
        start: () => Promise.resolve(),
        stop: () => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };

      hubConnectionOnSpy = jest.fn();
      hubConnection.on = hubConnectionOnSpy;

      distributorPricingSignalrBuilderService = TestBed.inject(DistributorPricingSignalrBuilderService);
      jest.spyOn(distributorPricingSignalrBuilderService, 'createHubConnection').mockImplementation((id: string) => {
        if (id === '1') {
          return hubConnection;
        } else if (id === '2') {
          return {
            ...hubConnection,
            start: () => Promise.reject(),
          } as HubConnection;
        }
        return hubConnection;
      });

      subject = TestBed.inject(PricingStatusService);
      subject.pricingStatuses$.subscribe(([pricingStatus, arg]) => {
        emit = pricingStatus;
        param = arg;
      });
    });

    [PricingStatuses.ItemPriceUpdatesApplied, PricingStatuses.ItemPriceUpdatesFailed].forEach((status) =>
      it(`should emit for refresh prices only when the status is '${status}'`, fakeAsync(() => {
        const testParam = 123;

        pricingRequestIdSubject.next(undefined);

        subject.createHubConnection('1', true);
        tick();

        const call = hubConnectionOnSpy.mock.calls.find((args) => args[0] === status);

        if (call) {
          call[1](testParam);
        } else {
          throw new Error(`Call with status '${status}' was not found in hubConnectionOnSpy.mock.calls`);
        }

        expect(emit).toEqual(status);
        expect(param).toEqual(testParam);
      }))
    );
  });

  describe('Stop hub Connection', () => {
    const pricingRequestIdSubject = new Subject<string>();
    let pricingStatusService: PricingStatusService;
    let hubConnection: HubConnection;

    beforeEach(fakeAsync(() => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.pricingRequestId$ = pricingRequestIdSubject.asObservable();
      hubConnection = {
        start: () => Promise.resolve(),
        stop: jest.fn(),
        off: jest.fn(),
        on: jest.fn(),
      } as any as HubConnection;

      const distributorPricingSignalrBuilderService = TestBed.inject(DistributorPricingSignalrBuilderService);
      jest.spyOn(distributorPricingSignalrBuilderService, 'createHubConnection').mockImplementation((id: string) => {
        if (id === '1') {
          return hubConnection;
        } else if (id === '2') {
          return {
            ...hubConnection,
            start: () => Promise.reject(),
          } as HubConnection;
        }
        return hubConnection;
      });

      pricingStatusService = TestBed.inject(PricingStatusService);
      pricingStatusService.pricingStatuses$.subscribe();

      pricingRequestIdSubject.next('1');
      tick();
    }));

    it('should stop previous hub connection when correlation id removed', fakeAsync(() => {
      pricingRequestIdSubject.next(undefined);
      tick();

      expect(hubConnection.stop).toHaveBeenCalled();
    }));

    it('should clear previous status when correlation id removed', fakeAsync(() => {
      let emit: PricingStatuses;
      pricingStatusService.pricingStatuses$.subscribe(([pricingStatus, arg]) => {
        emit = pricingStatus;
      });
      pricingRequestIdSubject.next(undefined);
      tick();

      expect(emit).toBeUndefined();
    }));

    Object.keys(PricingStatuses).forEach((key) => {
      it(`should unsubscribe previous hub connection '${key}' method when correlation id removed`, fakeAsync(() => {
        pricingRequestIdSubject.next(undefined);
        tick();

        expect(hubConnection.off).toHaveBeenCalledWith(key as string);
      }));
    });
  });
});
