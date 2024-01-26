import { TestBed } from '@angular/core/testing';
import { Discriminator } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { HvacSettingsStateService } from './hvac-settings-state.service';

describe('HvacSettingsStateService', () => {

  const applicationSettingsFacadeStub = {
    region$: of(),
  };

  const sharedUserSettingsFacadeStub = {
    userSettings$: of(),
    IsUserSettingsLoaded$: of(true),
    saveUserSettings() { },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HvacSettingsStateService,
        { provide: SharedUserSettingsFacade, useFactory: () => sharedUserSettingsFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HvacSettingsStateService);
    expect(subject).toBeTruthy();
  });


  describe('constructor', () => {

    it('should set the region from applicationSettingsFacade', () => {
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.region$ = hot('a', { a: Discriminator.CA });

      const subject = TestBed.inject(HvacSettingsStateService);

      subject.region$.subscribe((region) => {
        expect(region).toEqual(Discriminator.CA);
      });
    });

    it('should not set the measurementUnit if sharedUserSettingsFacade.IsUserSettingsLoaded$ is false', () => {
      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade);
      sharedUserSettingsFacadeStub.IsUserSettingsLoaded$ = of(false);

      const subject = TestBed.inject(HvacSettingsStateService);

      subject.userSettings$.subscribe((settings) => {
        expect(settings).toBeNull();
      });
    });

    describe('sharedUserSettingsFacade.IsUserSettingsLoaded$ is true', () => {

      let applicationSettingsFacade: ApplicationSettingsFacade;
      let sharedUserSettingsFacadeStub: SharedUserSettingsFacade;

      beforeEach(() => {
        applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade);
        sharedUserSettingsFacadeStub.IsUserSettingsLoaded$ = of(true);
      });

      it('should set the measurementUnit based on the region if no measurementUnit exists', () => {
        applicationSettingsFacade.region$ = hot('a', { a: Discriminator.US });
        sharedUserSettingsFacadeStub.userSettings$ = hot('a', { a: { measurementUnit: null } });

        const subject = TestBed.inject(HvacSettingsStateService);

        subject.userSettings$.subscribe((settings) => {
          expect(settings.measurementUnit).toEqual('UsScale');
        });
      });

      it('should set the measurementUnit based on the region if userSettings is null', () => {
        applicationSettingsFacade.region$ = hot('a', { a: Discriminator.UK });
        sharedUserSettingsFacadeStub.userSettings$ = hot('a', { a: null });

        const subject = TestBed.inject(HvacSettingsStateService);

        subject.userSettings$.subscribe((settings) => {
          expect(settings.measurementUnit).toEqual('MetricScale');
        });
      });

      it('should set the measurementUnit based on the existing measurementUnit if it exists', () => {
        applicationSettingsFacade.region$ = hot('a', { a: Discriminator.UK });
        sharedUserSettingsFacadeStub.userSettings$ = hot('a', { a: { measurementUnit: 'UsScale' } });

        const subject = TestBed.inject(HvacSettingsStateService);

        subject.userSettings$.subscribe((settings) => {
          expect(settings.measurementUnit).toEqual('UsScale');
        });
      });
    });
  });

  describe('saveUserSettings', () => {
    it('should call sharedUserSettingsFacade.saveUserSettings', () => {
      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade) as SharedUserSettingsFacade;
      jest.spyOn(sharedUserSettingsFacadeStub, 'saveUserSettings').mockReturnValue();

      const subject = TestBed.inject(HvacSettingsStateService);
      subject.saveUserSettings(<any>{});

      expect(sharedUserSettingsFacadeStub.saveUserSettings).toHaveBeenCalled();
    });
  });
});
