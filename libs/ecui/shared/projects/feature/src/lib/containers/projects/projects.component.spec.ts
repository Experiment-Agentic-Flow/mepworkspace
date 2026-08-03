import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { ProjectsComponent } from './projects.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of, throwError } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { ProjectService, ProjectDto, ProjectConfig } from '@hcworkspace/ecui/shared/projects/data-access';
import { MockComponent } from 'ng-mocks';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { NonDeletedPipe, FormatDatePipe } from '@hcworkspace/ecui/utils-common';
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

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  beforeEach(async () => {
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

    await TestBed.configureTestingModule({
      imports: [
        MockComponent(ComboTitleComponent),
        RouterTestingModule,
        HttpClientTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormatDatePipe,
      ],
      declarations: [
        ProjectsComponent,
        NonDeletedPipe,
        MockComponent(PrimaryButtonComponent),
        MockComponent(MoreMenuComponent),
        MockComponent(IconButtonComponent),
        MockComponent(SpinnerComponent),
        MockComponent(SortingColumnHeaderComponent),
        MockComponent(BsConfirmModalComponent),
      ],
      providers: [
        { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        {
          provide: ProjectConfig,
          useValue: {
            projectURI: 'http://service/projects',
          },
        },
        {
          provide: ProjectService,
          useFactory: () => ({
            getConfigAndProjects: () => of({ item1: { isDisabled: false }, item2: [] }),
            getThumbnail: () => of({ size: 0, type: 'image/png' }),
            getById: (id: string) => of({ id }),
            delete: () => of(true),
            getDeleted: () => of([]),
          }),
        },
        { provide: ProjectEstimateService, useFactory: () => projectEstimateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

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

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should load projects and update state when initialized', () => {
      jest.spyOn(TestBed.inject(ActivatedRoute), 'snapshot', 'get').mockReturnValue({
        queryParamMap: {
          get: (name: string) => 'true',
        },
      } as any);

      const projectServiceStub = TestBed.inject(ProjectService);
      const config = jest.spyOn(projectServiceStub, 'getConfigAndProjects').mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.busy).toBe(true);

      let project = new ProjectDto();
      project = new ProjectDto();
      project.id = '1';
      project.name = 'new project';
      project.isDeleted = false;

      // TODO: Factor out for reuse?
      const ou = `blob:http://localhost:4200/${project.id}`;
      // URL.createObjectURL is not implemented in JSDOM — define it before spying
      (URL as any).createObjectURL = jest.fn().mockReturnValue(ou);
      jest
        .spyOn(component.sanitizer, 'bypassSecurityTrustUrl')
        .mockReturnValue({ changingThisBreaksApplicationSecurity: ou });
      config.mockReturnValue(of({ item1: { isDisabled: false }, item2: [project] }) as any);

      component.ngOnInit();
      expect(component.projects.length).toBe(1);
      expect(component.projects[0].id).toBe('1');
      expect(component.projects[0].name).toBe('new project');
      expect(component.projects[0].thumbnailUrl).toBeDefined();
      expect(component.busy).toBe(false);
      expect(component.isNotFound).toBe(true);
      expect(component.isAccessDenied).toBe(true);
    });
  });

  describe('navToCreate', () => {
    it('should navigate to create screen when navToCreate is called', () => {
      const routerStub = TestBed.inject(Router);
      const routerSpy = jest.spyOn(routerStub, 'navigate');

      component.navToCreate();
      expect(routerSpy).toHaveBeenCalledWith(['/projects/create']);
    });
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

  describe('navigateToProject', () => {
    it('should navigate to project screen when navigateToProject is called', () => {
      const routerStub = TestBed.inject(Router);
      const routerSpy = jest.spyOn(routerStub, 'navigate');

      component.navigateToProject('1');
      expect(routerSpy).toHaveBeenCalledWith(['/projects/1']);
    });
  });

  describe('onKeyUpProject', () => {
    it('should navigate to project when Enter or Space is pressed and more button is not focused', () => {
      const routerStub = TestBed.inject(Router);
      const routerSpy = jest.spyOn(routerStub, 'navigate');
      component.onKeyUpProject({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, '');
      expect(routerSpy).not.toHaveBeenCalled();

      component.onKeyUpProject({ key: KeyboardEventKey.Enter } as KeyboardEvent, '1');
      expect(routerSpy).toHaveBeenCalledWith(['/projects/1']);
      expect(routerSpy).toHaveBeenCalledTimes(1);

      component.onKeyUpProject({ key: KeyboardEventKey.Space } as KeyboardEvent, '1');
      expect(routerSpy).toHaveBeenCalledWith(['/projects/1']);
      expect(routerSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('resortedRows', () => {
    it('should replace projects with sorted rows when resortedRows runs', () => {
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

  describe('confirmOk', () => {
    it('should delete project and support undo when confirmOk is called', fakeAsync(() => {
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
      expect(component.busy).toBe(true);
      expect(project.isDeleted).toBe(true);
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
      expect(project.isDeleted).toBe(false);

      //else part
      component.projectIndex = undefined;
      component.onSnackbarUndo({ item: project });
      expect(component.projectIndex).not.toBe(component.projects.indexOf(project));
    }));
  });

  describe('closeAlert', () => {
    it('should clear alerts and navigate to projects when closeAlert is called', () => {
      const buttonclick = `/projects`;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      const spy = jest.spyOn(router, 'navigate');
      component.closeAlert();
      expect(spy).toHaveBeenCalledWith([buttonclick]);
      expect(component.isAccessDenied).toBeFalsy();
      expect(component.isNotFound).toBeFalsy();
    });
  });
});
