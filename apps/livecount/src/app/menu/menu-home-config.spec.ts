import { inject, TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { AllJobsMenuService } from '../services/all-jobs-menu.service';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  let mepAuthenticateFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let allJobsService: AllJobsMenuService;

  const menuDefinitionStub = {
    settings() {
      return <Menu>{ id: 'menuSettings' };
    },
    projects() {
      return <Menu>{ id: 'menuProjects', link: '/projects' };
    },
    allJobs() {
      return <Menu>{ id: 'menuAllJobs', link: '/allJobs' };
    },
    separator() {
      return <Menu>{ isSeparator: true };
    },
  };
  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of();

    allJobsService = MockService(AllJobsMenuService);
    spyOnAllFunctions(allJobsService);
    allJobsService.allJobsMenu$ = of([menuDefinitionStub.allJobs()]);

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: AllJobsMenuService, useValue: allJobsService },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with AllJobs and Projects when livecount is in browser mode and feature flag for projects is on', () => {
    const subject = TestBed.inject(MenuHomeConfig);
    const emissions = [];
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(3);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
  });

  it('should not get the home menu with AllJobs and Projects when livecount is not in browser mode ', () => {
    const subject = TestBed.inject(MenuHomeConfig);
    const emissions = [];
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(false);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(0);
  });

  it('should get the home menu with settings', () => {
    const subject = TestBed.inject(MenuHomeConfig);
    const emissions = [];
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(1);
    expect(emissions[0].menuBottom[0].id).toEqual('menuSettings');
  });
});
