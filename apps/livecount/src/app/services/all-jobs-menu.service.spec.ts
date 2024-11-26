import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { AllJobsMenuService } from './all-jobs-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EMPTY, of } from 'rxjs';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { signal } from '@angular/core';

describe('AllJobsMenuService', () => {
  let featureFlagsApi: FeatureFlagsApi;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let authenticateApi: AuthenticateApi;

  const menuDefinitionStub = {
    allJobs() {
      return <Menu>{ id: 'menuAllJobs', link: '/allJobs' };
    },
  };

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });

    authenticateApi = MockService(AuthenticateApi, {
      hasIdToken$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        AllJobsMenuService,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AllJobsMenuService);
    expect(subject).toBeTruthy();
  });

  it('should initialize allJobsMenu$ with an empty array when feature flag is false', (done) => {
    const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
      done();
    });
  });

  // it('should initialize allJobsMenu$ with an empty array when feature flag is false', fakeAsync(() => {
  //   const subject = TestBed.inject(AllJobsMenuService);

  //   tick(0);
  //   let menu;
  //   subject.allJobsMenu$.subscribe((m) => {
  //     menu = m;
  //   });

  //   expect(menu).toEqual([]);
  // }));

  it('should return allJobs when FF is true and comes from browser app with connect license', (done) => {
    featureFlagsApi.getFlagStatus = () => signal(true);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
    authenticateApi.hasIdToken$ = of(true);

    const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu[0].id).toBe('menuAllJobs');
      done();
    });
  });

  // it('should return allJobs when FF is true and comes from browser app with connect license', fakeAsync(() => {
  //   featureFlagsApi.getFlagStatus = () => signal(true);
  //   livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
  //   authenticateApi.hasIdToken$ = of(true);

  //   const subject = TestBed.inject(AllJobsMenuService);

  //   tick(0);
  //   let menu;
  //   subject.allJobsMenu$.subscribe((m) => {
  //     menu = m;
  //   });

  //   expect(menu[0].id).toBe('menuAllJobs');
  // }));

  it('should return an empty array when FF is true and comes from browser app but with no connect license', (done) => {
    featureFlagsApi.getFlagStatus = () => signal(true);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
    authenticateApi.hasIdToken$ = of(true);

    const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
      done();
    });
  });

  // it('should return an empty array when FF is true and comes from browser app but with no connect license', fakeAsync(() => {
  //   featureFlagsApi.getFlagStatus = () => signal(true);
  //   livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
  //   authenticateApi.hasIdToken$ = of(true);

  //   const subject = TestBed.inject(AllJobsMenuService);

  //   tick(0);
  //   let menu;
  //   subject.allJobsMenu$.subscribe((m) => {
  //     menu = m;
  //   });

  //   expect(menu).toEqual([]);
  // }));

  it('should return an empty array when FF is true but does not come from browser app with connect license', (done) => {
    featureFlagsApi.getFlagStatus = () => signal(true);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
    authenticateApi.hasIdToken$ = of(false);

    const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
      done();
    });
  });

  // it('should return an empty array when FF is true but does not come from browser app with connect license', fakeAsync(() => {
  //   featureFlagsApi.getFlagStatus = () => signal(true);
  //   livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
  //   authenticateApi.hasIdToken$ = of(false);

  //   const subject = TestBed.inject(AllJobsMenuService);

  //   tick(0);
  //   let menu;
  //   subject.allJobsMenu$.subscribe((m) => {
  //     menu = m;
  //   });

  //   expect(menu).toEqual([]);
  // }));
});
