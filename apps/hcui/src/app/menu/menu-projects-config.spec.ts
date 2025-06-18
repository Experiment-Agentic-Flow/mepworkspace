import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
} from '@hcworkspace/shared/application-settings/data-access';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MyContentMenuService } from '../services/my-content-menu.service';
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
    contacts() {
      return <any>{ id: 'menuContacts' };
    },
    settings() {
      return <any>{ id: 'menuSettings' };
    },
    myDistributors() {
      return { id: 'menuMyDistributors' } as Menu;
    },
  };

  const myContentMenuServiceStub = {
    myContentManagement$: of({ id: 'menuMycontent' } as Menu),
  };

  const projectsFacadeStub = {
    selectedProjectId$: of(undefined),
  };

  const myAllEstimatesMenuServiceStub = {
    allEstimatesManagement$: of([{ id: 'menuAllEstimates' } as Menu]),
  };

  beforeEach(() => {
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
          provide: MyContentMenuService,
          useFactory: () => MockService(MyContentMenuService, myContentMenuServiceStub),
        },
        {
          provide: AllEstimatesMenuService,
          useFactory: () => MockService(AllEstimatesMenuService, myAllEstimatesMenuServiceStub),
        },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(MenuProjectsConfig);
    expect(config).toBeTruthy();
  });

  it('should get the home menu with all estimates, projects and documentmanager', () => {
    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(5);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');

  });

  ['123456', undefined, null, ''].forEach((projectId) => {
    it(
      'should include the attachments menu in the following scenarios (hasProjectAttachmentsFeature, projectId)', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProjectId$ = of(projectId);

        const config = TestBed.inject(MenuProjectsConfig);

        const emissions = [];
        config.menuOptions$.subscribe((v) => {
          emissions.push(v);
        });

        expect(emissions[0].menuTop.length).toEqual(5);
        expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
      }
    );
  });


  ['123456', null, ''].forEach((projectId) => {
    it(`should not include the attachments menu when projectId is ${projectId}`, () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(projectId);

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
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('noproject');

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(4);
    expect(emissions[0].menuTop[2]).toBeUndefined();
  });

  it('should append the projectId to the estimates link', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('123456');

    const config = TestBed.inject(MenuProjectsConfig);

    const emissions = [];
    config.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(5);
    expect(emissions[0].menuTop[3].link).toEqual('/123456/estimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
  });

  it('should set the four menuBottomItems correctly', () => {
      const subject = TestBed.inject(MenuProjectsConfig);

      const emissions: MenuOptions[] = [];
      subject.menuOptions$.subscribe((opt: MenuOptions) => {
        emissions.push(opt);
      });

      expect(emissions.length).toBeGreaterThan(0);

      expect(emissions[0].menuBottom.length).toEqual(4);
      expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
      expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
      expect(emissions[0].menuBottom[2].id).toEqual('menuContacts');
      expect(emissions[0].menuBottom[3].id).toEqual('menuSettings');
  });

});
