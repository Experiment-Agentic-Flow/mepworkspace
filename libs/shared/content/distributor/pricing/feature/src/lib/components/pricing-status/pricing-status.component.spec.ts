import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HubConnection } from '@aspnet/signalr';
import {
  DistributorPricingFacade,
  DistributorPricingService,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { PricingStatusComponent } from './pricing-status.component';

describe('PricingStatusComponent', () => {
  let component: PricingStatusComponent;
  let fixture: ComponentFixture<PricingStatusComponent>;

  beforeEach(
    waitForAsync(() => {
      const distributorPricingSignalrBuilderServiceStub = MockService(DistributorPricingSignalrBuilderService, {
        createHubConnection: () =>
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
      const distributorPricingFacadeStub = MockService(DistributorPricingFacade, {
        correlationId$: of('correlation-id-1'),
      });
      const distributorPricingServiceStub = MockService(DistributorPricingService, {
        notifyDistributorPricingStatus: (correlationId: string) => {
          return of(<any>{});
        },
      });
      TestBed.configureTestingModule({
        declarations: [PricingStatusComponent],
        providers: [
          {
            provide: ToastService,
            useFactory: () =>
              MockService(ToastService, {
                error: () => {},
              }),
          },
          {
            provide: DistributorPricingFacade,
            useFactory: () => distributorPricingFacadeStub,
          },
          {
            provide: DistributorPricingService,
            useFactory: () => distributorPricingServiceStub,
          },
          {
            provide: DistributorPricingSignalrBuilderService,
            useFactory: () => distributorPricingSignalrBuilderServiceStub,
          },
        ],
      });
    })
  );

  it('should create', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the status heading', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    component.statusHeading = 'Heading';
    fixture.detectChanges();
    const statusHeadingSpan = fixture.debugElement.query(By.css('.status-information-heading'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(statusHeadingSpan.innerHTML).toEqual('Heading');
  });

  it('should display the status message', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    component.statusMessage = 'Message';
    fixture.detectChanges();
    const statusMessageSpan = fixture.debugElement.query(By.css('.status-information-message'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(statusMessageSpan.innerHTML).toEqual('Message');
  });

  describe('Visibility', () => {
    it('should show the status overlay on load when there is an active pricing request', () => {
      const pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.correlationId$ = of('correlation-id');

      fixture = TestBed.createComponent(PricingStatusComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const overlay = fixture.debugElement.query(By.css('.status-container'));

      expect(overlay).not.toBeNull();
    });

    it('should NOT show the status overlay on load when there is no request already in progress', () => {
      const pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.correlationId$ = of(undefined);

      fixture = TestBed.createComponent(PricingStatusComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const overlay = fixture.debugElement.query(By.css('.status-container'));

      expect(overlay).toBeNull();
    });

    it('should show the status overlay whenever a pricing status is received', () => {});
  });

  describe('Statuses', () => {
    let connectionStub;
    beforeEach(() => {
      connectionStub = {
        start: () => Promise.resolve(),
        stop: () => {},
        off: () => {},
        on: jasmine.createSpy('on'),
      };

      const builder = TestBed.inject(DistributorPricingSignalrBuilderService);
      builder.createHubConnection = jasmine.createSpy('createHubConnection').and.returnValue(connectionStub);
    });

    [{ methodName: 'ItemPriceUpdatesApplied', isSuccess: true }].forEach((finalStatus) => {
      describe('Final Status', () => {
        it(`should complete the active pricing request when the pricing status: ${finalStatus.methodName} is received`, fakeAsync(() => {
          const pricingFacade = TestBed.inject(DistributorPricingFacade);
          pricingFacade.pricingRequestCompleted = jasmine.createSpy('pricingRequestCompleted');

          fixture = TestBed.createComponent(PricingStatusComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          tick();

          const finalStatusCallback = connectionStub.on.calls
            .allArgs()
            .filter((arg) => arg.includes(finalStatus.methodName))[0][1] as Function;
          finalStatusCallback();
          fixture.detectChanges();

          expect(pricingFacade.pricingRequestCompleted).toHaveBeenCalled();
        }));
      });
    });

    [
      { methodName: 'ItemPriceUpdatesApplied', isSuccess: true },
      { methodName: 'DistributorPricesReceived', isSuccess: true },
    ].forEach((hideStatus) => {
      describe('Hide Status', () => {
        it(`should hide the status overlay when the pricing status: ${hideStatus.methodName} is received`, fakeAsync(() => {
          fixture = TestBed.createComponent(PricingStatusComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          tick();

          const finalStatusCallback = connectionStub.on.calls
            .allArgs()
            .filter((arg) => arg.includes(hideStatus.methodName))[0][1] as Function;
          finalStatusCallback();
          fixture.detectChanges();

          const overlay = fixture.debugElement.query(By.css('.status-container'));

          expect(overlay).toBeNull();
        }));

        it(`should emit hidden with the success of the pricing status: ${hideStatus.methodName}`, fakeAsync(() => {
          fixture = TestBed.createComponent(PricingStatusComponent);
          component = fixture.componentInstance;
          component.hidden.emit = jasmine.createSpy('emit');
          fixture.detectChanges();
          tick();

          const finalStatusCallback = connectionStub.on.calls
            .allArgs()
            .filter((arg) => arg.includes(hideStatus.methodName))[0][1] as Function;
          finalStatusCallback();
          fixture.detectChanges();

          expect(component.hidden.emit).toHaveBeenCalledWith(hideStatus.isSuccess);
        }));
      });
    });

    [{ methodName: 'DistributorPricesRequested' }, { methodName: 'AcceptedItemPricesPublished' }].forEach(
      (inProgressStatus) => {
        describe('InProgress Status', () => {
          it(`should NOT complete the active pricing request when the pricing status: ${inProgressStatus.methodName} is received`, fakeAsync(() => {
            const pricingFacade = TestBed.inject(DistributorPricingFacade);
            pricingFacade.pricingRequestCompleted = jasmine.createSpy('pricingRequestCompleted');

            fixture = TestBed.createComponent(PricingStatusComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
            tick();

            const statusCallback = connectionStub.on.calls
              .allArgs()
              .filter((arg) => arg.includes(inProgressStatus.methodName))[0][1] as Function;

            // Act
            statusCallback();
            fixture.detectChanges();

            expect(pricingFacade.pricingRequestCompleted).not.toHaveBeenCalled();
          }));

          it(`should NOT hide the status overlay when the pricing status: ${inProgressStatus.methodName} is received`, fakeAsync(() => {
            fixture = TestBed.createComponent(PricingStatusComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
            tick();

            const statusCallback = connectionStub.on.calls
              .allArgs()
              .filter((arg) => arg.includes(inProgressStatus.methodName))[0][1] as Function;
            statusCallback();
            fixture.detectChanges();

            const overlay = fixture.debugElement.query(By.css('.status-container'));

            expect(overlay).not.toBeNull();
          }));

          it(`should NOT emit hidden`, fakeAsync(() => {
            fixture = TestBed.createComponent(PricingStatusComponent);
            component = fixture.componentInstance;
            component.hidden.emit = jasmine.createSpy('emit');
            fixture.detectChanges();
            tick();

            const statusCallback = connectionStub.on.calls
              .allArgs()
              .filter((arg) => arg.includes(inProgressStatus.methodName))[0][1] as Function;

            // Act
            statusCallback();
            fixture.detectChanges();

            expect(component.hidden.emit).not.toHaveBeenCalled();
          }));
        });
      }
    );
  });

  describe('Signalr connection', () => {
    let hubConnection: HubConnection;
    let hubConnectionOnSpy: jasmine.Spy<(methodName: string, newMethod: (...args: any[]) => void) => void>;
    let hubConnectionStartSpy: jasmine.Spy<() => Promise<void>>;
    let distributorPricingService: DistributorPricingService;

    beforeEach(fakeAsync(() => {
      distributorPricingService = TestBed.inject(DistributorPricingService);
      spyOn(distributorPricingService, 'notifyDistributorPricingStatus')
        .withArgs('correlation-id-1')
        .and.returnValue(of(<any>{}));

      hubConnection = <HubConnection>{
        start: () => {},
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };

      const distributorPricingSignalrBuilderService = TestBed.inject(DistributorPricingSignalrBuilderService);
      spyOn(distributorPricingSignalrBuilderService, 'createHubConnection')
        .withArgs('correlation-id-1')
        .and.returnValue(hubConnection);
      hubConnectionStartSpy = spyOn(hubConnection, 'start');
      hubConnectionStartSpy.and.returnValue(
        new Promise((resolve) => {
          resolve();
        })
      );
      spyOn(hubConnection, 'stop');
      spyOn(hubConnection, 'off');
      hubConnectionOnSpy = spyOn(hubConnection, 'on');
      fixture = TestBed.createComponent(PricingStatusComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.hidden, 'emit');
      tick();
    }));

    it('should start signlar hub connect', () => {
      expect(hubConnection.start).toHaveBeenCalled();
    });

    it('should stop hub connection when component is destroyed', () => {
      fixture.destroy();

      expect(hubConnection.stop).toHaveBeenCalled();
    });

    it('should request the latest distributor pricing status for the pricing correlation-id', () => {
      expect(distributorPricingService.notifyDistributorPricingStatus).toHaveBeenCalledWith('correlation-id-1');
    });

    it('should emit close action when an error occurs during initialization of the hub connection', fakeAsync(() => {
      hubConnectionStartSpy.and.returnValue(new Promise((_, reject) => reject('Error')));
      fixture = TestBed.createComponent(PricingStatusComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.hidden, 'emit');

      tick();

      expect(component.hidden.emit).toHaveBeenCalledWith(false);
    }));

    [
      { methodName: 'DistributorPricesRequested' },
      { methodName: 'DistributorPricesReceived' },
      { methodName: 'AcceptedItemPricesPublished' },
      { methodName: 'ItemPriceUpdatesApplied' },
    ].forEach((status) => {
      describe(`${status.methodName} subscription`, () => {
        it('should subscribe to the status method on hub connection', () => {
          //console.log();
          expect(hubConnectionOnSpy.calls.allArgs().map((args) => args[0])).toContain(status.methodName);
        });

        it('should unsubscribe the status method when then component is destroyed', () => {
          fixture.destroy();

          expect(hubConnection.off).toHaveBeenCalledWith(status.methodName);
        });
      });
    });
  });
});
