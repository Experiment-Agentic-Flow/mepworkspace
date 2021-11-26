import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MenuDefinition } from './menu-definition';
import { MenuProjectsConfig } from './menu-projects-config';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { using } from 'jasmine-test-cases';

describe('MenuProjectsConfig', () => {
  beforeEach(() => {
    const menuDefinitionOverrides = {
      projects() {
        return <any>{ id: 'menuProjects' };
      },
      estimates() {
        return <any>{ id: 'menuEstimates', link: '/estimates' };
      },
      attachments() {
        return <any>{ id: 'menuAttachments' };
      },
      myDistributors() {
        return <any>{ id: 'menuMyDistributors'};
      }
    };

    const projectsFacadeStub = {
      selectedProjectId$: of(undefined)
    }

    TestBed.configureTestingModule({
      providers: [
        MenuProjectsConfig,
        {
          provide: MenuDefinition,
          useFactory: () => MockService(MenuDefinition, menuDefinitionOverrides),
        },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureProjects$: of(false),
              featureDistributorManagement$: of(false),
            }),
        },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) }
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(MenuProjectsConfig);
    expect(config).toBeTruthy();
  });

  it('should get the home menu with projects when featureProjects$ is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);
    licenseFacade.featureDistributorManagement$ = of(false);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu with estimates when featureProjects$ is false', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);
   licenseFacade.featureDistributorManagement$ = of(false);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(2);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  using
  .cases([true, '123456'],[true, '123456'],[true, undefined], [true, null], [true, ""])
  .it('should include the attachments menu in the following scenarios (hasProjectAttachmentsFeature, projectId)',
  (hasProjectAttachmentsFeature, projectId) => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);
    licenseFacade.featureDistributorManagement$ = of(false);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of(projectId);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(2);
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  ["123456", null, ""].forEach((projectId) => {
  it(`should not include the attachments menu when projectId is ${projectId}`,() => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);
    licenseFacade.featureDistributorManagement$ = of(false);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of(projectId);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    console.log(emissions[0])
    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[1]).toBeUndefined();
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
  });
  });

  it(`should not include the attachments menu when projectId is 'noproject'`,() => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);
    licenseFacade.featureDistributorManagement$ = of(false);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('noproject');

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    console.log(emissions[0])
    expect(emissions[0].menuTop.length).toEqual(3);
    expect(emissions[0].menuTop[1]).toBeUndefined();
  });

  it('should get the bottom menu with distributor management in the second position when featureDistributorManagement is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);
    licenseFacade.featureDistributorManagement$ = of(true);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(3);
    expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
  });

  it('should append the projectId to the estimates link if featureProjects$ is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of("123456");

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[2].link).toEqual('/estimates/123456');
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });
});
