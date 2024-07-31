import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedEstimatingGraphicalTakeoffMainFeatureStateService  } from './shared-estimating-graphical-takeoff-main-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { environment } from '../../environments/environment';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './shared-estimating-graphical-takeoff-feature-state.service';

describe('SharedEstimatingGraphicalTakeoffMainFeatureStateService', () => {
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;
  let licenseFacade: LicenseFacade;

  beforeEach(() => {

    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of({
        canvasSettings: {
          canvasWidth: 100,
          canvasHeight: 100,
        },
      }),
    });

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: LicenseFacade, useValue: licenseFacade }
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    expect(service).toBeTruthy();
  });
  
  it('Should call canDeleteLinkedAnnotations to toBeFalsy', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    service.canDeleteLinkedAnnotations();

    expect(service.canDeleteLinkedAnnotations()).toBeFalsy();
  });

  it('Should get canvas settings from the sharedGraphicalTakeoffSettingsStateService', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);
    const emits = [];

    service.canvasSettings$.subscribe((canvasSettings) => emits.push(canvasSettings));

    expect(emits[0]).toEqual({
      canvasWidth: 100,
      canvasHeight: 100,
    });
  });

  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });

        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffMainFeatureStateService);

        expect(service.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

});
