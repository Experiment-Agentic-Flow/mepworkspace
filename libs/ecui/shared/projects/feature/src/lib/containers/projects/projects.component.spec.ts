import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ProjectsComponent } from './projects.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, throwError } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { ProjectService, ProjectDto, ProjectConfig } from '@hcworkspace/ecui/shared/projects/data-access';
import { MockComponent } from 'ng-mocks';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { NonDeletedPipe } from '@hcworkspace/ecui/utils-common';
import {
  ComboTitleComponent,
  PrimaryButtonComponent,
  IconButtonComponent,
  MoreMenuComponent,
  SpinnerComponent,
  BsConfirmModalComponent,
  KeyboardEventKey,
  SortingColumnHeaderComponent,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { ProjectServiceStub } from '../../shared-projects-feature.module.spec';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  beforeEach(
    waitForAsync(() => {
      const authFacadeStub = {
        get sessionToken$() {
          return of({ uuid: 'uid' });
        },
      };
      const activatedRouteStub = <any>{
        get params() {
          return of({ projectId: '1' });
        },
        get snapshot() {
          return {
            queryParamMap: {
              get: (name: string) => 'false',
            },
          };
        },
      };
      // Stubbing it out to avoid other dependencies
      const projectEstimateServiceStub = <any>{
        deleteEstimatesForProject(projectId: string) {
          return Promise.resolve(projectId);
        },
      };

      TestBed.configureTestingModule({
        imports: [
          RouterTestingModule,
          HttpClientTestingModule,
          FormsModule,
          MatIconModule,
          TranslocoTestingModule,
          TranslocoLocaleModule.init(),
        ],
        declarations: [
          FormatDatePipe,
          ProjectsComponent,
          NonDeletedPipe,
          MockComponent(ComboTitleComponent),
          MockComponent(PrimaryButtonComponent),
          MockComponent(MoreMenuComponent),
          MockComponent(IconButtonComponent),
          MockComponent(SpinnerComponent),
          MockComponent(SortingColumnHeaderComponent),
          MockComponent(BsConfirmModalComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
          {
            provide: ProjectConfig,
            useValue: {
              projectURI: 'http://service/projects',
            },
          },
          ProjectServiceStub.provide(),
          { provide: ProjectEstimateService, useFactory: () => projectEstimateServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Better match w/ above
  afterEach(() => {
    // Angular calls it during component lifecycle
    //component.ngOnDestroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit', () => {
    spyOnProperty(TestBed.inject(ActivatedRoute), 'snapshot').and.returnValue({
      queryParamMap: {
        get: (name: string) => 'true',
      },
    } as any);

    const projectServiceStub = TestBed.inject(ProjectService);
    const config = spyOn(projectServiceStub, 'getConfigAndProjects');
    config.and.returnValue(throwError('error') as any);
    component.ngOnInit();

    let project = new ProjectDto();
    project = new ProjectDto();
    project.id = '1';
    project.name = 'new project';
    project.isDeleted = false;

    // TODO: Factor out for reuse?
    const ou = `blob:http://localhost:4200/${project.id}`;
    spyOn(URL, 'createObjectURL').and.returnValue(ou as any);
    spyOn(component.sanitizer, 'bypassSecurityTrustUrl').and.returnValue({ changingThisBreaksApplicationSecurity: ou });
    config.and.returnValue(of({ item1: { isDisabled: false }, item2: [project] }) as any);

    component.ngOnInit();
    expect(component.projects.length).toBe(1);
    expect(component.projects[0].thumbnailUrl).toBeDefined();
  });

  it('navigate to create screen', () => {
    const routerStub = TestBed.inject(Router);
    const routerSpy = spyOn(routerStub, 'navigate');

    component.navToCreate();
    expect(routerSpy).toHaveBeenCalledWith(['/projects/create']);
    component.navToAdmin();
    expect(routerSpy).toHaveBeenCalledWith(['/projects/admin']);
  });

  // it('on KeyUp ColumnHeader', () => {
  //   component.sortAscending = false;
  //   component.projects.push(new ProjectDto());
  //   component.projects.push(new ProjectDto());
  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, 'name');
  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'name');
  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'location');
  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'owner');
  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'created');
  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'lastModified');

  //   component.sortAscending = false;
  //   let project = new ProjectDto();
  //   project.id = '2';
  //   project.name = 'project';
  //   project.location = 'location';
  //   project.owner = 'owner';
  //   project.startDate = new Date();
  //   project.lastModified = new Date();
  //   project.isDeleted = false;

  //   component.projects = [];
  //   component.projects.push(project);
  //   project = new ProjectDto();
  //   project.id = '1';
  //   project.name = 'new project';
  //   project.location = 'location1';
  //   project.owner = 'owner1';
  //   project.startDate = new Date();
  //   project.lastModified = new Date();
  //   project.isDeleted = false;
  //   component.projects.push(project);

  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, 'name');

  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Enter } as KeyboardEvent, 'name');
  //   expect(component.sortColumn).toBe('name');

  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Space } as KeyboardEvent, 'location');
  //   expect(component.sortColumn).toBe('location');

  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Space } as KeyboardEvent, 'owner');
  //   expect(component.sortColumn).toBe('owner');

  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Space } as KeyboardEvent, 'created');
  //   expect(component.sortColumn).toBe('created');

  //   component.onKeyUpColumnHeader({ key: KeyboardEventKey.Space } as KeyboardEvent, 'lastModified');
  //   expect(component.sortColumn).toBe('lastModified');
  // });

  it('navigate to Project screen', () => {
    const routerStub = TestBed.inject(Router);
    const routerSpy = spyOn(routerStub, 'navigate');

    component.navigateToProject('1');
    expect(routerSpy).toHaveBeenCalled();
  });

  it('on onKeyUpProject ColumnHeader', () => {
    const routerStub = TestBed.inject(Router);
    const routerSpy = spyOn(routerStub, 'navigate');
    component.onKeyUpProject({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, '');
    expect(routerSpy).not.toHaveBeenCalled();

    component.onKeyUpProject({ key: KeyboardEventKey.Enter } as KeyboardEvent, '1');
    expect(routerSpy).toHaveBeenCalled();

    component.onKeyUpProject({ key: KeyboardEventKey.Space } as KeyboardEvent, '1');
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should assign rows after sort', () => {
    component.projects = [];
    let project = new ProjectDto();
    project.id = '2';
    project.name = 'project';
    project.location = 'location';
    project.owner = 'owner';
    project.startDate = new Date();
    project.lastModified = new Date();
    project.isDeleted = false;

    component.projects.push(project);
    project = new ProjectDto();
    project.id = '1';
    project.name = 'new project';
    project.location = 'location1';
    project.owner = 'owner1';
    project.startDate = new Date();
    project.lastModified = new Date();
    project.isDeleted = false;
    component.projects.push(project);

    component.columnHeadersLogic.rows = [component.projects[1], component.projects[0]];
    expect(component.projects).not.toEqual(component.columnHeadersLogic.rows);

    component.resortedRows();
    expect(component.projects).toEqual(component.columnHeadersLogic.rows);
  });

  // it('sortByColumn', () => {
  //   component.sortAscending = true;
  //   component.projects.push(new ProjectDto());
  //   component.projects.push(new ProjectDto());
  //   component.sort('name');
  //   component.sort('location');
  //   component.sort('owner');
  //   component.sort('created');
  //   component.sort('lastModified');

  //   component.sortAscending = true;
  //   let project = new ProjectDto();
  //   project.id = '2';
  //   project.name = 'project';
  //   project.location = 'location';
  //   project.owner = 'owner';
  //   project.startDate = new Date();
  //   project.lastModified = new Date();
  //   project.isDeleted = false;

  //   component.projects = [];
  //   component.projects.push(project);
  //   project = new ProjectDto();
  //   project.id = '1';
  //   project.name = 'new project';
  //   project.location = 'location1';
  //   project.owner = 'owner1';
  //   project.startDate = new Date();
  //   project.lastModified = new Date();
  //   project.isDeleted = false;
  //   component.projects.push(project);

  //   component.sort('name');
  //   expect(component.sortColumn).toBe('name');

  //   component.sort('location');
  //   expect(component.sortColumn).toBe('location');

  //   component.sort('owner');
  //   expect(component.sortColumn).toBe('owner');

  //   component.sort('created');
  //   expect(component.sortColumn).toBe('created');

  //   component.sort('lastModified');
  //   expect(component.sortColumn).toBe('lastModified');
  // });

  // it('showSortIcon', () => {
  //   let project = new ProjectDto();
  //   project.id = '2';
  //   project.name = 'project';
  //   project.isDeleted = false;
  //   component.projects = [];
  //   component.projects.push(project);
  //   project = new ProjectDto();
  //   project.id = '1';
  //   project.name = 'new project';
  //   project.isDeleted = false;
  //   component.projects.push(project);

  //   component.showSortIcon('name');
  //   component.sortAscending = true;
  //   expect(component.showSortIcon('name')).toBeDefined();
  // });

  it('can delete', fakeAsync(() => {
    const project = { id: '1', name: 'Project 1' } as ProjectDto;
    component.projects = [project, { id: '2', name: 'Project 2' } as ProjectDto];

    // Click Delete
    component.moreClicked(project.id);
    fixture.detectChanges();
    expect(project.isDeleted).toBeFalsy();

    // Cancel
    component.confirmCancel();
    expect(component.busy).toBeFalsy();

    // Delete again
    component.moreClicked(component.projects[0].id);

    // Confirm
    component.confirmOk();
    tick(SnackbarService.intervalMs);
    expect(component.projects.length).toBe(1);

    // Delete remaining
    component.moreClicked(component.projects[0].id);
    component.confirmOk();
    tick(SnackbarService.intervalMs);

    // Confirm then undo
    component.onSnackbarUndo({ item: project });
    expect(component.projects.length).toBe(1);
    expect(component.projectIndex).toBe(component.projects.indexOf(project));

    //else part
    component.projectIndex = undefined;
    component.onSnackbarUndo({ item: project });
    expect(component.projectIndex).not.toBe(component.projects.indexOf(project));
  }));

  it('should do action on closebuttonClick', () => {
    const buttonclick = `/projects`;
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');
    component.closeAlert();
    expect(spy).toHaveBeenCalledWith([buttonclick]);
    expect(component.isAccessDenied).toBeFalsy();
    expect(component.isNotFound).toBeFalsy();
  });
});
