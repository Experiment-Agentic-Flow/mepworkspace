import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { ProjectComponent } from './project.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { ProjectSettingsComponent } from './project-settings/project-settings/project-settings.component';
import {
  ProjectsFacade,
  ProjectDto,
  ConnectFolderItem,
  ProjectDetails,
  ProjectConfig,
} from '@hcworkspace/ecui/shared/projects/data-access';
import { MockComponent } from 'ng-mocks';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('ProjectComponent', () => {
  let component: ProjectComponent;
  let fixture: ComponentFixture<ProjectComponent>;
  let projectDetails: ProjectDetails;

  beforeEach(async () => {
    const activatedRouteStub = <any>{
      get params() {
        return of({ projectId: '1' });
      },
    };

    const projectsFacadeStub = <any>{
      get projectUpdated$() {
        return of(undefined);
      },
      get getProjectDetails$() {
        return of(projectDetails);
      },
      get getProjectDetailsError$() {
        return of();
      },
      loadAll() {},
      selectProject() {},
      projectDetails() {},
      clearProject() {},
    };

    const authFacadeStub = {
      get sessionToken$() {
        return of({ accessToken: 'accessToken' });
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        FormsModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [ProjectComponent, MockComponent(ProjectSettingsComponent)],
      providers: [
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        {
          provide: ProjectConfig,
          useValue: {
            projectURI: 'http://service/projects',
          },
        },
        { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('projectNameChanged', () => {
    it('should update breadcrumbs when called with a new project name', () => {
      setup();
      component.ngOnInit();

      component.projectNameChanged('updated_project');

      expect(component.breadcrumbItems.length).toBe(2);
    });
  });

  describe('projectSettingsSaved', () => {
    it('should set projectSettingsDataSaved to false when called with false', () => {
      component.projectSettingsSaved(false);

      expect(component.projectSettingsDataSaved).toBe(false);
    });

    it('should set projectSettingsDataSaved to true when called with true', () => {
      component.projectSettingsSaved(true);

      expect(component.projectSettingsDataSaved).toBe(true);
    });
  });

  describe('onCloseSettings', () => {
    it('should set showSettings to false and keep projectSettingsDataSaved false when data was not saved', () => {
      component.projectSettingsSaved(false);
      component.onCloseSettings();

      expect(component.showSettings).toBe(false);
      expect(component.projectSettingsDataSaved).toBe(false);
    });

    it('should set showSettings to false and preserve projectSettingsDataSaved as true when data was saved', () => {
      component.projectSettingsSaved(true);
      component.onCloseSettings();

      expect(component.showSettings).toBe(false);
      expect(component.projectSettingsDataSaved).toBe(true);
    });
  });

  describe('ngOnInit', () => {
    it('should load project details and set breadcrumbs when route params are provided', () => {
      setup();
      component.ngOnInit();

      expect(component.projectDetails).toBeDefined();
      expect(component.project).toBeDefined();
      expect(component.breadcrumbItems.length).toBeGreaterThan(1);
    });

    it('should update breadcrumbs when projectUpdated$ emits an updated project', () => {
      setup();
      component.ngOnInit();

      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacadeStub, 'projectUpdated$', 'get').mockReturnValue(of(projectDetails.project) as any);

      localStorage.setItem('environment_env', 'prod');
      component.ngOnInit();

      expect(component.breadcrumbItems.length).toBeGreaterThan(1);
    });

    it('should call showSettingsPanel when showSettings is true and project details are loaded', () => {
      setup();
      component.showSettings = true;
      const showSettingsPanelSpy = jest.spyOn(component, 'showSettingsPanel');

      component.ngOnInit();

      expect(showSettingsPanelSpy).toHaveBeenCalled();
    });

    it('should show snackbar and navigate to projects when getProjectDetails$ errors', fakeAsync(() => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacadeStub, 'getProjectDetailsError$', 'get').mockReturnValue(of({ message: 'error' }) as any);
      jest.spyOn(projectsFacadeStub, 'getProjectDetails$', 'get').mockReturnValue(of(undefined));

      const routerStub = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(routerStub, 'navigate').mockImplementation(() => Promise.resolve(true));

      fixture = TestBed.createComponent(ProjectComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      tick(1200);

      expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
    }));
  });

  describe('messageController', () => {
    it('should navigate to estimates when folder.selected event fires with estimates folder id as a string', () => {
      setup();
      component.ngOnInit();

      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1');
      const navigateSpy = jest.spyOn(router, 'navigate');

      const event = { action: 'folder.selected', data: [projectDetails.items[1].id] };
      component.messageController(<any>event);

      expect(navigateSpy).toHaveBeenCalledTimes(1);
      expect(navigateSpy).toHaveBeenCalledWith(['/projects/1/estimates']);
    });

    it('should navigate to estimates when folder.selected event fires with estimates folder id as an object', () => {
      setup();
      component.ngOnInit();

      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1');
      const navigateSpy = jest.spyOn(router, 'navigate');

      const event = { action: 'folder.selected', data: [{ id: projectDetails.items[1].id }] };
      component.messageController(<any>event);

      expect(navigateSpy).toHaveBeenCalledTimes(1);
      expect(navigateSpy).toHaveBeenCalledWith(['/projects/1/estimates']);
    });

    it('should not navigate when folder.selected event fires with a non-estimates folder id', () => {
      setup();
      component.ngOnInit();

      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      const event = { action: 'folder.selected', data: [projectDetails.items[0].id] };
      component.messageController(<any>event);

      expect(navigateSpy).not.toHaveBeenCalled();
    });

    it('should not navigate when the event action is not folder.selected', () => {
      setup();
      component.ngOnInit();

      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      const event = { action: 'other.action', data: [projectDetails.items[1].id] };
      component.messageController(<any>event);

      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });

  function setup() {
    const project = new ProjectDto();
    project.id = '1';
    project.name = 'new project';
    project.isDeleted = false;
    project.connectId = '111';
    project.rootFolderId = '112';

    const item = new ConnectFolderItem();
    item.id = '12';
    item.name = 'Associated Docs';
    item.description = 'item_desc';
    item.itemType = 4;

    const estFolder = new ConnectFolderItem();
    estFolder.id = '13';
    estFolder.name = 'Estimates';
    estFolder.description = 'Estimates Folder';
    estFolder.itemType = 1;

    projectDetails = new ProjectDetails();
    projectDetails.project = project;
    projectDetails.items = [item, estFolder];
    projectDetails.userRole = 'ADMIN';
  }
});
