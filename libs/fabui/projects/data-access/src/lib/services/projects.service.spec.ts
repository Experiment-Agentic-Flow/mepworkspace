import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  CreateProjectRequest,
  Project,
  SearchProjectsRequest,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/models';
import { API_MESSAGES_CONTEXT } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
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
    startDate: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    jest.resetAllMocks();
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

      const req = httpMock.expectOne(`${corsaApiUrl}/project/${mockProject.id}?includeImageDownloadUrl=true`);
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

    it('should transform projectPhoto to projectImageUpload when image is provided', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
        description: 'New Description',
        status: 'pending',
        projectType: 'HVAC',
        projectPhoto:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };

      service.createProject(projectData).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const postReq = httpMock.expectOne(`${corsaApiUrl}/project`);
      expect(postReq.request.method).toBe('POST');

      // Verify projectPhoto was transformed to projectImageUpload
      const sentBody = postReq.request.body as any;
      expect(sentBody.projectPhoto).toBeUndefined();
      expect(sentBody.projectImageUpload).toBeDefined();
      expect(sentBody.projectImageUpload.fileName).toBe('project-image.png');
      expect(sentBody.projectImageUpload.contentType).toBe('image/png');
      expect(sentBody.projectImageUpload.contentBase64).toBe(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      );

      // Return response with ID
      const postResponse = { ...mockProject, id: 'new-id' } as any;
      postReq.flush(postResponse);

      // Refetch with includeImageDownloadUrl=true because POST doesn't return it
      const getReq = httpMock.expectOne(`${corsaApiUrl}/project/new-id?includeImageDownloadUrl=true`);
      expect(getReq.request.method).toBe('GET');
      getReq.flush(mockProject);
    });

    it('should handle projectPhoto with JPEG content type', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
        projectPhoto: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      };

      service.createProject(projectData).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const postReq = httpMock.expectOne(`${corsaApiUrl}/project`);
      const sentBody = postReq.request.body as any;
      expect(sentBody.projectImageUpload.fileName).toBe('project-image.jpg');
      expect(sentBody.projectImageUpload.contentType).toBe('image/jpeg');

      const postResponse = { ...mockProject, id: 'new-id' } as any;
      postReq.flush(postResponse);

      const getReq = httpMock.expectOne(`${corsaApiUrl}/project/new-id?includeImageDownloadUrl=true`);
      getReq.flush(mockProject);
    });

    it('should handle response with projectImage.downloadUrl and map to projectPhoto', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
      };

      const mockApiResponse = {
        id: 'test-id',
        name: 'New Project',
        projectImage: {
          downloadUrl: 'https://example.com/image.png',
        },
      } as any;

      service.createProject(projectData).subscribe((result) => {
        expect(result.projectPhoto).toBe('https://example.com/image.png');
      });

      // No image in request, so no refetch should happen
      const req = httpMock.expectOne(`${corsaApiUrl}/project`);
      req.flush(mockApiResponse);
    });

    it('should handle response without projectImage gracefully', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
      };

      const mockApiResponse = {
        id: 'test-id',
        name: 'New Project',
      } as any;

      service.createProject(projectData).subscribe((result) => {
        expect(result.projectPhoto).toBeUndefined();
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project`);
      req.flush(mockApiResponse);
    });

    it('should return response with projectImage.downloadUrl mapped to projectPhoto', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
        projectPhoto:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };

      const mockApiResponse = {
        id: 'test-id',
        name: 'New Project',
        projectImage: {
          downloadUrl: 'https://example.com/image.png',
        },
      } as any;

      service.createProject(projectData).subscribe((result) => {
        // projectImage.downloadUrl should be mapped to projectPhoto
        expect(result.projectPhoto).toBe('https://example.com/image.png');
      });

      // POST response now includes projectImage.downloadUrl directly
      const req = httpMock.expectOne(`${corsaApiUrl}/project`);
      req.flush(mockApiResponse);

      // Refetch with includeImageDownloadUrl=true because POST doesn't return it
      const getReq = httpMock.expectOne(`${corsaApiUrl}/project/test-id?includeImageDownloadUrl=true`);
      getReq.flush(mockApiResponse);
    });

    it('should not refetch when createProject has no image upload', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project',
      };

      service.createProject(projectData).subscribe((result) => {
        expect(result).toEqual(mockProject);
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project`);
      req.flush(mockProject);

      httpMock.expectNone(`${corsaApiUrl}/project/${mockProject.id}?includeImageDownloadUrl=true`);
    });

    it('should fallback to original response when createProject refetch fails', () => {
      const projectData: CreateProjectRequest = {
        name: 'New Project with Photo',
        projectPhoto:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };

      const createdProjectResponse = { id: 'created-id', name: 'New Project with Photo' } as any;

      service.createProject(projectData).subscribe((result) => {
        expect(result.id).toBe('created-id');
        expect(result.projectPhoto).toBeNull();
      });

      const postReq = httpMock.expectOne(`${corsaApiUrl}/project`);
      postReq.flush(createdProjectResponse);

      const getReq = httpMock.expectOne(`${corsaApiUrl}/project/created-id?includeImageDownloadUrl=true`);
      getReq.error(new ErrorEvent('Network error'), { status: 500 });
    });
  });

  describe('updateProject', () => {
    it('should send a PATCH request with replace operations for provided fields', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        description: 'Updated Description',
        status: 'in-progress',
        startDate: '2024-01-03T00:00:00Z',
      };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({
        operations: [
          { op: 'replace', path: '/name', value: 'Updated Project' },
          { op: 'replace', path: '/status', value: 'in-progress' },
          { op: 'replace', path: '/description', value: 'Updated Description' },
          { op: 'replace', path: '/startDate', value: '2024-01-03T00:00:00Z' },
        ],
      });
      req.flush(mockProject);
    });

    it('should emit a remove operation for null fields', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        status: 'in-progress',
        description: null,
        notes: null,
      };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.body).toEqual({
        operations: [
          { op: 'replace', path: '/name', value: 'Updated Project' },
          { op: 'replace', path: '/status', value: 'in-progress' },
          { op: 'remove', path: '/description' },
          { op: 'remove', path: '/notes' },
        ],
      });
      req.flush(mockProject);
    });

    it('should omit undefined fields from operations', () => {
      const projectData: UpdateProjectRequest = { name: 'Minimal', status: 'pending' };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.body.operations).toHaveLength(2);
      req.flush(mockProject);
    });

    it('should send the generalContractor ID string, not the full association object', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        status: 'in-progress',
        generalContractor: { id: 'gc-123', name: 'Acme Corp' },
      };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.body.operations).toContainEqual({
        op: 'replace',
        path: '/generalContractor',
        value: 'gc-123',
      });
      req.flush(mockProject);
    });

    it('should emit a remove operation when generalContractor is null', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        status: 'in-progress',
        generalContractor: null,
      };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.body.operations).toContainEqual({ op: 'remove', path: '/generalContractor' });
      req.flush(mockProject);
    });

    it('should never include trimbleConnect in patch operations', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        status: 'in-progress',
        trimbleConnect: { region: 'us', projectId: 'tc-456' },
      };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      const paths = req.request.body.operations.map((op: { path: string }) => op.path);
      expect(paths).not.toContain('/trimbleConnect');
      req.flush(mockProject);
    });

    it('should include api messages context when provided', () => {
      const projectData: UpdateProjectRequest = { name: 'Updated Project', status: 'in-progress' };

      service.updateProject('test-id-1', projectData, 'context-update').subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.context.get(API_MESSAGES_CONTEXT)).toBe('context-update');
      req.flush(mockProject);
    });

    it('should transform projectPhoto to projectImageUpload when image is provided', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
        projectPhoto:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };

      service.updateProject('test-id-1', projectData).subscribe();

      const req = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(req.request.method).toBe('PATCH');
      const body = req.request.body as any;
      expect(body.operations).toContainEqual({ op: 'replace', path: '/name', value: 'Updated Project' });
      expect(body.operations).toContainEqual(
        expect.objectContaining({
          op: 'replace',
          path: '/projectImage',
          value: expect.objectContaining({ fileName: 'project-image.png', contentType: 'image/png' }),
        })
      );
      expect(body.projectPhoto).toBeUndefined();
      req.flush({ ...mockProject, id: 'test-id-1' });
    });

    it('should handle response with projectImage.downloadUrl and map to projectPhoto', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project',
      };

      const mockApiResponse = {
        id: 'test-id',
        name: 'Updated Project',
        projectImage: {
          downloadUrl: 'https://example.com/updated-image.png',
        },
      } as any;

      service.updateProject('test-id-1', projectData).subscribe((result) => {
        expect(result.projectPhoto).toBe('https://example.com/updated-image.png');
      });

      const patchReq = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      patchReq.flush({ ...mockApiResponse, id: 'test-id-1' });
    });

    it('should fallback to original response when refetch fails after updateProject with image', () => {
      const projectData: UpdateProjectRequest = {
        name: 'Updated Project with Photo',
        projectPhoto:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };

      const updatedProjectResponse = {
        id: 'test-id-1',
        name: 'Updated Project with Photo',
      } as any;

      service.updateProject('test-id-1', projectData).subscribe((result) => {
        // Falls back to the PATCH response when GET refetch fails
        expect(result.id).toBe('test-id-1');
        expect(result.projectPhoto).toBeNull();
      });

      const patchReq = httpMock.expectOne(`${corsaApiUrl}/project/test-id-1`);
      expect(patchReq.request.method).toBe('PATCH');
      patchReq.flush(updatedProjectResponse);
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

  describe('Response transformation - projectImage to projectPhoto mapping', () => {
    it('should map projectImage.downloadUrl to projectPhoto in searchProjects', () => {
      const request: SearchProjectsRequest = {
        pagination: { type: 'offset', pageIndex: 0, pageSize: 10 },
      };

      const mockApiResponse = {
        data: [
          {
            id: 'project-1',
            name: 'Project with Image',
            projectImage: {
              downloadUrl: 'https://example.com/images/project1.png',
            },
          },
        ],
        pagination: { totalItems: 1 },
      };

      service.searchProjects(request).subscribe((result) => {
        expect(result.data[0].projectPhoto).toBe('https://example.com/images/project1.png');
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/search`);
      req.flush(mockApiResponse);
    });

    it('should handle projectImage.downloadUrl in getProjectById', () => {
      const mockApiResponse = {
        id: 'project-1',
        name: 'Project with Image',
        projectImage: {
          downloadUrl: 'https://example.com/images/detail.png',
        },
      };

      service.getProjectById('project-1').subscribe((result) => {
        expect(result.projectPhoto).toBe('https://example.com/images/detail.png');
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/project-1?includeImageDownloadUrl=true`);
      req.flush(mockApiResponse);
    });

    it('should handle missing projectImage gracefully', () => {
      const mockApiResponse = {
        id: 'project-1',
        name: 'Project without Image',
      };

      service.getProjectById('project-1').subscribe((result) => {
        expect(result.projectPhoto).toBeUndefined();
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/project-1?includeImageDownloadUrl=true`);
      req.flush(mockApiResponse);
    });

    it('should preserve existing projectPhoto if no projectImage', () => {
      const mockApiResponse = {
        id: 'project-1',
        name: 'Project',
        projectPhoto: 'https://old-url.com/image.png',
      };

      service.getProjectById('project-1').subscribe((result) => {
        expect(result.projectPhoto).toBe('https://old-url.com/image.png');
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/project/project-1?includeImageDownloadUrl=true`);
      req.flush(mockApiResponse);
    });
  });
});
