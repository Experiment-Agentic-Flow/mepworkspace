import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { FABUI_DESIGN_CORSA_API_URI, mockSearchResponse, SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import { delay, map, Observable, of } from 'rxjs';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_WORKERS } from '../mock-database.data';
import { Project, ProjectPriority, ProjectStatus } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { DataAccessFacade } from './facade';

// *** IMPORTANT ***
// Aggregate stats interface only used by the Sandbox projects component and will be dropped in the future...
export interface ProjectAggregateStats {
  totalActiveProjects: number;
  totalAvgCompletion: number;
}

interface PicklistItemDto {
  value: string;
  displayName: string;
}

interface PicklistTypeDto {
  name: string;
  items: PicklistItemDto[];
}

interface PicklistsResponseDto {
  picklistTypes: PicklistTypeDto[];
}

interface ProjectsSearchResponseDto {
  projects: Project[];
  pagination: {
    totalCount: number;
  };
  stats?: ProjectAggregateStats;
}

type ProjectDateField =
  | 'startDate'
  | 'endDate'
  | 'estimatedCompletion'
  | 'actualCompletion'
  | 'contractStartDate'
  | 'contractEndDate'
  | 'fabricationStart'
  | 'fabricationEnd'
  | 'assemblyStart'
  | 'assemblyEnd'
  | 'qaStart'
  | 'qaEnd'
  | 'targetShippingDate'
  | 'createdAt'
  | 'lastModifiedAt';

@Injectable({ providedIn: 'root' })
export class DataAccessService {
  constructor(
    @Inject(FABUI_DESIGN_CORSA_API_URI) private corsaApiUri: string,
    private dataAccessFacade: DataAccessFacade,
    private httpClient: HttpClient
  ) {}

  getPicklists(listNames: string[]): Observable<
    {
      listName: string;
      list: { key: string; value: string }[];
    }[]
  > {
    const params = new URLSearchParams();
    listNames.forEach((name) => params.append('list', name));
    const url = `${this.corsaApiUri}/picklists?${params.toString()}`;
    return this.httpClient.get<PicklistsResponseDto>(url).pipe(
      map((result) => {
        const picklistTypes = result.picklistTypes;
        const lists = picklistTypes.map((type) => ({
          listName: type.name,
          list: type.items.map((item) => ({
            key: item.value,
            value: item.displayName,
          })),
        }));
        return lists;
      })
    );
  }

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects component and will be dropped in the future...

  getSampleStrings(): Observable<string[]> {
    // Simulate API call
    return of(['Alpha', 'Bravo', 'Charlie']);
  }

  getProjects(
    page: number = 1,
    pageSize: number = 100
  ): Observable<SearchResponse<Project, ProjectAggregateStats>> {
    if (this.dataAccessFacade.mockDataMode()) {
      const pageIndex = Math.max(0, page - 1);

      const totalActiveProjects = MOCK_PROJECTS.filter((p) => p.status === ProjectStatus.Active).length;
      const totalCompletion = MOCK_PROJECTS.reduce((sum, p) => sum + p.completion, 0);
      const totalAvgCompletion = MOCK_PROJECTS.length > 0 ? Math.round(totalCompletion / MOCK_PROJECTS.length) : 0;

      const response = mockSearchResponse<Project, ProjectAggregateStats>(MOCK_PROJECTS, pageIndex, pageSize, {
        meta: { totalActiveProjects, totalAvgCompletion },
      });

      return of(response).pipe(delay(3000));
    } else {
      const searchParams = {
        pagination: {
          page: page,
          pageSize: pageSize,
          sortBy: 'name',
          sortOrder: 'asc',
        },
      };
      return this.httpClient.post<ProjectsSearchResponseDto>(`${this.corsaApiUri}/project/search`, searchParams).pipe(
        map((result) => {
          const totalCount = result.pagination.totalCount;
          const totalPages = pageSize > 0 ? Math.ceil(totalCount / pageSize) : 0;
          const pageIndex = Math.max(0, page - 1);
          return {
            data: result.projects,
            pagination: {
              pageIndex,
              pageSize,
              totalItems: totalCount,
              totalPages,
              hasPrevious: pageIndex > 0,
              hasNext: pageIndex < totalPages - 1,
            },
            meta: result.stats || { totalActiveProjects: 0, totalAvgCompletion: 0 },
          } as SearchResponse<Project, ProjectAggregateStats>;
        })
      );
    }
  }

