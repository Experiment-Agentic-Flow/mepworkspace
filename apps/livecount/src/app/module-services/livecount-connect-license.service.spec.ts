import { TestBed } from '@angular/core/testing';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ConnectLicense } from '@hcworkspace/shared/platform/projects/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

describe('LivecountConnectLicenseService', () => {
  let licenseFacade: LicenseFacade;
  let projectsFacade: ProjectsFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
      license$: of({ features: [] } as TrimbleLicense),
    });

    projectsFacade = MockService(ProjectsFacade);

    TestBed.configureTestingModule({
      providers: [
        LivecountConnectLicenseService,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
      ],
    });
  });

  describe('enableTrimbleConnectProjects$', () => {
    it('should return true if feature flag for Projects is on, user has named license and has valid connect license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });

    it('should return false if feature flag for Projects is on, user has named license and does not have a valid connect license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 1 }] as ConnectLicense[]));
      
      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return true if feature flag for Projects is on, user has named license, has valid connect license and maxProjects value is increased', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 100000 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });

    it('should return false if feature flag for Projects is off', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: false } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-NAME'] } as TrimbleLicense);

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return true if feature flag for Projects is on, user has pooled license and has valid connect license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(true);
        done();
      });
    });

    it('should return false if feature flag for Projects is on and user has Classic v15 or Accubid Enterprise pooled license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-LC-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 99999 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should take the connect licenses only once if feature flag for Projects is on and user has pooled license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      const licenseBehaviorSubject = new BehaviorSubject({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      licenseFacade.license$ = licenseBehaviorSubject;
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 1 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);
      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
      });

      licenseBehaviorSubject.next({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        expect(projectsFacade.getConnectLicenses).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should return false if feature flag for Projects is on, user has pooled license and has not valid connect license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([{ maxProjects: 90000 }] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return false if feature flag for Projects is on, user has pooled license and has not connect license', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of({ features: ['FEA-MEP-ANYW-CORE-POOL'] } as TrimbleLicense);
      spyOn(projectsFacade, 'getConnectLicenses').and.returnValue(of([] as ConnectLicense[]));

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });

    it('should return false when licenses are NOT loaded', (done) => {
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);
      licenseFacade.license$ = of(undefined);

      const subject = TestBed.inject(LivecountConnectLicenseService);

      subject.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableTrimbleConnectProjects) => {
        expect(enableTrimbleConnectProjects).toEqual(false);
        done();
      });
    });
  });
});
