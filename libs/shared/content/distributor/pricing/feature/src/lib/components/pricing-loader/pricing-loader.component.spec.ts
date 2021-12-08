import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@aspnet/signalr';
import { ToastService } from '@hcworkspace/utils-common';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { PricingLoaderComponent } from './pricing-loader.component';

describe('PricingLoaderComponent', () => {
  let component: PricingLoaderComponent;
  let fixture: ComponentFixture<PricingLoaderComponent>;

  beforeEach(
    waitForAsync(() => {
      const hubConnectionBuilderStub = <HubConnectionBuilder>{
        build: () => <HubConnection>{},
        withUrl: (url: string) => <HubConnectionBuilder>{},
        configureLogging: (logLevel: LogLevel) => <HubConnectionBuilder>{},
      };
      TestBed.configureTestingModule({
        declarations: [PricingLoaderComponent],
        providers: [
          {
            provide: ToastService,
            useFactory: () =>
              MockService(ToastService, {
                error: () => {},
              }),
          },
          {
            provide: StateService,
            useFactory: () => MockService(StateService),
          },
          {
            provide: HubConnectionBuilder,
            useFactory: () => hubConnectionBuilderStub,
          },
        ],
      })
        .overrideComponent(PricingLoaderComponent, {
          set: {
            providers: [
              {
                provide: HubConnectionBuilder,
                useValue: hubConnectionBuilderStub,
              },
            ],
          },
        })
        .compileComponents();
    })
  );

  it('should create', () => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display loader heading', () => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.loaderHeading = 'Heading';
    fixture.detectChanges();
    const loaderHeadingSpan = fixture.debugElement.query(By.css('.loader-information-heading'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(loaderHeadingSpan.innerHTML).toEqual('Heading');
  });

  it('should display loader message', () => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.loaderMessage = 'Message';
    fixture.detectChanges();
    const loaderMessageSpan = fixture.debugElement.query(By.css('.loader-information-message'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(loaderMessageSpan.innerHTML).toEqual('Message');
  });

  it('should show error message if content pricing signalr url is empty', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentPricingSignalrURI = undefined;
    const toastService = TestBed.inject(ToastService);
    spyOn(toastService, 'error');

    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    spyOn(component.close, 'emit');
    fixture.detectChanges();

    expect(toastService.error).toHaveBeenCalledWith('Content pricing signalr URI should not empty.');
    expect(component.close.emit).toHaveBeenCalledWith(false);
  });

  it('should show error message if group id is empty', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentPricingSignalrURI = 'contentPricingSignalrURI';
    const toastService = TestBed.inject(ToastService);
    spyOn(toastService, 'error');

    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.groupId = undefined;
    spyOn(component.close, 'emit');
    fixture.detectChanges();

    expect(toastService.error).toHaveBeenCalledWith('Group id should not empty.');
    expect(component.close.emit).toHaveBeenCalledWith(false);
  });

  it('should show error message if method name is empty', () => {
    const stateService = TestBed.inject(StateService);
    stateService.contentPricingSignalrURI = 'contentPricingSignalrURI';
    const toastService = TestBed.inject(ToastService);
    spyOn(toastService, 'error');

    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.groupId = 'group-id-1';
    component.methodName = undefined;
    spyOn(component.close, 'emit');
    fixture.detectChanges();

    expect(toastService.error).toHaveBeenCalledWith('Method name should not empty.');
    expect(component.close.emit).toHaveBeenCalledWith(false);
  });

  describe('Signalr connection', () => {
    let hubConnection: HubConnection;
    let hubConnectionBuilder: HubConnectionBuilder;
    let hubConnectionOnSpy: jasmine.Spy<(methodName: string, newMethod: (...args: any[]) => void) => void>;
    beforeEach(() => {
      hubConnection = <HubConnection>{
        start: () => {},
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };
      spyOn(hubConnection, 'start');
      spyOn(hubConnection, 'stop');
      spyOn(hubConnection, 'off');
      hubConnectionOnSpy = spyOn(hubConnection, 'on');
      hubConnectionBuilder = TestBed.inject(HubConnectionBuilder);
      spyOn(hubConnectionBuilder, 'withUrl').and.returnValue(hubConnectionBuilder);
      spyOn(hubConnectionBuilder, 'configureLogging').and.returnValue(hubConnectionBuilder);
      spyOn(hubConnectionBuilder, 'build').and.returnValue(hubConnection);
      const stateService = TestBed.inject(StateService);
      stateService.contentPricingSignalrURI = 'contentPricingSinalrURI';
      fixture = TestBed.createComponent(PricingLoaderComponent);
      component = fixture.componentInstance;
      component.groupId = 'group-id-1';
      component.methodName = 'method-name';
      fixture.detectChanges();
      spyOn(component.close, 'emit');
    });

    it('should configure signalr connection string with group id', () => {
      expect(hubConnectionBuilder.withUrl).toHaveBeenCalledWith('contentPricingSinalrURI?groupId=group-id-1');
    });

    it('should configure logging as information loglevel', () => {
      expect(hubConnectionBuilder.configureLogging).toHaveBeenCalledWith(LogLevel.Information);
    });

    it('should configure hub connection keep alive interval in milliseconds', () => {
      expect(hubConnection.keepAliveIntervalInMilliseconds).toEqual(1200000);
    });

    it('should configure hub connection server timeout in milliseconds', () => {
      expect(hubConnection.serverTimeoutInMilliseconds).toEqual(1200000);
    });

    it('should start signlar hub connect', () => {
      expect(hubConnection.start).toHaveBeenCalled();
    });

    it('should subscribe to input method name', () => {
      expect(hubConnectionOnSpy.calls.first().args[0]).toEqual('method-name');
    });

    it('should emit close loader action subscribe method is called', () => {
      hubConnectionOnSpy.calls.first().args[1]();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should unsubscribe method when component is destroyed', () => {
      fixture.destroy();

      expect(hubConnection.off).toHaveBeenCalledWith('method-name');
    });

    it('should stop hub connection when component is destroyed', () => {
      fixture.destroy();

      expect(hubConnection.stop).toHaveBeenCalled();
    });
  });
});