  getUsers(): Observable<User[]> {
    // Map workers to users format
    const users: User[] = MOCK_WORKERS.map((worker) => ({
      id: worker.id,
      name: worker.name,
      email: worker.email,
      role: worker.role,
    }));
    return of(users).pipe(delay(300));
  }

  getTasks(): Observable<Task[]> {
    return of(MOCK_TASKS).pipe(delay(300));
  }

  createProject(projectData: Partial<Project>): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      // Simulate API call with validation and ID generation
      const newProject: Project = {
        id: `PROJ-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        name: projectData.name || '',
        location: projectData.location || '',
        locationRegion: projectData.locationRegion,
        description: projectData.description || '',
        status: projectData.status || ('pending' as any),
        priority: projectData.priority || ('medium' as any),
        materialType: projectData.materialType || 'mixed',
        teamSize: projectData.teamSize || 1,
        budget: projectData.budget || 0,
        spent: projectData.spent || 0,
        completion: projectData.completion || 0,
        startDate: projectData.startDate || new Date(),
        estimatedCompletion: projectData.estimatedCompletion || new Date(),
        actualCompletion: projectData.actualCompletion,
        // Include all optional fields from projectData
        prefix: projectData.prefix,
        sequence: projectData.sequence,
        suffix: projectData.suffix,
        number: projectData.number,
        company: projectData.company,
        projectPhoto: projectData.projectPhoto,
        assignedShop: projectData.assignedShop,
        endDate: projectData.endDate,
        projectSightMode: projectData.projectSightMode,
        projectSightPortfolio: projectData.projectSightPortfolio,
        trimbleConnectMode: projectData.trimbleConnectMode,
        autoSyncAccess: projectData.autoSyncAccess,
        primaryMaterial: projectData.primaryMaterial,
        buildingType: projectData.buildingType,
        tags: projectData.tags,
        foreman: projectData.foreman,
        projectManager: projectData.projectManager,
        architect: projectData.architect,
        generalContractor: projectData.generalContractor,
        constructionManager: projectData.constructionManager,
        superintendent: projectData.superintendent,
        fieldEngineer: projectData.fieldEngineer,
        customerContactPerson: projectData.customerContactPerson,
        customerEmail: projectData.customerEmail,
        customerPhone: projectData.customerPhone,
        shippingStreetAddress: projectData.shippingStreetAddress,
        shippingCity: projectData.shippingCity,
        shippingProvinceState: projectData.shippingProvinceState,
        shippingPostalCode: projectData.shippingPostalCode,
        shippingCountry: projectData.shippingCountry,
        shippingContactPerson: projectData.shippingContactPerson,
        shippingContactPhone: projectData.shippingContactPhone,
        shippingSpecialInstructions: projectData.shippingSpecialInstructions,
        contractStartDate: projectData.contractStartDate,
        contractEndDate: projectData.contractEndDate,
        contractValue: projectData.contractValue,
        contractType: projectData.contractType,
        contractDetails: projectData.contractDetails,
        fabricationStart: projectData.fabricationStart,
        fabricationEnd: projectData.fabricationEnd,
        assemblyStart: projectData.assemblyStart,
        assemblyEnd: projectData.assemblyEnd,
        qaStart: projectData.qaStart,
        qaEnd: projectData.qaEnd,
        targetShippingDate: projectData.targetShippingDate,
        notaryName: projectData.notaryName,
        notaryState: projectData.notaryState,
        notaryCounty: projectData.notaryCounty,
        notaryCommissionExpires: projectData.notaryCommissionExpires,
        additionalProvinceState: projectData.additionalProvinceState,
        additionalTerritory: projectData.additionalTerritory,
        additionalRegion: projectData.additionalRegion,
        additionalCountry: projectData.additionalCountry,
        notes: projectData.notes,
        color: projectData.color || '#0e416c',
        settings: projectData.settings,
        permissions: projectData.permissions,
        createdAt: new Date(),
        createdBy: 'current-user', // TODO: Get from auth service
        lastModifiedAt: new Date(),
        lastModifiedBy: 'current-user', // TODO: Get from auth service
      };
      // console.log('\nMockDataMode mode enabled - project creation simulated');
      // console.log('project =', newProject);
      return of(newProject).pipe(delay(500)); // Simulate API call with delay
    } else {
      const validProject = this.validateProjectData({ ...projectData });
      // console.log('\nMockDataMode mode disabled - calling real create endpoint');
      // console.log('projectData =', projectData);
      // console.log('project =', validProject);
      return this.httpClient.post<Project>(`${this.corsaApiUri}/project`, validProject);
    }
  }

  updateProject(id: string, projectData: Partial<Project>): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      const updatedProject: Project = {
        ...projectData,
        id,
        lastModifiedAt: new Date(),
        lastModifiedBy: 'current-user',
      } as Project;
      return of(updatedProject).pipe(delay(500));
    } else {
      const validProject = this.validateProjectData({ ...projectData });
      return this.httpClient.patch<Project>(`${this.corsaApiUri}/project/${id}`, validProject);
    }
  }

  deleteProject(project: Project): Observable<Project> {
    if (this.dataAccessFacade.mockDataMode()) {
      // Simulate API call with validation and ID generation
      // console.log('\nMockDataMode mode enabled - project delete simulated');
      // console.log('project =', project);
      return of(project).pipe(delay(500)); // Simulate API call with delay
    } else {
      // console.log('\nMockDataMode mode disabled - calling real delete endpoint');
      // console.log('project =', project);
      return this.httpClient.delete<Project>(`${this.corsaApiUri}/project/${project.id}`);
    }
  }

  private validateProjectData(projectData: Partial<Project>): Partial<Project> {
    projectData.description = projectData.description || 'No description';
    projectData.status = projectData.status || ProjectStatus.Planning;
    projectData.priority = projectData.priority || ProjectPriority.Medium;
    projectData.materialType = projectData.materialType || 'mixed';

    // Delete unneeded fields
    projectData.location = projectData.locationRegion;
    delete projectData.locationRegion;

    // Ensure all date fields are in ISO 8601 format for API consistency
    const dateFields: ProjectDateField[] = [
      'startDate',
      'endDate',
      'estimatedCompletion',
      'actualCompletion',
      'contractStartDate',
      'contractEndDate',
      'fabricationStart',
      'fabricationEnd',
      'assemblyStart',
      'assemblyEnd',
      'qaStart',
      'qaEnd',
      'targetShippingDate',
      'createdAt',
      'lastModifiedAt',
    ];
    const dateProjectData = projectData as Partial<Record<ProjectDateField, string | Date>>;

    dateFields.forEach((field) => {
      const value = dateProjectData[field];
      if (value) {
        // If it's a Date object, convert to ISO string
        if (value instanceof Date) {
          dateProjectData[field] = value.toISOString();
        }
        // If it's a string, validate and normalize to ISO format
        else if (typeof value === 'string') {
          const parsed = new Date(value);
          if (!isNaN(parsed.getTime())) {
            dateProjectData[field] = parsed.toISOString();
          } else {
            console.warn(`Invalid date value for ${field}:`, value);
            delete dateProjectData[field];
          }
        }
      }
    });

    return projectData;
  }
}
