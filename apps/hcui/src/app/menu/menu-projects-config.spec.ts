import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MenuDefinition } from './menu-definition';
import { MenuProjectsConfig } from './menu-projects-config';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { using } from 'jasmine-test-cases';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
} from '@hcworkspace/shared/application-settings/data-access';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoggerConfigService } from '@hcworkspace/shared/legacy/logger';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';

const config: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
};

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
    };

    const myDistributorsMenuServiceStub = {
      distributorManagement$: of([]),
    };

    const projectsFacadeStub = {
      selectedProjectId$: of(undefined),
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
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
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
    expect(emissions[0].menuBottom.length).toEqual(2);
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
        expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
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
      expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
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
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });
});
