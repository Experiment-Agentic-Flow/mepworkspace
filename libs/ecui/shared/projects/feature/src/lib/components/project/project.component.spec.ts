import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ProjectComponent } from './project.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { ProjectSettingsComponent } from './project-settings/project-settings/project-settings.component';
import {
  ProjectsFacade,
  ProjectDto,
  ConnectFolderItem,
  ProjectDetails,
  ProjectConfig,
} from '@hcworkspace/ecui/shared/projects/data-access';
import { WjInputDate } from '@grapecity/wijmo.angular2.input';
import { MockComponent } from 'ng-mocks';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
//import { environment } from "apps/ecui/src/environments/environment";

describe('ProjectComponent', () => {
  let component: ProjectComponent;
  let fixture: ComponentFixture<ProjectComponent>;
  let projectDetails: ProjectDetails;

  beforeEach(
    waitForAsync(() => {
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
          return of(undefined);
        },
        loadAll() {},
        selectProject() {},
        projectDetails() {},
        clearProject() {},
      };

      const appSettingsFacadeStub = <any>{
        get userAppData$() {
          return of({ value: {} });
        },
        saveUserAppSettings: () => {},
      };
      const authFacadeStub = {
        get sessionToken$() {
          return of('accessToken');
        },
      };

      TestBed.configureTestingModule({
        imports: [
          RouterTestingModule,
          HttpClientTestingModule,
          FormsModule,
          MatIconModule,
          UiCommonModule,
          TranslocoTestingModule,
          TranslocoLocaleModule.init(),
        ],
        declarations: [ProjectComponent, MockComponent(ProjectSettingsComponent), MockComponent(WjInputDate)],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
          { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
          {
            provide: ProjectConfig,
            useValue: {
              projectURI: 'http://service/projects',
            },
          },
          { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
          { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('projectNameChanged', () => {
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

  it('ngOnInit', () => {
    setup();
    component.ngOnInit();

    expect(component.projectDetails).toBeDefined();
    expect(component.project).toBeDefined();
    expect(component.breadcrumbItems.length).toBeGreaterThan(1);

    const projectsFacadeStub = TestBed.inject(ProjectsFacade);
    spyOnProperty(projectsFacadeStub, 'projectUpdated$').and.returnValue(of(projectDetails.project) as any);

    //environment.env = 'prod';
    component.ngOnInit();
    expect(component.breadcrumbItems.length).toBeGreaterThan(1);

    component.showSettings = true;
    const showSettingsPanelSpy = spyOn(component, 'showSettingsPanel');

    component.ngOnInit();
    expect(showSettingsPanelSpy).toHaveBeenCalled();
  });

  it('getProjectDetails error', fakeAsync(() => {
    const projectsFacadeStub = TestBed.inject(ProjectsFacade);
    spyOnProperty(projectsFacadeStub, 'getProjectDetailsError$').and.returnValue(of({ message: 'error' }) as any);

    const routerStub = TestBed.inject(Router);
    const navigateSpy = spyOn(routerStub, 'navigate');

    component.ngOnInit();
    tick(1200);
    expect(component.showSnackbar).toBeTruthy();
    expect(navigateSpy).toHaveBeenCalledWith([`/projects`]);
  }));

  it('onTcEmbed', fakeAsync(() => {
    setup();
    component.ngOnInit();

    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue('/projects/1' as any);
    const navigateSpy = spyOn(router, 'navigate');

    const me = { data: { action: 'TC_FOLDER_ITEM_CLICKED' } };
    me.data['data'] = { items: [projectDetails.items[1].id] };
    component.onTcEmbed(<any>me);
    tick(250);

    expect(navigateSpy).toHaveBeenCalledWith([`/projects/1/estimates`]);

    me.data['data'] = { items: [{ id: projectDetails.items[1].id }] };
    component.onTcEmbed(<any>me);
    tick(250);

    // else path
    me.data['data'] = { items: [1] };
    component.onTcEmbed(<any>me);
    tick(250);
  }));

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
