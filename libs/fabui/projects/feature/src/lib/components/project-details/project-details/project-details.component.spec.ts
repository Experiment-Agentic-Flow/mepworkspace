import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { ProjectDetailsComponent } from './project-details.component';

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let loading$: BehaviorSubject<boolean>;
  let error$: BehaviorSubject<unknown>;
  let selectedProject$: BehaviorSubject<Project | null>;
  let projectsFacade: {
    getProjectById: jest.Mock;
  };
  let router: Router;

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject(convertToParamMap({}));
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
    loading$ = new BehaviorSubject(false);
    error$ = new BehaviorSubject(null);
    selectedProject$ = new BehaviorSubject<Project | null>(null);

    await TestBed.configureTestingModule({
      imports: [
        ProjectDetailsComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
            queryParamMap: queryParamMap$.asObservable(),
            snapshot: {
              paramMap: convertToParamMap({}),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
        {
          provide: ProjectsFacade,
          useValue: {
            getProjectById: jest.fn(),
            selectedProjectLoading$: loading$.asObservable(),
            error$: error$.asObservable(),
            selectedProject$: selectedProject$.asObservable(),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectDetailsComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
    projectsFacade = TestBed.inject(ProjectsFacade) as unknown as {
      getProjectById: jest.Mock;
    };
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request project by id when route projectId changes', () => {
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));

    expect(component.projectId()).toBe('project-1');
    expect(projectsFacade.getProjectById).toHaveBeenCalledWith('project-1', 'project-details');
  });

  it('should not request project when route projectId is missing or unchanged', () => {
    paramMap$.next(convertToParamMap({}));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));

    expect(projectsFacade.getProjectById).toHaveBeenCalledTimes(1);
  });

  it('should update returnUrl when query param changes', () => {
    queryParamMap$.next(convertToParamMap({ returnUrl: '/projects/abc' }));

    expect(component.returnUrl()).toBe('/projects/abc');
  });

  it('should mirror loading and normalize error from facade streams', () => {
    loading$.next(true);
    error$.next({ message: 'boom' });

    expect(component.loading()).toBe(true);
    expect(component.error()).toEqual({ message: 'boom' });

    error$.next(undefined);

    expect(component.error()).toBeNull();
  });

  it('should set selected project only when it matches current route id', () => {
    const matchingProject = { id: 'project-1', name: 'Alpha' } as Project;
    const nonMatchingProject = { id: 'project-2', name: 'Beta' } as Project;

    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    selectedProject$.next(nonMatchingProject);

    expect(component.project()).toBeNull();

    selectedProject$.next(matchingProject);

    expect(component.project()).toEqual(matchingProject);
  });

  it('should return fallback link when returnUrl is not provided', () => {
    component.returnUrl.set(null);

    expect(component.backLink()).toEqual(['/projects']);
  });

  it('should parse and return url tree when returnUrl is present', () => {
    const parseUrlSpy = jest.spyOn(router, 'parseUrl');
    component.returnUrl.set('/projects/project-1/editor?tab=basics');

    component.backLink();

    expect(parseUrlSpy).toHaveBeenCalledWith('/projects/project-1/editor?tab=basics');
  });
});
