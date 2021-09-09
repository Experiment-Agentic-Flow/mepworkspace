import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MenuDefinition } from './menu-definition';
import { MenuProjectsConfig } from './menu-projects-config';

describe('MenuProjectsConfig', () => {
  beforeEach(() => {
    const menuDefinitionOverrides = {
      projects() {
        return <any>{ id: 'menuProjects' };
      },
      estimates() {
        return <any>{ id: 'menuEstimates' };
      },
      attachments() {
        return <any>{ id: 'menuAttachments' };
      },
      myDistributors() {
        return <any>{ id: 'menuMyDistributors'};
      }
    };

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
              featureProjectAttachments$: of(false),
              featureDistributorManagement$: of(false),
            }),
        },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(MenuProjectsConfig);
    expect(config).toBeTruthy();
  });

  it('should get the home menu with projects when featureProjects is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);
    licenseFacade.featureProjectAttachments$ = of(false);
    licenseFacade.featureDistributorManagement$ = of(false);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(3);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu with estimates when featureProjects is false', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);
    licenseFacade.featureProjectAttachments$ = of(false);
    licenseFacade.featureDistributorManagement$ = of(false);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu with attachments when featureProjectAttachments is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);
    licenseFacade.featureProjectAttachments$ = of(true);
    licenseFacade.featureDistributorManagement$ = of(false);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(2);
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the bottom menu with distributor management in the second position when featureDistributorManagement is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);
    licenseFacade.featureProjectAttachments$ = of(true);
    licenseFacade.featureDistributorManagement$ = of(true);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(3);
    expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
  });
});
