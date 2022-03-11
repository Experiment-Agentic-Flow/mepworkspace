import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  DistributorPricingFacade,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { PricingStatuses } from '@hcworkspace/shared/content/distributor/pricing/model';
import { HubConnection } from '@microsoft/signalr';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import { PricingStatusService } from './pricing-status.service';

describe('PricingStatusService', () => {
  beforeEach(() => {
    const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
      correlationId$: EMPTY,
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
        { provide: DistributorPricingFacade, useFactory: () => distributorPricingFacadeStub },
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
    const correlationIdSubject = new BehaviorSubject(undefined);
    let hubConnectionOnSpy: jasmine.Spy<(methodName: string, newMethod: (...args: any[]) => void) => void>;
    beforeEach(() => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.correlationId$ = correlationIdSubject.asObservable();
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
      hubConnectionOnSpy = spyOn(hubConnection, 'on');
      const distributorPricingSignalrBuilderService = TestBed.inject(DistributorPricingSignalrBuilderService);
      spyOn(distributorPricingSignalrBuilderService, 'createHubConnection')
        .withArgs('1')
        .and.returnValue(hubConnection)
        .withArgs('2')
        .and.returnValue(<HubConnection>{
          ...hubConnection,
          start: () => {
            return new Promise((_, reject) => {
              reject();
            });
          },
        });
    });

    describe('Pricing Statuses', () => {
      Object.keys(PricingStatuses).forEach((key) => {
        it(`should emit '${key}' as pricing status`, fakeAsync(() => {
          const subject = TestBed.inject(PricingStatusService);
          let emit: PricingStatuses;
          subject.pricingStatuses$.subscribe((pricingStatus) => {
            emit = pricingStatus;
          });
          correlationIdSubject.next('1');
          tick();

          hubConnectionOnSpy.calls
            .allArgs()
            .find((args) => args[0] === key)[1]();

          expect(emit).toEqual(key);
        }));
      });

      it(`should emit undefned as pricing status when there is a problem on hub connection`, fakeAsync(() => {
        const subject = TestBed.inject(PricingStatusService);
        let emit: PricingStatuses;
        subject.pricingStatuses$.subscribe((pricingStatus) => {
          emit = pricingStatus;
        });

        correlationIdSubject.next('2');
        tick();

        expect(emit).toBeUndefined();
      }));
    });
  });

  describe('Stop hub Connection', () => {
    const correlationIdSubject = new Subject<string>();
    let pricingStatusService: PricingStatusService;
    let hubConnection: HubConnection;

    beforeEach(fakeAsync(() => {
      const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
      distributorPricingFacade.correlationId$ = correlationIdSubject.asObservable();
      hubConnection = <HubConnection>{
        start: () => {
          return new Promise((resolve) => {
            resolve();
          });
        },
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };
      const distributorPricingSignalrBuilderService = TestBed.inject(DistributorPricingSignalrBuilderService);
      spyOn(distributorPricingSignalrBuilderService, 'createHubConnection')
        .withArgs('1')
        .and.returnValue(hubConnection)
        .withArgs('2')
        .and.returnValue(<HubConnection>{ ...hubConnection });
      spyOn(hubConnection, 'off');
      spyOn(hubConnection, 'stop');
      pricingStatusService = TestBed.inject(PricingStatusService);
      pricingStatusService.pricingStatuses$.subscribe();

      correlationIdSubject.next('1');
      tick();
    }));

    it('should stop previous hub connection when correlation id changes', fakeAsync(() => {
      correlationIdSubject.next('2');
      tick();

      expect(hubConnection.stop).toHaveBeenCalled();
    }));

    it('should clear previous status when correlation id changes', fakeAsync(() => {
      let emit: PricingStatuses;
      pricingStatusService.pricingStatuses$.subscribe((pricingStatus) => {
        emit = pricingStatus;
      });
      correlationIdSubject.next('2');
      tick();
      
      expect(emit).toBeUndefined();
    }));

    Object.keys(PricingStatuses).forEach((key) => {
      it(`should unsubscribe previous hub connection '${key}' method when correlation id changes`, fakeAsync(() => {
        correlationIdSubject.next('2');
        tick();

        expect(hubConnection.off).toHaveBeenCalledWith(key);
      }));
    });

    describe('ngOnDestroy', () => {
      it('should stop current hub connection when pricing status service got destoryed', () => {
        pricingStatusService.ngOnDestroy();

        expect(hubConnection.stop).toHaveBeenCalled();
      });

      Object.keys(PricingStatuses).forEach((key) => {
        it(`should unsubscribe previous hub connection '${key}' method when correlation id changes`, () => {
          pricingStatusService.ngOnDestroy();

          expect(hubConnection.off).toHaveBeenCalledWith(key);
        });
      });
    });
  });
});
