import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { LinkToEstimatingComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { isLinkToEstimatingStep_settingsKey, TakeoffInProgressComponent } from './takeoff-in-progress.component';

describe('TakeoffInProgressComponent', () => {
  let component: TakeoffInProgressComponent;
  let fixture: ComponentFixture<TakeoffInProgressComponent>;

  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let userSettingsApi: UserSettingsApi;

  beforeEach(async () => {
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress() {
        return signal(undefined);
      },
      get isMultiPageRunInProgress() {
        return signal(false);
      },
      startTakeoff: jest.fn().mockName('startTakeoff'),
      cancelRun: jest.fn().mockName('cancelRun'),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: (_key, defaultValue) => signal(defaultValue),
    });

    await TestBed.configureTestingModule({
      imports: [
        TakeoffInProgressComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MockComponent(LinkToEstimatingComponent)],
      providers: [
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffInProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('takeoffInProgress', () => {
    it('should be graphicalTakeoffApi.takeoffInProgress', () => {
      const takeoffInProgress = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
      } as TakeoffInProgress;
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));
      expect(createComponent().takeoffInProgress()).toBe(sharedGraphicalTakeoffApi.takeoffInProgress());
    });
  });

  describe('snackbarConfig', () => {
    [false, true].forEach((isLinkToEstimatingStep) => {
      it('should set the snackbar config if takeoff in progress and multi-page run is not', () => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(
          signal({
            isLinkToEstimatingStep,
            takeoffId: 'test-takeoffId',
          } as TakeoffInProgress)
        );
        jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockImplementation(signal(false));

        expect(createComponent().snackbarConfig()).toEqual({
          id: 'takeoffInProgressSnackbar',
          content: isLinkToEstimatingStep
            ? 'sharedAnnotations.linkTakeoff.linkToEstimatingToast'
            : 'sharedAnnotations.linkTakeoff.drawNewAnnotationAndCommit',
          type: 'snack-info' as const,
          cancelBtnText: 'sharedAnnotations.linkTakeoff.cancel',
        });
      });
    });

    it('should NOT set the snackbar config if multi-page run is in progress', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal({} as TakeoffInProgress));
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockImplementation(signal(true));

      expect(createComponent().snackbarConfig()).toEqual(undefined);
    });

    it('should NOT set the snackbar config if takeoff in NOT progress', () => {
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress')
        .mockImplementation(signal(undefined as TakeoffInProgress));
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockImplementation(signal(false));

      expect(createComponent().snackbarConfig()).toEqual(undefined);
    });
  });

  describe('effects', () => {
    describe('takeoffInProgress effect', () => {
      it('should do nothing if takeoffInProgress is undefined', () => {
        createComponent();
        expect(sharedGraphicalTakeoffApi.cancelRun).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('should do nothing if isLinkToEstimatingStep is the same as in user settings', () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress;
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === isLinkToEstimatingStep_settingsKey) {
            return signal(true);
          }
          return signal(defaultValue);
        });

        createComponent();
        expect(sharedGraphicalTakeoffApi.cancelRun).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('if can draw, should update isLinkToEstimatingStep if different from user settings', () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: false,
          takeoffId: 'test-takeoffId',
        } as TakeoffInProgress;
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === isLinkToEstimatingStep_settingsKey) {
            return signal(true);
          }
          return signal(defaultValue);
        });

        createComponent();

        expect(component.isLinkedToEstimatingStepSetting()).toBeTrue();
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          ...takeoffInProgress,
          isLinkToEstimatingStep: true,
        });
      });
    });
  });

  describe('setIsLinkToEstimatingStep()', () => {
    [true, false].forEach((value) => {
      it(`should set isLinkToEstimatingStep to ${value}`, () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress;

        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

        createComponent().setIsLinkToEstimatingStep(value);

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
        expect(component.isLinkedToEstimatingStepSetting()).toEqual(value);
        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          ...takeoffInProgress,
          isLinkToEstimatingStep: value,
        });
      });
    });
  });

  describe('cancelRun()', () => {
    it('should cancel run with false', () => {
      createComponent().cancelRun();

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(false);
    });
  });
});
