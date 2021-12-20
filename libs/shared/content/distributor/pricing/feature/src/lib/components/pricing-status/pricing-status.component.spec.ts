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
import { EMPTY, of } from 'rxjs';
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
    component.methodName = 'method-name';
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display status heading', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    component.statusHeading = 'Heading';
    component.methodName = 'method-name';
    fixture.detectChanges();
    const statusHeadingSpan = fixture.debugElement.query(By.css('.status-information-heading'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(statusHeadingSpan.innerHTML).toEqual('Heading');
  });

  it('should display status message', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    component.statusMessage = 'Message';
    component.methodName = 'method-name';
    fixture.detectChanges();
    const statusMessageSpan = fixture.debugElement.query(By.css('.status-information-message'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(statusMessageSpan.innerHTML).toEqual('Message');
  });

  //!MW!
  xit('should show error message if correlation id is empty', () => {
    const distributorPricingFacade = TestBed.inject(DistributorPricingFacade);
    distributorPricingFacade.correlationId$ = EMPTY;

    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    spyOn(component.hidden, 'emit');

    expect(function () {
      fixture.detectChanges();
    }).toThrow('Correlation id should not be empty');
    expect(component.hidden.emit).toHaveBeenCalledWith(false);
  });

  //!MW!
  xit('should show error message if method name is empty', () => {
    fixture = TestBed.createComponent(PricingStatusComponent);
    component = fixture.componentInstance;
    component.methodName = undefined;
    spyOn(component.hidden, 'emit');

    expect(function () {
      fixture.detectChanges();
    }).toThrow('Method name should not be empty');
    expect(component.hidden.emit).toHaveBeenCalledWith(false);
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
      component.methodName = 'method-name';
      fixture.detectChanges();
      spyOn(component.hidden, 'emit');
      tick();
    }));

    it('should start signlar hub connect', () => {
      expect(hubConnection.start).toHaveBeenCalled();
    });

    it('should notify distributor pricing status', () => {
      expect(distributorPricingService.notifyDistributorPricingStatus).toHaveBeenCalledWith('correlation-id-1');
    });

    //!MW!
    xit('should subscribe to input method name', () => {
      expect(hubConnectionOnSpy.calls.first().args[0]).toEqual('method-name');
    });

    //!MW!
    xit('should emit close action subscribed when method name is called', () => {
      hubConnectionOnSpy.calls.first().args[1]();

      expect(component.hidden.emit).toHaveBeenCalledWith(true);
    });

    it('should unsubscribe method when component is destroyed', () => {
      fixture.destroy();

      expect(hubConnection.off).toHaveBeenCalledWith('method-name');
    });

    it('should stop hub connection when component is destroyed', () => {
      fixture.destroy();

      expect(hubConnection.stop).toHaveBeenCalled();
    });

    it('should emit close action error occured on while starting hub connection', fakeAsync(() => {
      hubConnectionStartSpy.and.returnValue(new Promise((_, reject) => reject('Error')));
      fixture = TestBed.createComponent(PricingStatusComponent);
      component = fixture.componentInstance;
      component.methodName = 'method-name';
      fixture.detectChanges();
      spyOn(component.hidden, 'emit');

      tick();

      expect(component.hidden.emit).toHaveBeenCalledWith(false);
    }));
  });
});
