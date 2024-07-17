import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedEstimatingGraphicalTakeoffMainFeatureStateService } from './shared-estimating-graphical-takeoff-main-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('SharedEstimatingGraphicalTakeoffMainFeatureStateService', () => {
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;

  beforeEach(() => {

    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of({
        canvasSettings: {
          canvasWidth: 100,
          canvasHeight: 100,
        },
      }),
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

    expect(service.canDeleteLinkedAnnotations()).toBeTrue();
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
});

