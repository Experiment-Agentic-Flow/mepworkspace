import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ConnectLicense } from '@hcworkspace/shared/platform/projects/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('LivecountConnectLicenseService', () => {
  let licenseFacade: LicenseFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let projectsFacade: ProjectsFacade;
  let featureFlagsApi: FeatureFlagsApi;

  let validAuthentication$: BehaviorSubject<boolean>;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      license$: of({ features: [] } as TrimbleLicense),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,     
    });

    validAuthentication$ = new BehaviorSubject(true);
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      validAuthentication$,
    });

    projectsFacade = MockService(ProjectsFacade);

    TestBed.configureTestingModule({
      providers: [
        LivecountConnectLicenseService,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  describe('enableTrimbleConnectProjects$', () => {
    it('should return true if LC_TrimbleConnectProjects_OptOut is false, user has named license and has valid connect license', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });

    it('should return false if LC_TrimbleConnectProjects_OptOut is false, user has named license and does not have a valid connect license', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 1 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return true if LC_TrimbleConnectProjects_OptOut is false, user has named license, has valid connect license and maxProjects value is increased', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 100000 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });

    it('should return false if LC_TrimbleConnectProjects_OptOut is false, user has named license, and it fails to get connect licenses', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(throwError('😥'));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return false opt-out flag is on', (done) => {
      featureFlagsApi.featureFlagData$ = of({
        LC_TrimbleConnectProjects_OptOut: true,
      } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 100000 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should not get connect licenses until authentication is valid', fakeAsync(() => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));
      validAuthentication$.next(false);

      const subject = TestBed.inject(LivecountConnectLicenseService);

      let result = undefined as boolean;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        result = enableTrimbleConnectProjects;
      });

      tick();
      expect(projectsFacade.getConnectLicenses).not.toHaveBeenCalled();
      expect(result).toBe(undefined);

      validAuthentication$.next(true);

      tick();
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalled();
      expect(result).toBe(true);
    }));

    it('should return true if LC_TrimbleConnectProjects_OptOut is false, user has pooled license and has valid connect license', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });

    it('should return false if LC_TrimbleConnectProjects_OptOut is false, user has Classic v15 or Accubid Enterprise pooled license', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    [
      { type: ['FEA-LC-CORE-NAME'], maxProjects: 99999, expectedValue: true },
      { type: ['FEA-MEP-ANYW-CORE-POOL'], maxProjects: 1, expectedValue: false },
      { type: ['FEA-MEP-ANYW-CORE-POOL'], maxProjects: 99999, expectedValue: true },
    ].forEach((license) => {
      it('should take the connect licenses only once', (done) => {
        featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
        const licenseBehaviorSubject = new BehaviorSubject({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
        licenseFacade.license$ = licenseBehaviorSubject;
        spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(
          of([{ maxProjects: license.maxProjects }] as ConnectLicense[])
        );

        const subject = TestBed.inject(LivecountConnectLicenseService);
        subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
          expect(enableTrimbleConnectProjects).toEqual(license.expectedValue);
        });

        licenseBehaviorSubject.next({ features: license.type } as TrimbleLicense);

        subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
          expect(enableTrimbleConnectProjects).toEqual(license.expectedValue);
          expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
          done();
        });
      });
    });

    it('request successful - should launch the request on the first subscribe, on the second subscribe should not launch another request and waiting for the promise to be resolved and on the third subscribe the promised should be resolved and the value from the request is returned, not launching another request', fakeAsync(() => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      const licenseBehaviorSubject = new BehaviorSubject({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      licenseFacade.license$ = licenseBehaviorSubject;

      const getConnectLicensesS = new Subject<ConnectLicense[]>();
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(getConnectLicensesS);

      const subject = TestBed.inject(LivecountConnectLicenseService);

      const expectedResult = [{ maxProjects: 99999 }];

      let result1 = undefined;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        // request launch request to get connect licenses
        result1 = enableTrimbleConnectProjects;
      });
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result1).not.toBeDefined(); // the request is not completed yet

      let result2 = undefined;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        // the second subscription should use the promise from the first and only request
        result2 = enableTrimbleConnectProjects;
      });
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result2).not.toBeDefined(); // the promise is not resolved yet

      getConnectLicensesS.next(expectedResult as ConnectLicense[]);
      tick();
      expect(result1).toBe(true); // request complete
      expect(result2).toBe(true); // promise complete

      let result3 = undefined;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        // the second subscription should use the promise from the first and only request
        result3 = enableTrimbleConnectProjects;
      });
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result3).toBe(true); // promise is already resolved
    }));

    it('request failed - should launch the request on the first subscribe, on the second subscribe should not launch another request and waiting for the promise to be resolved and on the third subscribe the promised should be resolved and the value from the request is returned, not launching another request', fakeAsync(() => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      const licenseBehaviorSubject = new BehaviorSubject({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      licenseFacade.license$ = licenseBehaviorSubject;

      const getConnectLicensesS = new Subject<ConnectLicense[]>();
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(getConnectLicensesS);

      const subject = TestBed.inject(LivecountConnectLicenseService);

      let result1 = undefined;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        // request launch request to get connect licenses
        result1 = enableTrimbleConnectProjects;
      });
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result1).not.toBeDefined(); // the request is not completed yet

      let result2 = undefined;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        // the second subscription should use the promise from the first and only request
        result2 = enableTrimbleConnectProjects;
      });
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result2).not.toBeDefined(); // the promise is not resolved yet

      getConnectLicensesS.error('😥');
      tick();
      expect(result1).toBe(false); // request complete
      expect(result2).toBe(false); // promise complete

      let result3 = undefined;
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        // the second subscription should use the promise from the first and only request
        result3 = enableTrimbleConnectProjects;
      });
      expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
      expect(result3).toBe(false); // promise is already resolved
    }));

    it('should return false if LC_TrimbleConnectProjects_OptOut is false, user has pooled license and has not valid connect license', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 90000 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return false if LC_TrimbleConnectProjects_OptOut is false, user has pooled license and has not connect license', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return false when licenses are NOT loaded', (done) => {
      featureFlagsApi.featureFlagData$ = of({ LC_TrimbleConnectProjects_OptOut: false } as FeatureToggleData);
      licenseFacade.license$ = of(undefined);

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });
  });
});
