import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TakeoffInProgressComponent } from './takeoff-in-progress.component';
import { LinkToEstimatingComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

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
      get userSettings() {
        return signal(undefined);
      },
      updateUserSettings: jest.fn().mockImplementation(),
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

  describe('isLinkedToEstimatingStep', () => {
    it('should be undefined if userSettings is undefined', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal(undefined));
      expect(createComponent().isLinkedToEstimatingStepSetting()).toBeUndefined();
    });
    it('should be undefined if userSettings does not have isLinkToEstimatingStep key', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal({ someOtherKey: true }));
      expect(createComponent().isLinkedToEstimatingStepSetting()).toBeUndefined();
    });
    it('should be the value of isLinkToEstimatingStep in userSettings', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal({ isLinkToEstimatingStep: true }));
      expect(createComponent().isLinkedToEstimatingStepSetting()).toBeTrue();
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
        const userSettings = signal({ ['isLinkToEstimatingStep']: true });
        jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(userSettings);

        createComponent();
        expect(sharedGraphicalTakeoffApi.cancelRun).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('if can draw, should update isLinkToEstimatingStep if different from user settings', () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: false,
          takeoffId: 'test-takeoffId',
          canDraw: true,
        } as TakeoffInProgress;
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

        const userSettings = { ['isLinkToEstimatingStep']: true };
        jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal(userSettings));

        createComponent();

        expect(component.isLinkedToEstimatingStepSetting()).toBeTrue();
        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('isLinkToEstimatingStep', true);
        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          ...takeoffInProgress,
          isLinkToEstimatingStep: true,
        });
      });

      it('if CANNOT draw, should NOT update isLinkToEstimatingStep if different from user settings', () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: false,
          takeoffId: 'test-takeoffId',
          canDraw: false,
        } as TakeoffInProgress;
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

        const userSettings = { ['isLinkToEstimatingStep']: true };
        jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal(userSettings));

        createComponent();

        expect(component.isLinkedToEstimatingStepSetting()).toBeTrue();
        expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalledWith('isLinkToEstimatingStep', true);
      });
    });
  });

  describe('setIsLinkToEstimatingStep()', () => {
    [true, false].forEach((value) => {
      it(`should set isLinkToEstimatingStep to ${value}`, () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: false,
          canDraw: true,
        } as TakeoffInProgress;

        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

        createComponent().setIsLinkToEstimatingStep(value);

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('isLinkToEstimatingStep', value);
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
