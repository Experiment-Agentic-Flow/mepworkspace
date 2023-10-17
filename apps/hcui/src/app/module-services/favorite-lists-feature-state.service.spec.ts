import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EMPTY, of } from 'rxjs';
import { FavoriteListsFeatureStateService } from './favorite-lists-feature-state.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('FavoriteListsFeatureStateService', () => {
  beforeEach(() => {
    const applicationSettingsFacadeStub = {
      get applicationSettings$() {
        return of({});
      },
    } as ApplicationSettingsFacade;

    const licenseFacade = {
      featureHvacIndustry$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsFeatureStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(FavoriteListsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('hvacFeatureEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureHvacIndustry$ = of(value);
        const subject = TestBed.inject(FavoriteListsFeatureStateService);
        const emits = [];
        subject.hvacFeatureEnabled$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual(value);
      })
    );
  });
});
