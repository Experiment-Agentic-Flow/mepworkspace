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
import { MenuProjectsConfig } from './menu-projects-config';

describe('MenuProjectsConfig', () => {
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let allJobsService: AllJobsMenuService;

  const menuDefinitionStub = {
    jobs() {
      return <Menu>{ id: 'menuJobs' };
    },
    attachments() {
      return <Menu>{ id: 'menuDocumentManager', link: '/attachments' };
    },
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
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      hasIdToken$: EMPTY,
    });
    spyOnAllFunctions(mepAuthenticateFacade);

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: of(false),
    });

    allJobsService = MockService(AllJobsMenuService);
    spyOnAllFunctions(allJobsService);
    allJobsService.allJobsMenu$ = of([menuDefinitionStub.allJobs()]);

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

  it('should create', inject([MenuProjectsConfig], (service: MenuProjectsConfig) => {
    expect(service).toBeTruthy();
  }));

  describe('if in browser mode', () => {
    beforeEach(() => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(true);
    });

    it('should get the top menu with AllJobs, Projects, Jobs and Document Manager if feature flag for Projects is on', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(5);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
      expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[3].id).toEqual('menuJobs');
      expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    });

    it('should get the top menu with AllJobs, Jobs if feature flag for Projects is off', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(2);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
      expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    });
  });

  describe('if not in browser mode', () => {
    beforeEach(() => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);
    });

    it('should get the top menu with Document Manager if feature flag for Projects is on', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(1);
      expect(emissions[0].menuTop[0].id).toEqual('menuDocumentManager');
    });

    it('should get empty the top menu if feature flag for Projects is off', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(0);
    });
  });

  it('should get the bottom menu with settings', () => {
    const subject = TestBed.inject(MenuProjectsConfig);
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
