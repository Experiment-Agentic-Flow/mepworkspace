import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ProjectDetailsComponent } from './project-details.component';
import { DataAccessFacade, Project, ProjectFile, WorkPackage, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/shared/data-access';

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;
  let mockDataAccessFacade: jest.Mocked<DataAccessFacade>;
  let mockRouter: jest.Mocked<Router>;
  let mockActivatedRoute: any;
  let projectsSubject: BehaviorSubject<Project[]>;
  let loadingSubject: BehaviorSubject<boolean>;
  let errorSubject: BehaviorSubject<string | null>;

  const mockProject: Project = {
    id: 'test-project',
    name: 'Test Project',
    completion: 75,
    teamSize: 5,
    projectManager: 'John Doe',
    foreman: 'Jane Smith',
    priority: ProjectPriority.High,
    createdAt: '2024-01-15T10:00:00Z',
    lastModifiedAt: '2024-01-20T14:30:00Z',
    startDate: '2024-01-15T10:00:00Z',
    tags: ['urgent', 'residential'],
    location: 'Test Location',
    status: ProjectStatus.Active,
    description: 'Test project description',
    materialType: 'steel',
    budget: 100000,
    spent: 0,
    estimatedCompletion: ''
  };

  beforeEach(async () => {
    projectsSubject = new BehaviorSubject<Project[]>([]);
    loadingSubject = new BehaviorSubject<boolean>(false);
    errorSubject = new BehaviorSubject<string | null>(null);

    mockDataAccessFacade = {
      getProjects: jest.fn(),
      projects$: projectsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      error$: errorSubject.asObservable()
    } as any;

    mockRouter = {
      navigate: jest.fn()
    } as any;

    mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jest.fn().mockReturnValue('test-project')
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [ProjectDetailsComponent],
      providers: [
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with slug from route on construction', () => {
    expect(component.projectSlug()).toBe('test-project');
  });

  it('should not set slug in constructor if route param is null', () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue(null);
    const newFixture = TestBed.createComponent(ProjectDetailsComponent);
    const newComponent = newFixture.componentInstance;
    expect(newComponent.projectSlug()).toBe('');
  });

  it('should set loading state from facade', () => {
    loadingSubject.next(true);
    expect(component.loading()).toBe(true);

    loadingSubject.next(false);
    expect(component.loading()).toBe(false);
  });

  it('should set error message when facade emits error', () => {
    errorSubject.next('Network error');
    expect(component.error()).toBe('Failed to load project data');

    errorSubject.next(null);
    expect(component.error()).toBeNull();
  });

  it('should find and set project when projects are loaded', () => {
    projectsSubject.next([mockProject]);
    expect(component.project()).toEqual(mockProject);
  });

  it('should set error when project is not found by slug', () => {
    component.projectSlug.set('non-existent-slug');
    projectsSubject.next([mockProject]);
    expect(component.error()).toBe('Project "non-existent-slug" not found');
  });

  it('should not update project when slug is empty', () => {
    component.projectSlug.set('');
    projectsSubject.next([mockProject]);
    expect(component.project()).toBeNull();
  });

  it('should not update project when projects array is empty', () => {
    component.projectSlug.set('test-project');
    projectsSubject.next([]);
    expect(component.project()).toBeNull();
  });

  it('should set error when no slug is provided in route', () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue(null);
    component.ngOnInit();
    expect(component.error()).toBe('No project specified');
  });

  it('should call getProjects on ngOnInit with valid slug', () => {
    component.ngOnInit();
    expect(mockDataAccessFacade.getProjects).toHaveBeenCalled();
  });

  it('should not call getProjects when slug is missing in ngOnInit', () => {
    mockActivatedRoute.snapshot.paramMap.get.mockReturnValue(null);
    mockDataAccessFacade.getProjects.mockClear();
    component.ngOnInit();
    expect(mockDataAccessFacade.getProjects).not.toHaveBeenCalled();
  });

  it('should navigate back to projects list', () => {
    component.onBackToProjects();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects']);
  });

  it('should trigger change detection when loading changes', () => {
    loadingSubject.next(true);
    fixture.detectChanges();
    expect(component.loading()).toBe(true);
  });

  it('should handle effect cleanup on component destruction', () => {
    projectsSubject.next([mockProject]);
    expect(component.project()).toEqual(mockProject);

    fixture.destroy();
    // Verify no errors on destroy
    expect(() => projectsSubject.next([])).not.toThrow();
  });

  describe('computed values', () => {
    beforeEach(() => {
      component.project.set(mockProject);
      component.allFiles.set([
        { id: '1', name: 'file1.dwg' } as ProjectFile,
        { id: '2', name: 'file2.dwg' } as ProjectFile
      ]);
      component.workPackages.set([
        { id: '1', status: 'Completed' } as WorkPackage,
        { id: '2', status: 'In Progress' } as WorkPackage,
        { id: '3', status: 'On Hold' } as WorkPackage,
        { id: '4', status: 'Completed' } as WorkPackage
      ]);
    });

    it('should compute totalModels correctly', () => {
      expect(component.totalModels()).toBe(2);
    });

    it('should return 0 for totalModels when project is null', () => {
      component.project.set(null);
      expect(component.totalModels()).toBe(0);
    });

    it('should compute totalWorkPackages correctly', () => {
      expect(component.totalWorkPackages()).toBe(4);
    });

    it('should compute completedWorkPackages correctly', () => {
      expect(component.completedWorkPackages()).toBe(2);
    });

    it('should compute activeWorkPackages correctly', () => {
      expect(component.activeWorkPackages()).toBe(2);
    });

    it('should handle workPackages with no active or completed statuses', () => {
      component.workPackages.set([
        { id: '1', status: 'Pending' } as WorkPackage,
        { id: '2', status: 'Cancelled' } as WorkPackage
      ]);
      expect(component.completedWorkPackages()).toBe(0);
      expect(component.activeWorkPackages()).toBe(0);
    });

    it('should compute progressPercentage from project', () => {
      expect(component.progressPercentage()).toBe(75);
    });

    it('should return 0 for progressPercentage when project is null', () => {
      component.project.set(null);
      expect(component.progressPercentage()).toBe(0);
    });

    it('should compute teamMembers from project', () => {
      expect(component.teamMembers()).toBe(5);
    });

    it('should return 0 for teamMembers when project is null', () => {
      component.project.set(null);
      expect(component.teamMembers()).toBe(0);
    });

    it('should compute projectManager with default value', () => {
      expect(component.projectManager()).toBe('John Doe');
      component.project.set({ ...mockProject, projectManager: undefined } as Project);
      expect(component.projectManager()).toBe('Unassigned');
    });

    it('should return "Unassigned" for projectManager when project is null', () => {
      component.project.set(null);
      expect(component.projectManager()).toBe('Unassigned');
    });

    it('should compute foreman with default value', () => {
      expect(component.foreman()).toBe('Jane Smith');
      component.project.set({ ...mockProject, foreman: undefined } as Project);
      expect(component.foreman()).toBe('Unassigned');
    });

    it('should return "Unassigned" for foreman when project is null', () => {
      component.project.set(null);
      expect(component.foreman()).toBe('Unassigned');
    });

    it('should compute priority with default value', () => {
      expect(component.priority()).toBe('high');
      component.project.set({ ...mockProject, priority: undefined } as Project);
      expect(component.priority()).toBe('medium');
    });

    it('should return "medium" for priority when project is null', () => {
      component.project.set(null);
      expect(component.priority()).toBe('medium');
    });

    it('should compute createdDate from createdAt', () => {
      const formatted = component.createdDate();
      expect(formatted).toContain('Jan');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
    });

    it('should fallback to startDate when createdAt is missing', () => {
      component.project.set({ ...mockProject, createdAt: undefined } as Project);
      const formatted = component.createdDate();
      expect(formatted).toContain('Jan');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
    });

    it('should compute lastModifiedDate', () => {
      const formatted = component.lastModifiedDate();
      expect(formatted).toContain('Jan');
      expect(formatted).toContain('20');
      expect(formatted).toContain('2024');
    });

    it('should return "Not available" when dates are missing', () => {
      component.project.set({ ...mockProject, createdAt: undefined, startDate: undefined, lastModifiedAt: undefined } as Project);
      expect(component.createdDate()).toBe('Not available');
      expect(component.lastModifiedDate()).toBe('Not available');
    });

    it('should return "Not available" for dates when project is null', () => {
      component.project.set(null);
      expect(component.createdDate()).toBe('Not available');
      expect(component.lastModifiedDate()).toBe('Not available');
    });

    it('should compute projectTags', () => {
      expect(component.projectTags()).toEqual(['urgent', 'residential']);
    });

    it('should return empty array when no tags', () => {
      component.project.set({ ...mockProject, tags: undefined } as Project);
      expect(component.projectTags()).toEqual([]);
    });

    it('should return empty array for tags when project is null', () => {
      component.project.set(null);
      expect(component.projectTags()).toEqual([]);
    });
  });

  describe('formatDate', () => {
    it('should format string date correctly', () => {
      const result = component.formatDate('2024-01-15T10:00:00Z');
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should format Date object correctly', () => {
      const date = new Date('2024-01-15T10:00:00Z');
      const result = component.formatDate(date);
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should return "N/A" for null or undefined', () => {
      expect(component.formatDate(null as any)).toBe('N/A');
      expect(component.formatDate(undefined as any)).toBe('N/A');
      expect(component.formatDate('')).toBe('N/A');
    });
  });
});
