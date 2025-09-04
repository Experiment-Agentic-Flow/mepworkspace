import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { LinkTakeoffComponent } from './link-takeoff.component';

describe('LinkTakeoffComponent', () => {
  let component: LinkTakeoffComponent;
  let fixture: ComponentFixture<LinkTakeoffComponent>;

  let canvasManager: CanvasManager;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let userSettingsApi: UserSettingsApi;

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress() {
        return signal(undefined);
      },
      startTakeoff: jest.fn().mockName('startTakeoff'),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      get userSettings() {
        return signal(undefined);
      },
      updateUserSettings: jest.fn().mockImplementation(),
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
      declarations: [LinkTakeoffComponent],
      providers: [
        { provide: CanvasManager, useValue: canvasManager },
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
    fixture = TestBed.createComponent(LinkTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('takeoffInProgress should be graphicalTakeoffApi.takeoffInProgress', () => {
    const takeoffInProgress = {
      isLinkToEstimatingStep: false,
      takeoffId: 'test-takeoffId',
    } as TakeoffInProgress;
    jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));
    expect(createComponent().takeoffInProgress()).toBe(sharedGraphicalTakeoffApi.takeoffInProgress());
  });

  describe('isLinkedToEstimatingStep', () => {
    it('should be undefined if userSettings is undefined', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal(undefined));
      expect(createComponent().isLinkedToEstimatingStep()).toBeUndefined();
    });
    it('should be undefined if userSettings does not have isLinkToEstimatingStep key', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal({ someOtherKey: true }));
      expect(createComponent().isLinkedToEstimatingStep()).toBeUndefined();
    });
    it('should be the value of isLinkToEstimatingStep in userSettings', () => {
      jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal({ isLinkToEstimatingStep: true }));
      expect(createComponent().isLinkedToEstimatingStep()).toBeTrue();
    });
  });

  describe('effects', () => {
    describe('takeoffInProgress effect', () => {
      it('should do nothing if takeoffInProgress is undefined', () => {
        createComponent();
        expect(canvasManager.cancelRun).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('should do nothing if isLinkToEstimatingStep is the same as in local storage', () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress;
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));
        const userSettings = signal({ ['isLinkToEstimatingStep']: true });
        jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(userSettings);

        createComponent();
        expect(canvasManager.cancelRun).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('should update isLinkToEstimatingStep if different from local storage', () => {
        const takeoffInProgress = {
          isLinkToEstimatingStep: false,
          takeoffId: 'test-takeoffId',
        } as TakeoffInProgress;
        jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

        const userSettings = { ['isLinkToEstimatingStep']: true };
        jest.spyOn(userSettingsApi, 'userSettings').mockImplementation(signal(userSettings));

        createComponent();

        expect(component.isLinkedToEstimatingStep()).toBeTrue();
        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('isLinkToEstimatingStep', true);
        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          ...takeoffInProgress,
          isLinkToEstimatingStep: true,
        });
      });
    });
  });

  describe('cancel()', () => {
    it('should cancel canvas run ', () => {
      const takeoffInProgress = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
      } as TakeoffInProgress;
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

      createComponent().cancel();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelLinkToEstimatingStep).not.toHaveBeenCalled();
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

        expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('isLinkToEstimatingStep', value);
        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          ...takeoffInProgress,
          isLinkToEstimatingStep: value,
        });
      });
    });
  });
});
