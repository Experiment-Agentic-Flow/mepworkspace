import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DataAccessService } from './service';
import { DataAccessFacade } from './facade';
import { Project, ProjectStatus, ProjectPriority } from '../models/project.model';

// Mock environment module
const mockEnvironment = {
  corsaURI: 'https://api.test.com',
};

jest.mock('apps/fabui/src/environments/environment', () => ({
  environment: mockEnvironment,
}));

describe('DataAccessService', () => {
  let service: DataAccessService;
  let httpMock: HttpTestingController;
  let facade: jest.Mocked<DataAccessFacade>;

  beforeEach(() => {
    const facadeMock = {
      mockDataMode: jest.fn().mockReturnValue(false),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DataAccessService,
        { provide: DataAccessFacade, useValue: facadeMock },
      ],
    });

    service = TestBed.inject(DataAccessService);
    httpMock = TestBed.inject(HttpTestingController);
    facade = TestBed.inject(DataAccessFacade) as jest.Mocked<DataAccessFacade>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSampleStrings', () => {
    it('should return sample strings', (done) => {
      const expectedStrings = ['Alpha', 'Bravo', 'Charlie'];

      service.getSampleStrings().subscribe((strings) => {
        expect(strings).toEqual(expectedStrings);
        done();
      });
    });
  });

  describe('getProjects', () => {
    it('should return projects with delay', (done) => {
      service.getProjects().subscribe((projects) => {
        expect(projects).toBeDefined();
        expect(Array.isArray(projects)).toBe(true);
        done();
      });
    });
  });

  describe('getUsers', () => {
    it('should return users mapped from workers with delay', (done) => {
      service.getUsers().subscribe((users) => {
        expect(users).toBeDefined();
        expect(Array.isArray(users)).toBe(true);
        if (users.length > 0) {
          expect(users[0].id).toBeDefined();
          expect(users[0].name).toBeDefined();
          expect(users[0].email).toBeDefined();
          expect(users[0].role).toBeDefined();
        }
        done();
      });
    });
  });

  describe('getTasks', () => {
    it('should return tasks with delay', (done) => {
      service.getTasks().subscribe((tasks) => {
        expect(tasks).toBeDefined();
        expect(Array.isArray(tasks)).toBe(true);
        done();
      });
    });
  });

  describe('createProject', () => {
    const projectData: Partial<Project> = {
      name: 'Test Project',
      location: 'North America',
      description: 'Test Description',
    };

    describe('when mockDataMode is enabled', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(true);
        jest.spyOn(console, 'log').mockImplementation();
      });

      afterEach(() => {
        jest.restoreAllMocks();
      });

      it('should create project with mock data', (done) => {
        service.createProject(projectData).subscribe((project) => {
          expect(project).toBeDefined();
          expect(project.id).toMatch(/^PROJ-[A-Z0-9]+$/);
          expect(project.name).toBe('Test Project');
          expect(project.location).toBe('North America');
          expect(project.description).toBe('Test Description');
          expect(project.status).toBe('pending');
          expect(project.priority).toBe('medium');
          expect(project.materialType).toBe('mixed');
          expect(project.color).toBe('#0e416c');
          expect(console.log).toHaveBeenCalledWith(
            '\nMockDataMode mode enabled - project creation simulated'
          );
          done();
        });
      });

      it('should apply defaults when fields are missing', (done) => {
        const minimalData: Partial<Project> = { name: 'Minimal Project' };

        service.createProject(minimalData).subscribe((project) => {
          expect(project.location).toBe('');
          expect(project.description).toBe('');
          expect(project.status).toBe('pending');
          expect(project.priority).toBe('medium');
          expect(project.materialType).toBe('mixed');
          expect(project.teamSize).toBe(1);
          expect(project.budget).toBe(0);
          expect(project.spent).toBe(0);
          expect(project.completion).toBe(0);
          done();
        });
      });

      it('should preserve provided optional fields', (done) => {
        const fullData: Partial<Project> = {
          ...projectData,
          prefix: 'PRJ',
          sequence: '001',
          suffix: 'A',
          company: 'ACME Corp',
          teamSize: 10,
          budget: 500000,
        };

        service.createProject(fullData).subscribe((project) => {
          expect(project.prefix).toBe('PRJ');
          expect(project.sequence).toBe('001');
          expect(project.suffix).toBe('A');
          expect(project.company).toBe('ACME Corp');
          expect(project.teamSize).toBe(10);
          expect(project.budget).toBe(500000);
          done();
        });
      });

      it('should generate timestamps for createdAt and lastModifiedAt', (done) => {
        service.createProject(projectData).subscribe((project) => {
          expect(project.createdAt).toBeDefined();
          expect(project.lastModifiedAt).toBeDefined();
          expect(project.createdBy).toBe('current-user');
          expect(project.lastModifiedBy).toBe('current-user');
          done();
        });
      });
    });

    describe('when mockDataMode is disabled', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(false);
        jest.spyOn(console, 'log').mockImplementation();
      });

      afterEach(() => {
        jest.restoreAllMocks();
      });

      it('should call the real API endpoint', (done) => {
        const expectedProject: Project = {
          id: 'PROJ-001',
          name: 'Test Project',
          location: 'North America',
          description: 'Test Description',
          status: ProjectStatus.Planning,
          priority: ProjectPriority.Medium,
          materialType: 'mixed',
          teamSize: 1,
          budget: 0,
          spent: 0,
          completion: 0,
          startDate: jasmine.any(String) as any,
          estimatedCompletion: '',
          color: '#0e416c',
          createdAt: jasmine.any(String) as any,
          createdBy: 'user1',
          lastModifiedAt: jasmine.any(String) as any,
          lastModifiedBy: 'user1',
        };

        service.createProject(projectData).subscribe((project) => {
          expect(project).toEqual(expectedProject);
          expect(console.log).toHaveBeenCalledWith(
            '\nMockDataMode mode disabled - calling real endpoint'
          );
          done();
        });

        const req = httpMock.expectOne(`${mockEnvironment.corsaURI}/project`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body.name).toBe('Test Project');
        expect(req.request.body.location).toBe('North America');
        expect(req.request.body.description).toBe('Test Description');
        req.flush(expectedProject);
      });

      it('should validate and apply defaults before API call', (done) => {
        const minimalData: Partial<Project> = { name: 'API Project' };

        service.createProject(minimalData).subscribe(() => {
          done();
        });

        const req = httpMock.expectOne(`${mockEnvironment.corsaURI}/project`);
        expect(req.request.body.location).toBe('North America');
        expect(req.request.body.description).toBe('No description');
        expect(req.request.body.status).toBe(ProjectStatus.Planning);
        expect(req.request.body.priority).toBe(ProjectPriority.Medium);
        expect(req.request.body.materialType).toBe('mixed');
        req.flush({} as Project);
      });
    });
  });

  describe('validateProjectData (private method)', () => {
    it('should apply default values to partial project data', (done) => {
      // Test through createProject since validateProjectData is private
      facade.mockDataMode.mockReturnValue(false);
      const minimalData: Partial<Project> = { name: 'Validation Test' };

      service.createProject(minimalData).subscribe(() => {
        done();
      });

      const req = httpMock.expectOne(`${mockEnvironment.corsaURI}/project`);
      const requestBody = req.request.body;

      expect(requestBody.location).toBe('North America');
      expect(requestBody.description).toBe('No description');
      expect(requestBody.status).toBe(ProjectStatus.Planning);
      expect(requestBody.priority).toBe(ProjectPriority.Medium);
      expect(requestBody.materialType).toBe('mixed');
      req.flush({} as Project);
    });

    it('should preserve existing values when validating', (done) => {
      facade.mockDataMode.mockReturnValue(false);
      const fullData: Partial<Project> = {
        name: 'Full Project',
        location: 'Europe',
        description: 'Custom description',
        status: ProjectStatus.Active,
        priority: ProjectPriority.High,
        materialType: 'steel',
      };

      service.createProject(fullData).subscribe(() => {
        done();
      });

      const req = httpMock.expectOne(`${mockEnvironment.corsaURI}/project`);
      const requestBody = req.request.body;

      expect(requestBody.location).toBe('Europe');
      expect(requestBody.description).toBe('Custom description');
      expect(requestBody.status).toBe(ProjectStatus.Active);
      expect(requestBody.priority).toBe(ProjectPriority.High);
      expect(requestBody.materialType).toBe('steel');
      req.flush({} as Project);
    });
  });
});
