import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { AllJobsMenuService } from './all-jobs-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { BehaviorSubject, EMPTY, of, skip } from 'rxjs';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { signal } from '@angular/core';

describe('AllJobsMenuService', () => {
  let subject: AllJobsMenuService;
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
      enableTrimbleConnectProjects$: new BehaviorSubject<boolean>(false),
    });

    authenticateApi = MockService(AuthenticateApi, {
      hasIdToken$: new BehaviorSubject<boolean>(false),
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

    subject = TestBed.inject(AllJobsMenuService);
  });

  it('should be created', () => {
    // const subject = TestBed.inject(AllJobsMenuService);
    expect(subject).toBeTruthy();
  });

  it('should initialize allJobsMenu$ with an empty array when feature flag is false', (done) => {
    // const subject = TestBed.inject(AllJobsMenuService);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
    (livecountConnectLicenseService.enableTrimbleConnectProjects$ as BehaviorSubject<boolean>).next(false);
    (authenticateApi.hasIdToken$ as BehaviorSubject<boolean>).next(false);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
      done();
    });
  });

  it('should return allJobs when FF is true and comes from browser app with connect license', () => {
    featureFlagsApi.getFlagStatus = () => signal(true);
    //jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
    (livecountConnectLicenseService.enableTrimbleConnectProjects$ as BehaviorSubject<boolean>).next(true);
    (authenticateApi.hasIdToken$ as BehaviorSubject<boolean>).next(true);

    const subject = TestBed.inject(AllJobsMenuService);

    const emits = [];
    subject.allJobsMenu$.subscribe((e) => {
      console.log('e', e);
      emits.push(e);
    });

    //setTimeout(() => {
    // subject.allJobsMenu$.subscribe((menu) => {
    //  // if (menu.length > 0) {
    //     expect(menu[0].id).toBe('menuAllJobs');
    //     done();
    //  // }
    //   //expect(menu[0].id).toBe('menuAllJobs');

    // });
    //}, 0);
  });

  it('should return an empty array when FF is true and comes from browser app but with no connect license', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
    (livecountConnectLicenseService.enableTrimbleConnectProjects$ as BehaviorSubject<boolean>).next(false);
    (authenticateApi.hasIdToken$ as BehaviorSubject<boolean>).next(true);

    // featureFlagsApi.getFlagStatus = () => signal(true);
    // livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
    // authenticateApi.hasIdToken$ = of(true);

    //  const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
    });
  });

  it('should return an empty array when FF is true but does not come from browser app with connect license', () => {
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
    (livecountConnectLicenseService.enableTrimbleConnectProjects$ as BehaviorSubject<boolean>).next(false);
    (authenticateApi.hasIdToken$ as BehaviorSubject<boolean>).next(false);

    // featureFlagsApi.getFlagStatus = () => signal(true);
    // livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
    // authenticateApi.hasIdToken$ = of(false);

    //  const subject = TestBed.inject(AllJobsMenuService);

    subject.allJobsMenu$.subscribe((menu) => {
      expect(menu).toEqual([]);
    });
  });
});
