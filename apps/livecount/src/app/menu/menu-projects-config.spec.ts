import { inject, TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';
import { MenuProjectsConfig } from './menu-projects-config';

describe('MenuProjectsConfig', () => {
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let licenseFacade: LicenseFacade;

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
    separator() {
      return <Menu>{ isSeparator: true };
    },
  };

  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      hasIdToken$: EMPTY,
    });
    spyOnAllFunctions(mepAuthenticateFacade);

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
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

    it('should get the top menu with Projects, Jobs and Document Manager if feature flag for Projects is on', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(4);
      expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[1].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[2].id).toEqual('menuJobs');
      expect(emissions[0].menuTop[3].id).toEqual('menuDocumentManager');
    });

    it('should get the top menu with Jobs if feature flag for Projects is off', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: false } as FeatureToggleData);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(1);
      expect(emissions[0].menuTop[0].id).toEqual('menuJobs');
    });

    it(`should get the top menu with only Jobs if feature flags for Projects and Document Manager are not set`, () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({} as FeatureToggleData);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(1);
      expect(emissions[0].menuTop[0].id).toEqual('menuJobs');
    });
  });

  describe('if not in browser mode', () => {
    beforeEach(() => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);
    });

    it('should get the top menu with Projects, Jobs and Document Manager if feature flag for Projects is on', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(1);
      expect(emissions[0].menuTop[0].id).toEqual('menuDocumentManager');
    });

    it('should get the top menu with Jobs if feature flag for Projects is off', () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: false } as FeatureToggleData);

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
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: true } as FeatureToggleData);

    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(1);
    expect(emissions[0].menuBottom[0].id).toEqual('menuSettings');
  });
});
