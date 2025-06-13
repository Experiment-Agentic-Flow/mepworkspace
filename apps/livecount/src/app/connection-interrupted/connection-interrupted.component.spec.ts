import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NetworkService } from '@hcworkspace/shared/utilities/network';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NotificationsFacade } from '../+state/notifications/notifications.facade';
import { ConnectionInterruptedComponent } from './connection-interrupted.component';

describe('ConnectionInterruptedComponent', () => {
  let notificationsFacade: NotificationsFacade;
  let networkService: NetworkService;

  beforeEach(async () => {
    networkService = MockService(NetworkService, {
      disconnected: signal(false),
    });

    notificationsFacade = MockService(NotificationsFacade, {
      disconnected: signal(false),
    });

    await TestBed.configureTestingModule({
      declarations: [],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ConnectionInterruptedComponent,
      ],
      providers: [
        { provide: NotificationsFacade, useValue: notificationsFacade },
        { provide: NetworkService, useValue: networkService },
      ],
    }).compileComponents();
  });

  let component: ConnectionInterruptedComponent;
  let fixture: ComponentFixture<ConnectionInterruptedComponent>;

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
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

  describe('effect', () => {
    describe('network disconnected', () => {
      it('should show modal when network disconnected is true', () => {
        jest.spyOn(networkService, 'disconnected').mockImplementation(signal(true));
        createComponent();

        expect(component.message()).toBe('connectionInterrupted.networkOfflineMessage');
        expect(component.dialogElementRef.nativeElement.showModal).toHaveBeenCalled();
      });

      it('should close modal when network disconnected is false', () => {
        jest.spyOn(networkService, 'disconnected').mockImplementation(signal(false));

        createComponent();

        expect(component.message()).toBe('');
        expect(component.dialogElementRef.nativeElement.close).toHaveBeenCalled();
      });
    });

    describe('signalR disconnected', () => {
      it('should show modal when disconnected is true', () => {
        createComponent();

        notificationsFacade.disconnected.set(true);
        fixture.detectChanges();

        expect(component.message()).toBe('connectionInterrupted.message');
        expect(component.dialogElementRef.nativeElement.showModal).toHaveBeenCalled();
      });

      it('should close modal when disconnected is false', () => {
        notificationsFacade.disconnected.set(true);

        createComponent();

        notificationsFacade.disconnected.set(false);
        fixture.detectChanges();

        expect(component.message()).toBe('');
        expect(component.dialogElementRef.nativeElement.close).toHaveBeenCalled();
      });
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
