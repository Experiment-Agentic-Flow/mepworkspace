import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  CreateProjectRequest,
  Project,
  SearchProjectsRequest,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/model';
import { API_MESSAGES_CONTEXT } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { ProjectsDataAccessConfig } from '../config/projects.config';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let httpMock: HttpTestingController;
  let corsaApiUrl: string;

  const mockProject: Project = {
    id: 'test-id-1',
    name: 'Test Project',
    description: 'Test Description',
    status: 'pending',
    priority: 'high',
    materialType: 'steel',
    startDate: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    const config: ProjectsDataAccessConfig = {
      corsaApiUrl: 'http://api.service',
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProjectsService, { provide: ProjectsDataAccessConfig, useValue: config }],
    });
    service = TestBed.inject(ProjectsService);
    httpMock = TestBed.inject(HttpTestingController);
    corsaApiUrl = TestBed.inject(ProjectsDataAccessConfig).corsaApiUrl;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('searchProjects', () => {
    it('should search projects with pagination', () => {
      const request: SearchProjectsRequest = {
        pagination: {
          type: 'offset',
          pageIndex: 0,
          pageSize: 100,
        },
      };

      const mockResponse = {
        data: [mockProject],
        pagination: { totalItems: 1, pageIndex: 0, pageSize: 100 },
      };

      service.searchProjects(request).subscribe((result) => {
        expect(result.data).toEqual([mockProject]);
        expect(result.pagination?.totalItems).toBe(1);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);
    });

    it('should include api messages context when provided', () => {
      const request: SearchProjectsRequest = {
        pagination: {
          type: 'offset',
          pageIndex: 0,
          pageSize: 100,
        },
      };

      const mockResponse = {
        data: [mockProject],
        pagination: { totalItems: 1, pageIndex: 0, pageSize: 100 },
      };

      service.searchProjects(request, 'context-1').subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/search`);
      expect(req.request.context.get(API_MESSAGES_CONTEXT)).toBe('context-1');
      req.flush(mockResponse);
    });

    it('should apply defaults when response data and pagination are missing', () => {
      const request: SearchProjectsRequest = {
        pagination: {
          type: 'offset',
          pageIndex: 0,
          pageSize: 100,
        },
      };

      const mockResponse = {
        data: null,
        pagination: null,
      } as any;

      service.searchProjects(request).subscribe((result) => {
        expect(result.data).toEqual([]);
        expect(result.pagination).toEqual({});
        expect(result.totalProjectCount).toBe(0);
        expect(result.totalAssembliesCount).toBe(0);
        expect(result.totalActiveProjects).toBe(0);
        expect(result.totalAvgCompletion).toBe(0);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/search`);
      req.flush(mockResponse);
    });
  });

  describe('getTCProjects', () => {
    it('should return Trimble Connect projects', () => {
      const tcProjects = [
        { id: 'tc-1', name: 'TC Project 1' },
        { id: 'tc-2', name: 'TC Project 2' },
      ];

      service.getTCProjects().subscribe((result) => {
        expect(result).toEqual(tcProjects);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/connectProjects`);
      expect(req.request.method).toBe('GET');
      req.flush(tcProjects);
    });

    it('should handle HTTP errors in getTCProjects', () => {
      service.getTCProjects().subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(503);
        },
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/connectProjects`);
      req.flush('Service Unavailable', { status: 503, statusText: 'Service Unavailable' });
    });
  });

  describe('getProjectById', () => {
    it('should fetch a project by id', () => {
      service.getProjectById(mockProject.id as string).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/${mockProject.id}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockProject);
    });
  });

  describe('createProject', () => {
    it('should create project with valid data', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
        description: 'New Description',
        status: 'pending',
        priority: 'medium',
        materialType: 'aluminum',
        projectType: 'HVAC',
        startDate: '2024-01-02T00:00:00Z',
      };

      service.createProject(projectData).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(projectData);
      req.flush(mockProject);
    });
  });

  describe('updateProject', () => {
    it('should update project by id', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        description: 'Updated Description',
        status: 'in-progress',
        priority: 'high',
        materialType: 'steel',
        startDate: '2024-01-03T00:00:00Z',
      };

      service.updateProject('test-id-1', projectData).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(projectData);
      req.flush(mockProject);
    });
  });

  describe('deleteProject', () => {
    it('should delete project by id', () => {
      service.deleteProject(mockProject.id as string).subscribe((result) => {
        expect(result).toBeUndefined();
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/${mockProject.id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('error handling', () => {
    it('should handle HTTP errors in searchProjects', () => {
      const request: SearchProjectsRequest = {
        pagination: {
          type: 'offset',
          pageIndex: 0,
          pageSize: 100,
        },
      };

      service.searchProjects(request).subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/search`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle HTTP errors in createProject', () => {
      const projectData: CreateProjectRequest = {
        name: 'Test Project',
        description: 'Test Description',
        status: 'pending',
        priority: 'medium',
        materialType: 'steel',
        projectType: 'HVAC',
        startDate: '2024-01-02T00:00:00Z',
      };

      service.createProject(projectData).subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(400);
        },
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project`);
      req.flush('Bad Request', { status: 400, statusText: 'Bad Request' });
    });

    it('should handle HTTP errors in deleteProject', () => {
      service.deleteProject(mockProject.id as string).subscribe({
        next: () => fail('Expected error'),
        error: (error) => {
          expect(error.status).toBe(404);
        },
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/${mockProject.id}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });
});
