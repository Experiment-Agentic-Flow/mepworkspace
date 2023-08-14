import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import {EMPTY, of} from 'rxjs';
import { SearchFeatureStateService } from './search-feature-state.service';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { DiscoveryDataAccessConfig } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { featureScopeName } from 'libs/sxui/manage-contractors/feature/src/lib/transloco.scope';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MockService } from "ng-mocks";
import {CompanySettings} from "@hcworkspace/data-models/estimate-models";
import {provideMockStore} from "@ngrx/store/testing";

describe('Service: SearchStateService', () => {
  const config: DiscoveryDataAccessConfig = <any>{};

  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      featureFlagData$: EMPTY,
    };

    const appSettingsFacadeStub = <ApplicationSettingsFacade>{
      applicationSettings$: of(<CompanySettings>{}),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        SearchFeatureStateService,
        provideMockStore({}),
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DiscoveryDataAccessConfig, useFactory: () => config }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('isSearchItemEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { SX_SearchItemForBoms: value } });
        const subject = TestBed.inject(SearchFeatureStateService);
        expect(subject.isSearchItemEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
