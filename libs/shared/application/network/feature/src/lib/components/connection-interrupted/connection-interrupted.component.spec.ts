import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { NetworkService } from '../../services/network.service';
import { ConnectionInterruptedComponent } from './connection-interrupted.component';

describe('ConnectionInterruptedComponent', () => {
  let component: ConnectionInterruptedComponent;
  let fixture: ComponentFixture<ConnectionInterruptedComponent>;
  let networkService: NetworkService;

  beforeEach(async () => {
    networkService = MockService(NetworkService, {
      disconnected: signal(false),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: NetworkService, useValue: networkService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ConnectionInterruptedComponent);
    component = fixture.componentInstance;

    component.dialogElementRef = {
      nativeElement: {
        showModal: jest.fn() as any,
        close: jest.fn() as any,
      } as HTMLDialogElement,
    };

    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('effect', () => {
    it('should show dialog when network is offline', () => {
      jest.spyOn(networkService, 'disconnected').mockImplementation(signal(true));

      createComponent();

      expect(component.dialogElementRef?.nativeElement.showModal).toHaveBeenCalled();
      expect(component.message()).toBe('networkFeature.connectionInterrupted.networkOfflineMessage');
    });

    it('should show dialog when network is online but is set the additional message', () => {
      jest.spyOn(networkService, 'disconnected').mockImplementation(signal(false));

      createComponent();
      fixture.componentRef.setInput('additionalMessage', 'Test message');
      fixture.detectChanges();

      expect(component.dialogElementRef?.nativeElement.showModal).toHaveBeenCalled();
      expect(component.message()).toBe('Test message');
    });

    it('should close dialog when network is online and additional message is not set', () => {
      const networkDisconnectedSignal = signal(true);
      jest.spyOn(networkService, 'disconnected').mockImplementation(networkDisconnectedSignal);

      createComponent();

      networkDisconnectedSignal.set(false);
      fixture.detectChanges();

      expect(component.dialogElementRef?.nativeElement.close).toHaveBeenCalled();
      expect(component.message()).toBeNull();
    });
  });

  describe('onInputKeydown', () => {
    it('should prevent default action when Escape key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: 'Escape' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      createComponent().onInputKeydown(event);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should not prevent default action when other key is pressed', () => {
      const event = new KeyboardEvent('keydown', { key: 'F5' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      createComponent().onInputKeydown(event);

      expect(preventDefaultSpy).not.toHaveBeenCalled();
    });
  });
});
