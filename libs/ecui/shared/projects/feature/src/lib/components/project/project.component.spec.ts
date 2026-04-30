import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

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
        return of('accessToken');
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
          }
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
        provideZoneChangeDetection()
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

  describe('general', () => {
    it('should exercise openSettings, projectNameChanged, projectSettingsSaved, onCloseSettings, and showSettingsPanel', () => {
      setup();
      component.ngOnInit();

      component.openSettings();

      component.projectNameChanged('project_1');
      expect(component.breadcrumbItems.length).toBe(2);

      component.projectSettingsSaved(false);
      expect(component.projectSettingsDataSaved).toBe(false);

      component.onCloseSettings();
      expect(component.projectSettingsDataSaved).toBe(false);
      expect(component.showSettings).toBe(false);

      component.projectSettingsSaved(true);
      expect(component.projectSettingsDataSaved).toBe(true);

      component.onCloseSettings();
      expect(component.projectSettingsDataSaved).toBe(true);

      component.showSettingsPanel();
    });
  });

  describe('ngOnInit', () => {
    it('ngOnInit', () => {
      setup();
      component.ngOnInit();

      expect(component.projectDetails).toBeDefined();
      expect(component.project).toBeDefined();
      expect(component.breadcrumbItems.length).toBeGreaterThan(1);

      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacadeStub, 'projectUpdated$').and.returnValue(of(projectDetails.project) as any);

      localStorage.setItem('environment_env', 'prod');
      component.ngOnInit();
      expect(component.breadcrumbItems.length).toBeGreaterThan(1);

      component.showSettings = true;
      const showSettingsPanelSpy = spyOn(component, 'showSettingsPanel');

      component.ngOnInit();
      expect(showSettingsPanelSpy).toHaveBeenCalled();
    });

    it('getProjectDetails error', fakeAsync(() => {
      const projectsFacadeStub = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacadeStub, 'getProjectDetailsError$', 'get').and.returnValue(of({ message: 'error' }) as any);
      spyOnProperty(projectsFacadeStub, 'getProjectDetails$', 'get').and.returnValue(of(undefined));

      const routerStub = TestBed.inject(Router);
      const navigateSpy = spyOn(routerStub, 'navigate');

      fixture = TestBed.createComponent(ProjectComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      tick(1200);
      expect(component.showSnackbar).toBeTruthy();
      expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
    }));
  });

  describe('messageController', () => {
    it('messageController', () => {
      setup();
      component.ngOnInit();

      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/projects/1' as any);
      const navigateSpy = spyOn(router, 'navigate');

      const event = { action: 'folder.selected', data: [projectDetails.items[1].id] };
      component.messageController(<any>event);

      expect(navigateSpy).toHaveBeenCalledWith(['/projects/1/estimates']);

      const event1 = { action: 'folder.selected', data: [ {id: projectDetails.items[1].id}] };
      component.messageController(<any>event1);

      expect(navigateSpy).toHaveBeenCalledWith(['/projects/1/estimates']);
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
