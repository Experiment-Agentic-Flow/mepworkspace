import { ComponentFixture, TestBed } from '@angular/core/testing';

import { signal } from '@angular/core';
import { NetworkService } from '@hcworkspace/shared/utilities/network';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NetworkInterruptedComponent } from './network-interrupted.component';

describe('NetworkInterruptedComponent', () => {
  let component: NetworkInterruptedComponent;
  let fixture: ComponentFixture<NetworkInterruptedComponent>;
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
        NetworkInterruptedComponent,
      ],
      providers: [{ provide: NetworkService, useValue: networkService }],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(NetworkInterruptedComponent);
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
      jest.spyOn(networkService, 'disconnected').mockImplementation(signal(true));
      createComponent();

      expect(component.dialogElementRef.nativeElement.showModal).toHaveBeenCalled();
    });

    it('should close modal when disconnected is false', async () => {
      jest.spyOn(networkService, 'disconnected').mockImplementation(signal(false));

      createComponent();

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
