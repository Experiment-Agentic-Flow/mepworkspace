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

  it('should get the Home menu with Projects and Jobs when LiveCount is in browser mode and feature flag for projects is on', () => {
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

    expect(emissions[0].menuTop.length).toEqual(3);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].id).toEqual('menuJobs');
  });

  [
    [false, true],
    [true, false],
    [false, false],
  ].forEach((values) =>
    it(`should get the home menu with only Jobs when LiveCount is ${
      values[0] ? '' : 'not'
    } in browser mode and feature flag for projects is ${values[1]}`, () => {
      const subject = TestBed.inject(MenuProjectsConfig);
      const emissions = [];
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(values[0]);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ LC_TrimbleConnectProjects: values[1] } as FeatureToggleData);

      const menuOptions = subject.getMenuItems();
      menuOptions.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(1);
      expect(emissions[0].menuTop[0].id).toEqual('menuJobs');
    })
  );

  it('should get the home menu with settings', () => {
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
