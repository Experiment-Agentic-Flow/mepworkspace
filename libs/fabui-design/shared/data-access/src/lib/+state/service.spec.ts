import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { environment } from 'apps/fabui-design/src/environments/environment';
import { of, throwError } from 'rxjs';
import { MOCK_TASKS, MOCK_WORKERS } from '../mock-database.data';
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

  describe('getPicklists', () => {
    it('should construct correct URL with multiple list names', (done) => {
      const mockApiResponse = {
        picklistTypes: [
          {
            name: 'status',
            items: [
              { value: 'active', displayName: 'Active' },
              { value: 'pending', displayName: 'Pending' },
            ],
          },
          {
            name: 'priority',
            items: [
              { value: 'high', displayName: 'High' },
              { value: 'low', displayName: 'Low' },
            ],
          },
        ],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists(['status', 'priority']).subscribe((result) => {
        expect(httpClient.get).toHaveBeenCalledWith(`${environment.corsaURI}/picklists?list=status&list=priority`);
        done();
      });
    });

    it('should map API response to correct format', (done) => {
      const mockApiResponse = {
        picklistTypes: [
          {
            name: 'status',
            items: [
              { value: 'active', displayName: 'Active' },
              { value: 'pending', displayName: 'Pending' },
            ],
          },
          {
            name: 'priority',
            items: [
              { value: 'high', displayName: 'High' },
              { value: 'low', displayName: 'Low' },
            ],
          },
        ],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists(['status', 'priority']).subscribe((result) => {
        expect(result).toEqual([
          {
            listName: 'status',
            list: [
              { key: 'active', value: 'Active' },
              { key: 'pending', value: 'Pending' },
            ],
          },
          {
            listName: 'priority',
            list: [
              { key: 'high', value: 'High' },
              { key: 'low', value: 'Low' },
            ],
          },
        ]);
        done();
      });
    });

    it('should handle single list name', (done) => {
      const mockApiResponse = {
        picklistTypes: [
          {
            name: 'materialType',
            items: [
              { value: 'steel', displayName: 'Steel' },
              { value: 'aluminum', displayName: 'Aluminum' },
            ],
          },
        ],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists(['materialType']).subscribe((result) => {
        expect(httpClient.get).toHaveBeenCalledWith(`${environment.corsaURI}/picklists?list=materialType`);
        expect(result).toHaveLength(1);
        expect(result[0].listName).toBe('materialType');
        expect(result[0].list).toHaveLength(2);
        done();
      });
    });

    it('should handle empty list names array', (done) => {
      const mockApiResponse = {
        picklistTypes: [],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists([]).subscribe((result) => {
        expect(httpClient.get).toHaveBeenCalledWith(`${environment.corsaURI}/picklists?`);
        expect(result).toEqual([]);
        done();
      });
    });

    it('should handle API errors', (done) => {
      const error = { status: 500, message: 'Internal Server Error' };
      httpClient.get.mockReturnValue(throwError(() => error));

      service.getPicklists(['status']).subscribe({
        next: () => fail('Should have errored'),
        error: (err) => {
          expect(err).toEqual(error);
          expect(httpClient.get).toHaveBeenCalledWith(`${environment.corsaURI}/picklists?list=status`);
          done();
        },
      });
    });
  });

  describe('getProjects', () => {
    it('should return mock projects when mockDataMode is enabled', (done) => {
      facade.mockDataMode.mockReturnValue(true);
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      service.getProjects().subscribe((result) => {
        expect(result.projects.length).toEqual(100);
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
        pagination: { page: 1, pageSize: 100, totalCount: 2 },
      };
      httpClient.post.mockReturnValue(of(mockApiResponse));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const searchParams = {
        pagination: {
          page: 1,
          pageSize: 100,
          sortBy: 'name',
          sortOrder: 'asc',
        },
      };
      service.getProjects().subscribe((result) => {
        expect(result.projects).toEqual(mockApiResponse.projects);
        expect(httpClient.post).toHaveBeenCalledWith(`${environment.corsaURI}/project/search`, searchParams);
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
        const mockApiResponse: Partial<Project> = {
          id: 'API-123',
          name: mockProjectData.name!,
          locationRegion: mockProjectData.location!,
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
              status: mockProjectData.status,
            })
          );
          consoleSpy.mockRestore();
          done();
        });
      });

      it('should validate and set default values before API call', (done) => {
        const incompleteData: Partial<Project> = {
          name: 'Test Project',
          locationRegion: 'europe',
        };

        const mockApiResponse: Partial<Project> = {
          id: 'API-456',
          name: 'Test Project',
          location: 'europe',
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
          expect(callArgs.location).toBe('europe');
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
          expect(warnSpy).toHaveBeenCalledWith('Invalid date value for startDate:', 'not-a-valid-date');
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

  describe('deleteProject', () => {
    const mockProject: Project = {
      id: 'PROJ-123',
      name: 'Project to Delete',
      location: 'Test Location',
      description: 'Test Description',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      materialType: 'steel',
      teamSize: 5,
      budget: 100000,
      spent: 25000,
      completion: 25,
      startDate: new Date('2024-01-01'),
      estimatedCompletion: new Date('2024-12-31'),
      color: '#0e416c',
      createdAt: new Date('2024-01-01'),
      createdBy: 'test-user',
      lastModifiedAt: new Date('2024-06-01'),
      lastModifiedBy: 'test-user',
    };

    describe('in mock mode', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(true);
      });

      it('should simulate project deletion and return the project', (done) => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

        service.deleteProject(mockProject).subscribe((result) => {
          expect(result).toEqual(mockProject);
          expect(result.id).toBe('PROJ-123');
          expect(result.name).toBe('Project to Delete');
          expect(httpClient.delete).not.toHaveBeenCalled();
          consoleSpy.mockRestore();
          done();
        });
      });

      it('should handle deletion of project with all optional fields', (done) => {
        const fullProject: Project = {
          ...mockProject,
          prefix: 'PRE',
          suffix: 'SUF',
          sequence: '1',
          number: 'NUM-001',
          company: 'Test Company',
          projectPhoto: 'photo.jpg',
          assignedShop: 'Shop A',
          endDate: new Date('2024-12-31'),
          projectSightMode: 'create',
          projectSightPortfolio: 'Portfolio A',
          trimbleConnectMode: 'link',
          autoSyncAccess: true,
          primaryMaterial: 'steel',
          buildingType: 'commercial',
          tags: ['tag1', 'tag2'],
          foreman: 'John Doe',
          projectManager: 'Jane Smith',
          architect: 'Bob Architect',
          constructionManager: 'Alice Manager',
          superintendent: 'Tom Super',
          fieldEngineer: 'Sarah Engineer',
          customerContactPerson: 'Customer Name',
          customerEmail: 'customer@test.com',
          customerPhone: '555-0100',
          shippingStreetAddress: '123 Main St',
          shippingCity: 'Test City',
          shippingProvinceState: 'Test State',
          shippingPostalCode: '12345',
          shippingCountry: 'USA',
          shippingContactPerson: 'Shipping Contact',
          shippingContactPhone: '555-0200',
          shippingSpecialInstructions: 'Handle with care',
          contractStartDate: new Date('2024-02-01'),
          contractEndDate: new Date('2024-11-30'),
          contractValue: 500000,
          contractType: 'fixed',
          contractDetails: 'Contract details here',
          fabricationStart: new Date('2024-03-01'),
          fabricationEnd: new Date('2024-05-01'),
          assemblyStart: new Date('2024-05-15'),
          assemblyEnd: new Date('2024-06-15'),
          qaStart: new Date('2024-06-20'),
          qaEnd: new Date('2024-06-28'),
          targetShippingDate: new Date('2024-07-01'),
          notaryName: 'Notary Name',
          notaryState: 'Test State',
          notaryCounty: 'Test County',
          notaryCommissionExpires: '2025-12-31',
          additionalProvinceState: 'Additional State',
          additionalTerritory: 'Territory',
          additionalRegion: 'Region',
          additionalCountry: 'Country',
          notes: 'Important notes',
          settings: {},
          permissions: {},
        };

        service.deleteProject(fullProject).subscribe((result) => {
          expect(result).toEqual(fullProject);
          expect(result.id).toBe(fullProject.id);
          expect(result.prefix).toBe('PRE');
          expect(result.suffix).toBe('SUF');
          expect(result.company).toBe('Test Company');
          expect(result.foreman).toBe('John Doe');
          expect(result.projectManager).toBe('Jane Smith');
          expect(result.notes).toBe('Important notes');
          done();
        });
      });

      it('should return project with minimal fields', (done) => {
        const minimalProject: Project = {
          id: 'MIN-001',
          name: 'Minimal Project',
          location: '',
          description: '',
          status: ProjectStatus.Planning,
          priority: ProjectPriority.Low,
          materialType: 'mixed',
          teamSize: 1,
          budget: 0,
          spent: 0,
          completion: 0,
          startDate: new Date(),
          estimatedCompletion: new Date(),
          color: '#0e416c',
          createdAt: new Date(),
          createdBy: 'user',
          lastModifiedAt: new Date(),
          lastModifiedBy: 'user',
        };

        service.deleteProject(minimalProject).subscribe((result) => {
          expect(result).toEqual(minimalProject);
          expect(result.id).toBe('MIN-001');
          expect(result.name).toBe('Minimal Project');
          expect(result.budget).toBe(0);
          done();
        });
      });
    });

    describe('in real API mode', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(false);
      });

      it('should call real API delete endpoint with project ID', (done) => {
        const mockApiResponse: Project = mockProject;
        httpClient.delete.mockReturnValue(of(mockApiResponse));
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

        service.deleteProject(mockProject).subscribe((result) => {
          expect(result).toEqual(mockApiResponse);
          expect(httpClient.delete).toHaveBeenCalledWith(`${environment.corsaURI}/project/${mockProject.id}`);
          expect(httpClient.delete).toHaveBeenCalledTimes(1);
          consoleSpy.mockRestore();
          done();
        });
      });

      it('should handle deletion of different project IDs', (done) => {
        const projects = [
          { ...mockProject, id: 'PROJ-AAA' },
          { ...mockProject, id: 'PROJ-BBB' },
          { ...mockProject, id: 'PROJ-CCC' },
        ];

        projects.forEach((project, index) => {
          httpClient.delete.mockReturnValue(of(project));

          service.deleteProject(project).subscribe((result) => {
            expect(result).toEqual(project);
            expect(httpClient.delete).toHaveBeenCalledWith(`${environment.corsaURI}/project/${project.id}`);

            if (index === projects.length - 1) {
              done();
            }
          });

          jest.clearAllMocks();
        });
      });

      it('should handle API errors during deletion', (done) => {
        const mockError = new Error('API Deletion Failed');
        httpClient.delete.mockReturnValue(throwError(() => mockError));

        service.deleteProject(mockProject).subscribe({
          next: () => fail('should have errored'),
          error: (error) => {
            expect(error).toBe(mockError);
            expect(httpClient.delete).toHaveBeenCalledWith(`${environment.corsaURI}/project/${mockProject.id}`);
            done();
          },
        });
      });

      it('should handle 404 not found errors', (done) => {
        const notFoundError = new Error('Project not found');
        httpClient.delete.mockReturnValue(throwError(() => notFoundError));

        service.deleteProject(mockProject).subscribe({
          next: () => fail('should have errored'),
          error: (error) => {
            expect(error).toBe(notFoundError);
            expect(error.message).toBe('Project not found');
            done();
          },
        });
      });

      it('should handle network errors', (done) => {
        const networkError = new Error('Network timeout');
        httpClient.delete.mockReturnValue(throwError(() => networkError));

        service.deleteProject(mockProject).subscribe({
          next: () => fail('should have errored'),
          error: (error) => {
            expect(error).toBe(networkError);
            expect(error.message).toBe('Network timeout');
            done();
          },
        });
      });

      it('should correctly format the API endpoint URL', (done) => {
        const projectWithSpecialId: Project = {
          ...mockProject,
          id: 'PROJ-XYZ-789',
        };
        httpClient.delete.mockReturnValue(of(projectWithSpecialId));

        service.deleteProject(projectWithSpecialId).subscribe(() => {
          const expectedUrl = `${environment.corsaURI}/project/PROJ-XYZ-789`;
          expect(httpClient.delete).toHaveBeenCalledWith(expectedUrl);
          done();
        });
      });
    });
  });
});
