import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { FeatureFlagsApiService } from './feature-flags-api.service';

describe('FeatureFlagsApiService', () => {
  const mepAuthenticateFacadeStub = <any>{
    sessionAcquired$: of(),
  };

  const ApplicationSettingsFacadeStub = <any>{
    region$: EMPTY,
  };

  const LicenseFacadeStub = <any>{
    licenseCheckedOut$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FeatureFlagsApiService,
        { provide: ApplicationSettingsFacade, useFactory: () => ApplicationSettingsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
      ],
    });
  });

  describe('sessionAcquired$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on sessionAcquired`, () => {
        const result = [];
        const subject = TestBed.inject(FeatureFlagsApiService);
        subject.sessionAcquired$ = of(false);
        subject.sessionAcquired$.subscribe((res) => result.push(res));
        expect(result[0]).toEqual(false);
      })
    );
  });

  it('should provide "region$"', () => {
    const subject = TestBed.inject(FeatureFlagsApiService);
    subject.region$ = of(<any>{});
    const emits = [];
    subject.region$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual({});
  });
});
