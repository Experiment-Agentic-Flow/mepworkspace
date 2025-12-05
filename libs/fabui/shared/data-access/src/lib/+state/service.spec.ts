import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { environment } from 'apps/fabui/src/environments/environment';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_WORKERS } from '../mock-database.data';
import { Project, ProjectPriority, ProjectStatus } from '../models/project.model';
import { DataAccessFacade } from './facade';
import { DataAccessService } from './service';

describe('DataAccessService', () => {
  let service: DataAccessService;
  let httpClient: jest.Mocked<HttpClient>;
  let facade: jest.Mocked<DataAccessFacade>;

  beforeEach(() => {
    const httpClientMock = {
      post: jest.fn(),
      get: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    };

    const facadeMock = {
      mockDataMode: jest.fn().mockReturnValue(false),
      sandboxMode: jest.fn().mockReturnValue(false),
    };

    TestBed.configureTestingModule({
      providers: [
        DataAccessService,
        { provide: HttpClient, useValue: httpClientMock },
        { provide: DataAccessFacade, useValue: facadeMock },
      ],
    });

    service = TestBed.inject(DataAccessService);
    httpClient = TestBed.inject(HttpClient) as jest.Mocked<HttpClient>;
    facade = TestBed.inject(DataAccessFacade) as jest.Mocked<DataAccessFacade>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSampleStrings', () => {
    it('should return an array of sample strings', (done) => {
      service.getSampleStrings().subscribe((result) => {
        expect(result).toEqual(['Alpha', 'Bravo', 'Charlie']);
        expect(result).toHaveLength(3);
        done();
      });
    });
  });

  describe('getProjects', () => {
    it('should return mock projects when mockDataMode is enabled', (done) => {
      facade.mockDataMode.mockReturnValue(true);
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      service.getProjects().subscribe((result) => {
        expect(result).toEqual(MOCK_PROJECTS);
        expect(consoleSpy).toHaveBeenCalledWith(
          '\nMockDataMode mode enabled - returning mock projects'
        );
        expect(httpClient.post).not.toHaveBeenCalled();
        consoleSpy.mockRestore();
        done();
      });
    });

    it('should call real API endpoint when mockDataMode is disabled', (done) => {
      facade.mockDataMode.mockReturnValue(false);
      const mockApiResponse = {
        projects: [
          { id: '1', name: 'Test Project', status: 'active' },
          { id: '2', name: 'Another Project', status: 'pending' },
        ],
      };
      httpClient.post.mockReturnValue(of(mockApiResponse));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      service.getProjects().subscribe((result) => {
        expect(result).toEqual(mockApiResponse.projects);
        expect(httpClient.post).toHaveBeenCalledWith(
          `${environment.corsaURI}/project/search`,
          {}
        );
        expect(consoleSpy).toHaveBeenCalledWith(
          '\nMockDataMode mode disabled - calling real project/search endpoint'
        );
        consoleSpy.mockRestore();
        done();
      });
    });

    it('should handle API errors gracefully', (done) => {
      facade.mockDataMode.mockReturnValue(false);
      const mockError = new Error('API Error');
      httpClient.post.mockReturnValue(throwError(() => mockError));

      service.getProjects().subscribe({
        next: () => fail('should have errored'),
        error: (error) => {
          expect(error).toBe(mockError);
          done();
        },
      });
    });
  });

  describe('getUsers', () => {
    it('should return users mapped from workers', (done) => {
      service.getUsers().subscribe((result) => {
        expect(result).toHaveLength(MOCK_WORKERS.length);
        result.forEach((user, index) => {
          expect(user.id).toBe(MOCK_WORKERS[index].id);
          expect(user.name).toBe(MOCK_WORKERS[index].name);
          expect(user.email).toBe(MOCK_WORKERS[index].email);
          expect(user.role).toBe(MOCK_WORKERS[index].role);
        });
        done();
      });
    });
  });

  describe('getTasks', () => {
    it('should return mock tasks', (done) => {
      service.getTasks().subscribe((result) => {
        expect(result).toEqual(MOCK_TASKS);
        done();
      });
    });
  });

  describe('createProject', () => {
    const mockProjectData: Partial<Project> = {
      name: 'New Test Project',
      location: 'Test Location',
      description: 'Test Description',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.High,
      materialType: 'steel',
      budget: 100000,
      startDate: new Date('2024-01-01'),
    };

    describe('in mock mode', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(true);
      });

      it('should create a project with generated ID', (done) => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

        service.createProject(mockProjectData).subscribe((result) => {
          expect(result.id).toMatch(/^PROJ-[A-Z0-9]{9}$/);
          expect(result.name).toBe(mockProjectData.name);
          expect(result.location).toBe(mockProjectData.location);
          expect(result.description).toBe(mockProjectData.description);
          expect(result.status).toBe(mockProjectData.status);
          expect(result.priority).toBe(mockProjectData.priority);
          expect(result.materialType).toBe(mockProjectData.materialType);
          expect(result.budget).toBe(mockProjectData.budget);
          expect(result.createdBy).toBe('current-user');
          expect(result.lastModifiedBy).toBe('current-user');
          expect(consoleSpy).toHaveBeenCalledWith(
            '\nMockDataMode mode enabled - project creation simulated'
          );
          consoleSpy.mockRestore();
          done();
        });
      });

      it('should apply default values for missing fields', (done) => {
        const minimalData: Partial<Project> = {
          name: 'Minimal Project',
        };

        service.createProject(minimalData).subscribe((result) => {
          expect(result.name).toBe('Minimal Project');
          expect(result.location).toBe('');
          expect(result.description).toBe('');
          expect(result.status).toBe('pending');
          expect(result.priority).toBe('medium');
          expect(result.materialType).toBe('mixed');
          expect(result.budget).toBe(0);
          expect(result.spent).toBe(0);
          expect(result.completion).toBe(0);
          expect(result.teamSize).toBe(1);
          expect(result.color).toBe('#0e416c');
          done();
        });
      });

      it('should preserve all optional fields passed in', (done) => {
        const fullProjectData: Partial<Project> = {
          ...mockProjectData,
          prefix: 'PRE',
          suffix: 'SUF',
          company: 'Test Company',
          foreman: 'John Doe',
          projectManager: 'Jane Smith',
          customerEmail: 'customer@test.com',
          shippingCity: 'Test City',
          contractValue: 500000,
          notes: 'Test notes',
        };

        service.createProject(fullProjectData).subscribe((result) => {
          expect(result.prefix).toBe('PRE');
          expect(result.suffix).toBe('SUF');
          expect(result.company).toBe('Test Company');
          expect(result.foreman).toBe('John Doe');
          expect(result.projectManager).toBe('Jane Smith');
          expect(result.customerEmail).toBe('customer@test.com');
          expect(result.shippingCity).toBe('Test City');
          expect(result.contractValue).toBe(500000);
          expect(result.notes).toBe('Test notes');
          done();
        });
      });

      it('should set createdAt and lastModifiedAt timestamps', (done) => {
        service.createProject(mockProjectData).subscribe((result) => {
          expect(result.createdAt).toBeInstanceOf(Date);
          expect(result.lastModifiedAt).toBeInstanceOf(Date);
          done();
        });
      });
    });

    describe('in real API mode', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(false);
      });

      it('should call real API endpoint with validated data', (done) => {
        const mockApiResponse: Project = {
          id: 'API-123',
          name: mockProjectData.name!,
          location: mockProjectData.location!,
          description: mockProjectData.description!,
          status: mockProjectData.status!,
          priority: mockProjectData.priority!,
          materialType: mockProjectData.materialType!,
          budget: mockProjectData.budget!,
          spent: 0,
          completion: 0,
          teamSize: 1,
          startDate: '2024-01-01T00:00:00.000Z',
          estimatedCompletion: new Date(),
          color: '#0e416c',
          createdAt: new Date(),
          createdBy: 'api-user',
          lastModifiedAt: new Date(),
          lastModifiedBy: 'api-user',
        };

        httpClient.post.mockReturnValue(of(mockApiResponse));
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

        service.createProject(mockProjectData).subscribe((result) => {
          expect(result).toEqual(mockApiResponse);
          expect(httpClient.post).toHaveBeenCalledWith(
            `${environment.corsaURI}/project`,
            expect.objectContaining({
              name: mockProjectData.name,
              location: mockProjectData.location,
              status: mockProjectData.status,
            })
          );
          expect(consoleSpy).toHaveBeenCalledWith(
            '\nMockDataMode mode disabled - calling real endpoint'
          );
          consoleSpy.mockRestore();
          done();
        });
      });

      it('should validate and set default values before API call', (done) => {
        const incompleteData: Partial<Project> = {
          name: 'Test Project',
        };

        const mockApiResponse: Project = {
          id: 'API-456',
          name: 'Test Project',
          location: 'North America',
          description: 'No description',
          status: ProjectStatus.Planning,
          priority: ProjectPriority.Medium,
          materialType: 'mixed',
          budget: 0,
          spent: 0,
          completion: 0,
          teamSize: 1,
          startDate: new Date(),
          estimatedCompletion: new Date(),
          color: '#0e416c',
          createdAt: new Date(),
          createdBy: 'api-user',
          lastModifiedAt: new Date(),
          lastModifiedBy: 'api-user',
        };

        httpClient.post.mockReturnValue(of(mockApiResponse));

        service.createProject(incompleteData).subscribe((result) => {
          const callArgs = httpClient.post.mock.calls[0][1] as Partial<Project>;
          expect(callArgs.location).toBe('North America');
          expect(callArgs.description).toBe('No description');
          expect(callArgs.status).toBe(ProjectStatus.Planning);
          expect(callArgs.priority).toBe(ProjectPriority.Medium);
          expect(callArgs.materialType).toBe('mixed');
          done();
        });
      });

      it('should convert Date objects to ISO strings', (done) => {
        const projectWithDates: Partial<Project> = {
          name: 'Date Test Project',
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31'),
          contractStartDate: new Date('2024-02-01'),
          contractEndDate: new Date('2024-11-30'),
        };

        const mockApiResponse: any = { id: 'API-789' };
        httpClient.post.mockReturnValue(of(mockApiResponse));

        service.createProject(projectWithDates).subscribe(() => {
          const callArgs = httpClient.post.mock.calls[0][1] as any;
          expect(typeof callArgs.startDate).toBe('string');
          expect(callArgs.startDate).toBe('2024-01-01T00:00:00.000Z');
          expect(typeof callArgs.endDate).toBe('string');
          expect(callArgs.endDate).toBe('2024-12-31T00:00:00.000Z');
          expect(typeof callArgs.contractStartDate).toBe('string');
          expect(callArgs.contractStartDate).toBe('2024-02-01T00:00:00.000Z');
          done();
        });
      });

      it('should normalize valid date strings to ISO format', (done) => {
        const projectWithDateStrings: Partial<Project> = {
          name: 'Date String Test',
          startDate: '2024-01-15',
          estimatedCompletion: '2024-06-30T12:00:00Z',
        };

        const mockApiResponse: any = { id: 'API-999' };
        httpClient.post.mockReturnValue(of(mockApiResponse));

        service.createProject(projectWithDateStrings).subscribe(() => {
          const callArgs = httpClient.post.mock.calls[0][1] as any;
          expect(typeof callArgs.startDate).toBe('string');
          expect(callArgs.startDate).toContain('2024-01-15');
          expect(typeof callArgs.estimatedCompletion).toBe('string');
          expect(callArgs.estimatedCompletion).toBe('2024-06-30T12:00:00.000Z');
          done();
        });
      });

      it('should remove invalid date values and log warning', (done) => {
        const projectWithInvalidDate: Partial<Project> = {
          name: 'Invalid Date Test',
          startDate: 'not-a-valid-date' as any,
          endDate: new Date('2024-12-31'),
        };

        const mockApiResponse: any = { id: 'API-001' };
        httpClient.post.mockReturnValue(of(mockApiResponse));
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

        service.createProject(projectWithInvalidDate).subscribe(() => {
          const callArgs = httpClient.post.mock.calls[0][1] as any;
          expect(callArgs.startDate).toBeUndefined();
          expect(callArgs.endDate).toBe('2024-12-31T00:00:00.000Z');
          expect(warnSpy).toHaveBeenCalledWith(
            'Invalid date value for startDate:',
            'not-a-valid-date'
          );
          warnSpy.mockRestore();
          done();
        });
      });

      it('should handle API errors', (done) => {
        const mockError = new Error('API Creation Failed');
        httpClient.post.mockReturnValue(throwError(() => mockError));

        service.createProject(mockProjectData).subscribe({
          next: () => fail('should have errored'),
          error: (error) => {
            expect(error).toBe(mockError);
            done();
          },
        });
      });
    });
  });

  describe('validateProjectData (private method behavior)', () => {
    beforeEach(() => {
      facade.mockDataMode.mockReturnValue(false);
    });

    it('should handle all date field types in validation', (done) => {
      const projectWithAllDateFields: Partial<Project> = {
        name: 'All Dates Test',
        startDate: new Date('2024-01-01'),
        endDate: '2024-12-31',
        estimatedCompletion: new Date('2024-06-30'),
        actualCompletion: '2024-07-15',
        contractStartDate: new Date('2024-01-15'),
        contractEndDate: '2024-12-15',
        fabricationStart: '2024-03-01',
        fabricationEnd: new Date('2024-05-01'),
        assemblyStart: '2024-05-15',
        assemblyEnd: new Date('2024-06-15'),
        qaStart: '2024-06-20',
        qaEnd: new Date('2024-06-28'),
        targetShippingDate: '2024-07-01',
      };

      const mockApiResponse: any = { id: 'DATE-TEST' };
      httpClient.post.mockReturnValue(of(mockApiResponse));

      service.createProject(projectWithAllDateFields).subscribe(() => {
        const callArgs = httpClient.post.mock.calls[0][1] as any;
        
        // Verify all dates are converted to ISO strings
        expect(typeof callArgs.startDate).toBe('string');
        expect(typeof callArgs.endDate).toBe('string');
        expect(typeof callArgs.estimatedCompletion).toBe('string');
        expect(typeof callArgs.actualCompletion).toBe('string');
        expect(typeof callArgs.contractStartDate).toBe('string');
        expect(typeof callArgs.contractEndDate).toBe('string');
        expect(typeof callArgs.fabricationStart).toBe('string');
        expect(typeof callArgs.fabricationEnd).toBe('string');
        expect(typeof callArgs.assemblyStart).toBe('string');
        expect(typeof callArgs.assemblyEnd).toBe('string');
        expect(typeof callArgs.qaStart).toBe('string');
        expect(typeof callArgs.qaEnd).toBe('string');
        expect(typeof callArgs.targetShippingDate).toBe('string');
        
        done();
      });
    });
  });
});
