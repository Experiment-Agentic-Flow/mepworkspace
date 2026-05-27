import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { FABUI_DESIGN_CORSA_API_URI } from '@hcworkspace/fabui-design/shared/util';
import { of, throwError } from 'rxjs';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_WORKERS } from '../mock-database.data';
import { Project, ProjectPriority, ProjectStatus } from '../models/project.model';
import { buildProjectListSearchRequest } from '../mappers/project.mapper';
import { DataAccessFacade } from './facade';
import { DataAccessService } from './service';

describe('DataAccessService', () => {
  let service: DataAccessService;
  let httpClient: jest.Mocked<HttpClient>;
  let facade: jest.Mocked<DataAccessFacade>;
  const corsaApiUri = 'https://test-corsa-api.example.com/corsaservice';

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
        { provide: FABUI_DESIGN_CORSA_API_URI, useValue: corsaApiUri },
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
        expect(httpClient.get).toHaveBeenCalledWith(`${corsaApiUri}/picklists?list=status&list=priority`);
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
        expect(httpClient.get).toHaveBeenCalledWith(`${corsaApiUri}/picklists?list=materialType`);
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
        expect(httpClient.get).toHaveBeenCalledWith(`${corsaApiUri}/picklists?`);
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
          expect(httpClient.get).toHaveBeenCalledWith(`${corsaApiUri}/picklists?list=status`);
          done();
        },
      });
    });
  });

  describe('getProjects', () => {
    it('should return mock projects when mockDataMode is enabled', (done) => {
      facade.mockDataMode.mockReturnValue(true);
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      service.getProjects(1, 200).subscribe((result) => {
        // Prototype share-out: MOCK_PROJECTS only includes PROTOTYPE_PROJECT_IDS (base + company variants).
        expect(result.data.length).toEqual(MOCK_PROJECTS.length);
        expect(result.pagination.totalItems).toEqual(MOCK_PROJECTS.length);
        expect(httpClient.post).not.toHaveBeenCalled();
        consoleSpy.mockRestore();
        done();
      });
    });

    it('should call real API endpoint when mockDataMode is disabled', (done) => {
      facade.mockDataMode.mockReturnValue(false);
      const mockApiResponse = {
        data: [
          { id: '1', name: 'Test Project', status: 'in-progress' },
          { id: '2', name: 'Another Project', status: 'pending' },
        ],
        pagination: { pageIndex: 0, pageSize: 100, totalItems: 2, totalPages: 1, hasPrevious: false, hasNext: false },
        totalActiveProjects: 0,
        totalAvgCompletion: 0,
      };
      httpClient.post.mockReturnValue(of(mockApiResponse));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const searchParams = buildProjectListSearchRequest(1, 100);
      service.getProjects().subscribe((result) => {
        expect(result.data).toHaveLength(2);
        expect(result.data[0].id).toBe('1');
        expect(httpClient.post).toHaveBeenCalledWith(`${corsaApiUri}/project/search`, searchParams);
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
          expect(result.createInfo?.fullName).toBe('current-user');
          expect(result.updateInfo?.fullName).toBe('current-user');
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
          expect(result.description).toBe('No description');
          expect(result.status).toBe(ProjectStatus.Planning);
          expect(result.priority).toBe(ProjectPriority.Medium);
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

      it('should set createInfo.timestamp and updateInfo.timestamp', (done) => {
        service.createProject(mockProjectData).subscribe((result) => {
          expect(typeof result.createInfo?.timestamp).toBe('string');
          expect(typeof result.updateInfo?.timestamp).toBe('string');
          done();
        });
      });
    });

    describe('in real API mode', () => {
      beforeEach(() => {
        facade.mockDataMode.mockReturnValue(false);
      });

      it('should call real API endpoint with validated data', (done) => {
        const mockApiResponse = {
          id: 'API-123',
          name: mockProjectData.name!,
          description: mockProjectData.description!,
          status: mockProjectData.status! as string,
          priority: mockProjectData.priority! as string,
          materialType: mockProjectData.materialType!,
          startDate: '2024-01-01T00:00:00.000Z',
        };

        httpClient.post.mockReturnValue(of(mockApiResponse));
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

        service.createProject(mockProjectData).subscribe((result) => {
          expect(result.id).toBe('API-123');
          expect(result.name).toBe(mockProjectData.name);
          expect(httpClient.post).toHaveBeenCalledWith(
            `${corsaApiUri}/project`,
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

        service.createProject(incompleteData).subscribe(() => {
          const callArgs = httpClient.post.mock.calls[0][1] as {
            description: string;
            status: string;
            priority: string;
            materialType: string;
          };
          expect(callArgs.description).toBe('No description');
          expect(callArgs.status).toBe(ProjectStatus.Planning);
          expect(callArgs.priority).toBe(ProjectPriority.Medium);
          expect(callArgs.materialType).toBe('mixed');
          done();
        });
      });

      it('should convert Date objects to ISO strings on CreateProjectRequest', (done) => {
        const projectWithDates: Partial<Project> = {
          name: 'Date Test Project',
          startDate: new Date('2024-01-01') as any,
          estimatedCompletion: new Date('2024-12-31') as any,
        };

        const mockApiResponse: any = { id: 'API-789' };
        httpClient.post.mockReturnValue(of(mockApiResponse));

        service.createProject(projectWithDates).subscribe(() => {
          const callArgs = httpClient.post.mock.calls[0][1] as {
            startDate: string;
            estimatedCompletion: string;
          };
          expect(typeof callArgs.startDate).toBe('string');
          expect(callArgs.startDate).toBe('2024-01-01T00:00:00.000Z');
          expect(typeof callArgs.estimatedCompletion).toBe('string');
          done();
        });
      });

      it('should normalize valid date strings to ISO format', (done) => {
        const projectWithDateStrings: Partial<Project> = {
          name: 'Date String Test',
          startDate: '2024-01-15' as any,
          estimatedCompletion: '2024-06-30T12:00:00Z' as any,
        };

        const mockApiResponse: any = { id: 'API-999' };
        httpClient.post.mockReturnValue(of(mockApiResponse));

        service.createProject(projectWithDateStrings).subscribe(() => {
          const callArgs = httpClient.post.mock.calls[0][1] as { startDate: string; estimatedCompletion: string };
          expect(typeof callArgs.startDate).toBe('string');
          expect(typeof callArgs.estimatedCompletion).toBe('string');
          expect(callArgs.estimatedCompletion).toBe('2024-06-30T12:00:00.000Z');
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

  describe('deleteProject', () => {
    const mockProject = {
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
      startDate: '2024-01-01T00:00:00.000Z',
      estimatedCompletion: '2024-12-31T00:00:00.000Z',
      color: '#0e416c',
      createdAt: '2024-01-01T00:00:00.000Z',
      createdBy: 'test-user',
      lastModifiedAt: '2024-06-01T00:00:00.000Z',
      lastModifiedBy: 'test-user',
    } as unknown as Project;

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
        const fullProject = {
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
        } as unknown as Project;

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
        const minimalProject = {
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
          startDate: new Date().toISOString(),
          estimatedCompletion: new Date().toISOString(),
          color: '#0e416c',
          createdAt: new Date().toISOString(),
          createdBy: 'user',
          lastModifiedAt: new Date().toISOString(),
          lastModifiedBy: 'user',
        } as unknown as Project;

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
        httpClient.delete.mockReturnValue(of(undefined));
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

        service.deleteProject(mockProject).subscribe((result) => {
          expect(result).toEqual(mockProject);
          expect(httpClient.delete).toHaveBeenCalledWith(`${corsaApiUri}/project/${mockProject.id}`);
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
          httpClient.delete.mockReturnValue(of(undefined));

          service.deleteProject(project).subscribe((result) => {
            expect(result).toEqual(project);
            expect(httpClient.delete).toHaveBeenCalledWith(`${corsaApiUri}/project/${project.id}`);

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
            expect(httpClient.delete).toHaveBeenCalledWith(`${corsaApiUri}/project/${mockProject.id}`);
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
        const projectWithSpecialId = {
          ...mockProject,
          id: 'PROJ-XYZ-789',
        } as unknown as Project;
        httpClient.delete.mockReturnValue(of(undefined));

        service.deleteProject(projectWithSpecialId).subscribe(() => {
          const expectedUrl = `${corsaApiUri}/project/PROJ-XYZ-789`;
          expect(httpClient.delete).toHaveBeenCalledWith(expectedUrl);
          done();
        });
      });
    });
  });
});
