import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NotificationsFacade } from '../+state/notifications/notifications.facade';
import { ConnectionInterruptedComponent } from './connection-interrupted.component';

describe('ConnectionInterruptedComponent', () => {
  let notificationsFacade: NotificationsFacade;

  beforeEach(async () => {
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
      providers: [{ provide: NotificationsFacade, useValue: notificationsFacade }],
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

  describe('disconnected effect', () => {
    it('should show modal when disconnected is true', async () => {
      createComponent();

      notificationsFacade.disconnected.set(true);
      fixture.detectChanges();

      expect(component.dialogElementRef.nativeElement.showModal).toHaveBeenCalled();
    });

    it('should close modal when disconnected is false', async () => {
      notificationsFacade.disconnected.set(true);

      createComponent();

      notificationsFacade.disconnected.set(false);
      fixture.detectChanges();

      expect(component.dialogElementRef.nativeElement.close).toHaveBeenCalled();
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
