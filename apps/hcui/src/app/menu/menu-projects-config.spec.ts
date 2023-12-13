import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
} from '@hcworkspace/shared/application-settings/data-access';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { LoggerConfigService } from '@hcworkspace/shared/legacy/logger';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { StoreModule } from '@ngrx/store';
import { using } from 'jasmine-test-cases';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { MenuDefinition } from './menu-definition';
import { MenuProjectsConfig } from './menu-projects-config';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';

const config: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
};

describe('MenuProjectsConfig', () => {
  const menuDefinitionOverrides = {
    projects() {
      return <any>{ id: 'menuProjects' };
    },
    estimates() {
      return <any>{ id: 'menuEstimates', link: '/estimates' };
    },
    attachments() {
      return <any>{ id: 'menuDocumentManager' };
    },
    allEstimates() {
      return { id: 'menuAllEstimates' } as Menu;
    },
  };

  const myDistributorsMenuServiceStub = {
    distributorManagement$: of([]),
  };

  const myContentMenuServiceStub = {
    myContentManagement$: of({ id: 'menuMycontent' } as Menu),
  };

  const projectsFacadeStub = {
    selectedProjectId$: of(undefined),
  };

  let myAllEstimatesMenuServiceStub;

  beforeEach(() => {
    myAllEstimatesMenuServiceStub = {
      allEstimatesManagement$: of([]),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        MenuProjectsConfig,
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        {
          provide: MenuDefinition,
          useFactory: () => MockService(MenuDefinition, menuDefinitionOverrides),
        },
        {
          provide: MyDistributorsMenuService,
          useFactory: () => MockService(MyDistributorsMenuService, myDistributorsMenuServiceStub),
        },
        {
          provide: MyContentMenuService,
          useFactory: () => MockService(MyContentMenuService, myContentMenuServiceStub),
        },
        {
          provide: AllEstimatesMenuService,
          useFactory: () => MockService(AllEstimatesMenuService, myAllEstimatesMenuServiceStub),
        },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureDistributorManagement$: of(false),
            }),
        },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) },
        { provide: LoggerConfigService, useValue: {} },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(MenuProjectsConfig);
    expect(config).toBeTruthy();
  });

  it('should get the home menu with projects', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDistributorManagement$ = of(false);

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[3].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu with all estimates, projects and documentmanager when allEstimatesManagement$ contains menuAllEstimates', () => {
    myAllEstimatesMenuServiceStub.allEstimatesManagement$ = of([{ id: 'menuAllEstimates' } as Menu]);
    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(5);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu without all estimates when allEstimatesManagement$ is empty array', () => {
    myAllEstimatesMenuServiceStub.allEstimatesManagement$ = of([]);
    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[0].id).not.toEqual('menuAllEstimates');
  });


  using
    .cases([true, '123456'], [true, '123456'], [true, undefined], [true, null], [true, ''])
    .it(
      'should include the attachments menu in the following scenarios (hasProjectAttachmentsFeature, projectId)',
      (hasProjectAttachmentsFeature, projectId) => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDistributorManagement$ = of(false);

        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProjectId$ = of(projectId);

        const config = TestBed.inject(MenuProjectsConfig);

        const emissions = [];
        config.menuOptions$.subscribe((v) => {
          emissions.push(v);
        });

        expect(emissions[0].menuTop.length).toEqual(4);
        expect(emissions[0].menuTop[3].id).toEqual('menuDocumentManager');
        expect(emissions[0].menuBottom.length).toEqual(2);
      }
    );

  ['123456', null, ''].forEach((projectId) => {
    it(`should not include the attachments menu when projectId is ${projectId}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDistributorManagement$ = of(false);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(projectId);

      const config = TestBed.inject(MenuProjectsConfig);

      const emissions = [];
      config.menuOptions$.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(4);
      expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[1]).toBeUndefined();
      expect(emissions[0].menuTop[3].id).toEqual('menuDocumentManager');
    });
  });

  ['123456', null, ''].forEach((projectId) => {
    it(`should not include the attachments menu when projectId is ${projectId} when allEstimatesManagement$ contains menuAllEstimates`, () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(projectId);

      myAllEstimatesMenuServiceStub.allEstimatesManagement$ = of([{ id: 'menuAllEstimates' } as Menu]);

      const config = TestBed.inject(MenuProjectsConfig);

      const emissions = [];
      config.menuOptions$.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(5);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
      expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[2]).toBeUndefined();
      expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    });
  });

  it(`should not include the attachments menu when projectId is 'noproject'`, () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDistributorManagement$ = of(false);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('noproject');

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(3);
    expect(emissions[0].menuTop[1]).toBeUndefined();
  });

  it('should append the projectId to the estimates link', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('123456');

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[2].link).toEqual('/123456/estimates');
    expect(emissions[0].menuTop[3].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });
});
