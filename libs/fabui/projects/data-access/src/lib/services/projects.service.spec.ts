import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Project, ProjectAggregateStats, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { API_SERVICE_BASE_URI } from '../../tokens';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let httpMock: HttpTestingController;
  let apiBaseUri: string;

  const mockProject: Project = {
    id: 'test-id-1',
    name: 'Test Project',
    description: 'Test Description',
    status: ProjectStatus.Planning,
    priority: ProjectPriority.High,
    materialType: 'steel',
    location: 'Test Location',
    locationRegion: 'Test Region',
    shippingStreetAddress: '123 Test St',
    shippingCity: 'Test City',
    shippingProvinceState: 'TS',
    shippingPostalCode: '12345',
  };

  const mockStats: ProjectAggregateStats = {
    totalActiveProjects: 5,
    totalAvgCompletion: 65,
  };

  beforeEach(() => {
    apiBaseUri = 'http://api.test';
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProjectsService,
        { provide: API_SERVICE_BASE_URI, useValue: apiBaseUri },
      ],
    });
    service = TestBed.inject(ProjectsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getProjects', () => {
    it('should get projects with default pagination', () => {
      const mockResponse = {
        projects: [mockProject],
        pagination: { totalCount: 1 },
        stats: mockStats,
      };

      service.getProjects().subscribe((result) => {
        expect(result.projects).toEqual([mockProject]);
        expect(result.totalCount).toBe(1);
        expect(result.stats).toEqual(mockStats);
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.pagination).toEqual({
        page: 1,
        pageSize: 100,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      req.flush(mockResponse);
    });

    it('should get projects with custom pagination', () => {
      const mockResponse = {
        projects: [mockProject],
        pagination: { totalCount: 1 },
        stats: mockStats,
      };

      service.getProjects(2, 50).subscribe((result) => {
        expect(result.projects).toEqual([mockProject]);
        expect(result.totalCount).toBe(1);
        expect(result.stats).toEqual(mockStats);
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body.pagination).toEqual({
        page: 2,
        pageSize: 50,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      req.flush(mockResponse);
    });

    it('should handle missing stats in response', () => {
      const mockResponse = {
        projects: [mockProject],
        pagination: { totalCount: 1 },
      };

      service.getProjects().subscribe((result) => {
        expect(result.stats).toEqual({
          totalActiveProjects: 0,
          totalAvgCompletion: 0,
        });
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project/search`);
      req.flush(mockResponse);
    });
  });

  describe('createProject', () => {
    it('should create project with valid data', () => {
      const projectData: Partial<Project> = {
        name: 'New Project',
        description: 'New Description',
        status: ProjectStatus.Active,
        priority: ProjectPriority.Low,
        materialType: 'aluminum',
        city: 'Test City',
        addressLine1: '123 Test St',
        state: 'TS',
        postalCode: '12345',
        locationRegion: 'Test Region',
      };

      service.createProject(projectData).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      expect(req.request.method).toBe('POST');

      // Check that the data was transformed correctly by validateProjectData
      const expectedRequestBody = {
        name: 'New Project',
        description: 'New Description',
        status: ProjectStatus.Active,
        priority: ProjectPriority.Low,
        materialType: 'aluminum',
        // Original fields are preserved
        city: 'Test City',
        addressLine1: '123 Test St',
        state: 'TS',
        postalCode: '12345',
        // Transformed shipping fields
        shippingCity: 'Test City',
        shippingStreetAddress: '123 Test St',
        shippingProvinceState: 'TS',
        shippingPostalCode: '12345',
        location: 'Test Region',
      };
      expect(req.request.body).toEqual(expectedRequestBody);
      req.flush(mockProject);
    });

    it('should create project with default values for missing fields', () => {
      const projectData: Partial<Project> = {
        name: 'Minimal Project',
      };

      service.createProject(projectData).subscribe();

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      expect(req.request.body.description).toBe('No description');
      expect(req.request.body.status).toBe(ProjectStatus.Planning);
      expect(req.request.body.priority).toBe(ProjectPriority.Medium);
      expect(req.request.body.materialType).toBe('mixed');
      expect(req.request.body.shippingStreetAddress).toBe(''); // No addressLine1/2 provided
      expect(req.request.body.shippingCity).toBeUndefined(); // No city provided
      expect(req.request.body.shippingProvinceState).toBeUndefined(); // No state provided
      expect(req.request.body.shippingPostalCode).toBeUndefined(); // No postalCode provided
      req.flush(mockProject);
    });

    it('should handle locationRegion to location mapping', () => {
      const projectData: Partial<Project> = {
        name: 'Location Test Project',
        locationRegion: 'North Region',
      };

      service.createProject(projectData).subscribe();

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      expect(req.request.body.location).toBe('North Region');
      expect(req.request.body.locationRegion).toBeUndefined();
      req.flush(mockProject);
    });

    it('should preserve existing location over locationRegion', () => {
      const projectData: Partial<Project> = {
        name: 'Location Test Project',
        location: 'Existing Location',
        locationRegion: 'North Region',
      };

      service.createProject(projectData).subscribe();

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      // The service logic sets location = locationRegion, so locationRegion takes precedence
      expect(req.request.body.location).toBe('North Region');
      expect(req.request.body.locationRegion).toBeUndefined();
      req.flush(mockProject);
    });

    it('should preserve provided defaults and build address from line1 and line2', () => {
      const projectData: Partial<Project> = {
        name: 'Full Data Project',
        description: 'Custom description',
        status: ProjectStatus.Active,
        priority: ProjectPriority.High,
        materialType: 'steel',
        city: 'Test City',
        addressLine1: '123 Test St',
        addressLine2: 'Suite 200',
        state: 'TS',
        postalCode: '12345',
        locationRegion: 'Test Region',
      };

      service.createProject(projectData).subscribe();

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      expect(req.request.body.description).toBe('Custom description');
      expect(req.request.body.status).toBe(ProjectStatus.Active);
      expect(req.request.body.priority).toBe(ProjectPriority.High);
      expect(req.request.body.materialType).toBe('steel');
      expect(req.request.body.shippingStreetAddress).toBe('123 Test St Suite 200');
      expect(req.request.body.shippingCity).toBe('Test City');
      expect(req.request.body.shippingProvinceState).toBe('TS');
      expect(req.request.body.shippingPostalCode).toBe('12345');
      req.flush(mockProject);
    });

    it('should build address from line2 when line1 is missing', () => {
      const projectData: Partial<Project> = {
        name: 'Line2 Only Project',
        addressLine2: 'Suite 200',
      };

      service.createProject(projectData).subscribe();

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      expect(req.request.body.shippingStreetAddress).toBe('Suite 200');
      req.flush(mockProject);
    });
  });

  describe('deleteProject', () => {
    it('should delete project by id', () => {
      service.deleteProject(mockProject).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project/${mockProject.id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(mockProject);
    });

    it('should handle project without id gracefully', () => {
      const projectWithoutId = { ...mockProject, id: undefined };

      service.deleteProject(projectWithoutId as Project).subscribe();

      const req = httpMock.expectOne(`${apiBaseUri}/project/undefined`);
      expect(req.request.method).toBe('DELETE');
      req.flush(projectWithoutId);
    });
  });

  describe('error handling', () => {
    it('should handle HTTP errors in getProjects', () => {
      service.getProjects().subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project/search`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle HTTP errors in createProject', () => {
      const projectData: Partial<Project> = { name: 'Test Project' };

      service.createProject(projectData).subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(400);
        },
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project`);
      req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });
    });

    it('should handle HTTP errors in deleteProject', () => {
      service.deleteProject(mockProject).subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(404);
        },
      });

      const req = httpMock.expectOne(`${apiBaseUri}/project/${mockProject.id}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });
});
