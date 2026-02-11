import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { ProjectDetailsComponent } from './project-details.component';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from '../../transloco.scope';
import enUS from '../../assets/i18n/en-US.json';

let translocoService: TranslocoService;
describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;
  let mockProjectsFacade: Partial<ProjectsFacade>;
  let mockDataAccessFacade: Partial<DataAccessFacade>;
  let mockRouter: Partial<Router>;
  let mockActivatedRoute: any;
  let projectsSubject: BehaviorSubject<Partial<Project>[]>;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<any>;

  const mockProject: Partial<Project> = {
    id: 'test-project-123',
    name: 'Test Project',
    location: 'Test Location',
    status: ProjectStatus.Active,
    priority: ProjectPriority.High,
    description: 'Test Description',
    materialType: 'piping',
    budget: 100000,
    spent: 50000,
    startDate: '2024-01-01T00:00:00.000Z',
    estimatedCompletion: '2024-12-31T00:00:00.000Z',
    projectManager: 'John Doe',
    foreman: 'Jane Smith',
    completion: 65,
    teamSize: 8,
    createdAt: '2024-01-01T00:00:00.000Z',
    lastModifiedAt: '2024-06-15T00:00:00.000Z',
    tags: ['construction', 'high-priority'],
  };

  beforeEach(async () => {
    // Create BehaviorSubjects for facade observables
    projectsSubject = new BehaviorSubject<Partial<Project>[]>([]);
    loadingSubject = new BehaviorSubject<boolean>(true); // Start with true to match component's initial state
    errorSubject = new BehaviorSubject<any>(null);

    // Create mock ProjectsFacade
    mockProjectsFacade = {
      projects$: projectsSubject.asObservable() as any,
      loading$: loadingSubject.asObservable(),
      error$: errorSubject.asObservable(),
      getProjects: jest.fn(),
    };

    // Create mock DataAccessFacade for ProjectDetailsSidebarComponent
    mockDataAccessFacade = {
      locationRegionPicklist$: of([
        { key: 'US-CA', value: 'California' },
        { key: 'US-NY', value: 'New York' },
      ]),
    };

    // Create mock Router
    mockRouter = {
      navigate: jest.fn(),
    };

    // Create mock ActivatedRoute
    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue('test-project-123'),
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        ProjectDetailsComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { projects: enUS } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: ProjectsFacade, useValue: mockProjectsFacade },
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true },
        provideZoneChangeDetection()
      ],
    }).compileComponents();


    translocoService = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger template rendering to improve coverage
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should set projectId from route params in constructor', () => {
      expect(component.projectId()).toBe('test-project-123');
    });

    it('should call getProjects on ngOnInit', () => {
      component.ngOnInit();
      expect(mockProjectsFacade.getProjects).toHaveBeenCalled();
    });

    it('should set loading to true initially', () => {
      expect(component.loading()).toBe(true);
    });

    it('should set error when projectId is not in route params', () => {
      const spy = jest.spyOn(translocoService, 'translate').mockReturnValue('No project specified');
      mockActivatedRoute.snapshot.paramMap.get = jest.fn().mockReturnValue(null);

      const freshFixture = TestBed.createComponent(ProjectDetailsComponent);
      const freshComponent = freshFixture.componentInstance;
      freshFixture.detectChanges();

      freshComponent.ngOnInit();

      expect(freshComponent.error()).toBe('No project specified');
      expect(spy).toHaveBeenCalledWith('projects.common.noProjectSpecified');
    });
  });

  describe('Project Loading', () => {
    it('should update project when found in projects$ stream', () => {
      projectsSubject.next([mockProject]);

      expect(component.project()).toEqual(mockProject);
      expect(component.error()).toBeNull();
    });

    it('should set error when project is not found', () => {
      const otherProject = { ...mockProject, id: 'other-project' };
      projectsSubject.next([otherProject]);

      expect(component.project()).toBeNull();
      expect(component.error()).toBe('Project "test-project-123" not found');
    });

    it('should update loading state from facade', () => {
      loadingSubject.next(true);
      expect(component.loading()).toBe(true);

      loadingSubject.next(false);
      expect(component.loading()).toBe(false);
    });

    it('should update error state from facade', () => {
      errorSubject.next({ message: 'API Error' });
      expect(component.error()).toBe('Failed to load project data');

      errorSubject.next(null);
      expect(component.error()).toBeNull();
    });

    it('should handle empty projects array', () => {
      projectsSubject.next([]);

      expect(component.project()).toBeNull();
    });
  });

  describe('Computed Signals - File and Work Package Stats', () => {
    beforeEach(() => {
      projectsSubject.next([mockProject]);
    });

    it('should compute totalModels correctly', () => {
      component.allFiles.set([{ id: '1', name: 'file1.pdf' } as any, { id: '2', name: 'file2.pdf' } as any]);
      expect(component.totalModels()).toBe(2);
    });

    it('should return 0 for totalModels when project is null', () => {
      component.project.set(null);
      component.allFiles.set([{ id: '1', name: 'file1.pdf' } as any]);
      expect(component.totalModels()).toBe(0);
    });

    it('should compute totalWorkPackages correctly', () => {
      component.workPackages.set([{ id: '1', status: 'Completed' } as any, { id: '2', status: 'In Progress' } as any]);
      expect(component.totalWorkPackages()).toBe(2);
    });

    it('should compute completedWorkPackages correctly', () => {
      component.workPackages.set([
        { id: '1', status: 'Completed' } as any,
        { id: '2', status: 'Completed' } as any,
        { id: '3', status: 'In Progress' } as any,
      ]);
      expect(component.completedWorkPackages()).toBe(2);
    });

    it('should compute activeWorkPackages correctly', () => {
      component.workPackages.set([
        { id: '1', status: 'In Progress' } as any,
        { id: '2', status: 'On Hold' } as any,
        { id: '3', status: 'Completed' } as any,
        { id: '4', status: 'In Progress' } as any,
      ]);
      expect(component.activeWorkPackages()).toBe(3);
    });
  });

  describe('Computed Signals - Project Metadata', () => {
    beforeEach(() => {
      projectsSubject.next([mockProject]);
    });

    it('should compute progressPercentage from project completion', () => {
      expect(component.progressPercentage()).toBe(65);
    });

    it('should return 0 for progressPercentage when project has no completion', () => {
      const projectWithoutCompletion = { ...mockProject, completion: undefined };
      component.project.set(projectWithoutCompletion as any);
      expect(component.progressPercentage()).toBe(0);
    });

    it('should compute teamMembers from project teamSize', () => {
      expect(component.teamMembers()).toBe(8);
    });

    it('should return 0 for teamMembers when project has no teamSize', () => {
      const projectWithoutTeamSize = { ...mockProject, teamSize: undefined };
      component.project.set(projectWithoutTeamSize as any);
      expect(component.teamMembers()).toBe(0);
    });

    it('should compute projectManager correctly', () => {
      expect(component.projectManager()).toBe('John Doe');
    });

    it('should return "Unassigned" when projectManager is missing', () => {
      const projectWithoutPM = { ...mockProject, projectManager: undefined };
      component.project.set(projectWithoutPM as any);
      expect(component.projectManager()).toBe('Unassigned');
    });

    it('should compute foreman correctly', () => {
      expect(component.foreman()).toBe('Jane Smith');
    });

    it('should return "Unassigned" when foreman is missing', () => {
      const projectWithoutForeman = { ...mockProject, foreman: undefined };
      component.project.set(projectWithoutForeman as any);
      expect(component.foreman()).toBe('Unassigned');
    });

    it('should compute priority correctly', () => {
      expect(component.priority()).toBe('high');
    });

    it('should return "medium" when priority is missing', () => {
      const projectWithoutPriority = { ...mockProject, priority: undefined };
      component.project.set(projectWithoutPriority as any);
      expect(component.priority()).toBe('medium');
    });

    it('should compute projectTags correctly', () => {
      expect(component.projectTags()).toEqual(['construction', 'high-priority']);
    });

    it('should return empty array when tags are missing', () => {
      const projectWithoutTags = { ...mockProject, tags: undefined };
      component.project.set(projectWithoutTags as any);
      expect(component.projectTags()).toEqual([]);
    });
  });

  describe('Computed Signals - Dates', () => {
    beforeEach(() => {
      projectsSubject.next([mockProject]);
    });

    it('should format createdDate from createdAt', () => {
      expect(component.createdDate()).toBe('Jan 1, 2024');
    });

    it('should fallback to startDate if createdAt is missing', () => {
      const projectWithoutCreatedAt = { ...mockProject, createdAt: undefined };
      component.project.set(projectWithoutCreatedAt as any);
      expect(component.createdDate()).toBe('Jan 1, 2024');
    });

    it('should return "Not available" when both createdAt and startDate are missing', () => {
      const projectWithoutDates = {
        ...mockProject,
        createdAt: undefined,
        startDate: undefined,
      };
      component.project.set(projectWithoutDates as any);
      expect(component.createdDate()).toBe('Not available');
    });

    it('should format lastModifiedDate correctly', () => {
      expect(component.lastModifiedDate()).toBe('Jun 15, 2024');
    });

    it('should return "Not available" when lastModifiedAt is missing', () => {
      const projectWithoutLastModified = { ...mockProject, lastModifiedAt: undefined };
      component.project.set(projectWithoutLastModified as any);
      expect(component.lastModifiedDate()).toBe('Not available');
    });
  });

  describe('Navigation', () => {
    it('should navigate back to projects list when onBackToProjects is called', () => {
      component.onBackToProjects();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects']);
    });
  });

  describe('Date Formatting', () => {
    it('should format string date correctly', () => {
      const result = component.formatDate('2024-03-15');
      expect(result).toBe('Mar 15, 2024');
    });

    it('should format Date object correctly', () => {
      const date = new Date('2024-03-15');
      const result = component.formatDate(date);
      expect(result).toBe('Mar 15, 2024');
    });

    it('should return "N/A" for null date', () => {
      const result = component.formatDate(null as any);
      expect(result).toBe('sharedComponents.common.na');
    });

    it('should return "N/A" for undefined date', () => {
      const result = component.formatDate(undefined as any);
      expect(result).toBe('sharedComponents.common.na');
    });

    it('should return "N/A" for empty string', () => {
      const result = component.formatDate('');
      expect(result).toBe('sharedComponents.common.na');
    });
  });

  describe('Subscription Management', () => {
    it('should handle multiple project updates', () => {
      const project1 = { ...mockProject, id: 'project-1' };
      const project2 = { ...mockProject, id: 'test-project-123', name: 'Updated Project' };

      projectsSubject.next([project1]);
      expect(component.project()).toBeNull();

      projectsSubject.next([project1, project2]);
      expect(component.project()).toEqual(project2);
    });

    it('should update when projectId changes via route', () => {
      const newProject = { ...mockProject, id: 'new-project-456', name: 'New Project' };

      component.projectId.set('new-project-456');
      projectsSubject.next([newProject]);

      expect(component.project()).toEqual(newProject);
    });
  });

  describe('Error Handling', () => {
    it('should clear error when project is successfully loaded', () => {
      // First set an error
      errorSubject.next({ message: 'API Error' });
      expect(component.error()).toBe('Failed to load project data');

      // Then clear it
      errorSubject.next(null);
      expect(component.error()).toBeNull();
    });

    it('should show error when project not found after loading', () => {
      component.projectId.set('non-existent-project');
      projectsSubject.next([mockProject]);

      expect(component.error()).toBe('Project "non-existent-project" not found');
    });
  });

  describe('Edge Cases', () => {
    it('should handle project with null values gracefully', () => {
      const projectWithNulls: Partial<Project> = {
        id: 'test-project-123',
        name: 'Test Project',
        location: 'Test Location',
        status: ProjectStatus.Active,
        priority: null as any,
        description: '',
        materialType: 'piping',
        budget: 0,
        spent: 0,
        startDate: '2024-01-01T00:00:00.000Z',
        estimatedCompletion: '2024-12-31T00:00:00.000Z',
      };

      projectsSubject.next([projectWithNulls]);

      expect(component.project()).toEqual(projectWithNulls);
      expect(component.priority()).toBe('medium'); // default value
      expect(component.projectManager()).toBe('Unassigned');
      expect(component.foreman()).toBe('Unassigned');
    });

    it('should handle rapid loading state changes', () => {
      loadingSubject.next(true);
      expect(component.loading()).toBe(true);

      loadingSubject.next(false);
      expect(component.loading()).toBe(false);

      loadingSubject.next(true);
      expect(component.loading()).toBe(true);
    });

    it('should handle empty workPackages array', () => {
      component.workPackages.set([]);
      expect(component.totalWorkPackages()).toBe(0);
      expect(component.completedWorkPackages()).toBe(0);
      expect(component.activeWorkPackages()).toBe(0);
    });

    it('should handle workPackages with unknown statuses', () => {
      component.workPackages.set([{ id: '1', status: 'Unknown' } as any, { id: '2', status: 'Pending' } as any]);
      expect(component.completedWorkPackages()).toBe(0);
      expect(component.activeWorkPackages()).toBe(0);
      expect(component.totalWorkPackages()).toBe(2);
    });
  });

    describe('Transloco Scope', () => {
      it('should build the projects scope factory', () => {
        const scope = featureScopeFactory();
        expect(scope.scope).toBe('projects');
        expect(scope.loader).toBeDefined();
      });

      it('should load en-US translations from the scope loader', async () => {
        const loader = featureScopeFactory().loader as Record<string, () => Promise<any>>;
        const translations = await loader['en-US']();

        expect(translations).toBeTruthy();
        expect(typeof translations).toBe('object');
      });
    });
});
