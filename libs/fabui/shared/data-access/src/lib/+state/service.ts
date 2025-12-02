import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/fabui/src/environments/environment';
import { delay, map, Observable, of } from 'rxjs';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_WORKERS } from '../mock-database.data';
import { Project, ProjectPriority, ProjectStatus } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { DataAccessFacade } from './facade';

@Injectable({ providedIn: 'root' })
export class DataAccessService {
  constructor(
    private dataAccessFacade: DataAccessFacade,
    private httpClient: HttpClient
  ) {}

  getSampleStrings(): Observable<string[]> {
    // Simulate API call
    return of(['Alpha', 'Bravo', 'Charlie']);
  }

  getProjects(): Observable<Project[]> {
    if (this.dataAccessFacade.mockDataMode()) {
      // Simulate API call with slight delay
      console.log('\nMockDataMode mode enabled - returning mock projects');
      return of(MOCK_PROJECTS).pipe(delay(300));
    } else {
      console.log('\nMockDataMode mode disabled - calling real project/search endpoint');
      return this.httpClient.post<Project[]>(`${environment.corsaURI}/project/search`, {}).pipe(
        map((result) => {
          console.log('result from API =', result); //!MW!

          // TODO: Uncomment once API returns CamelCase...
          // const apiProjects = (<any>result).projects as Project[];
          // return apiProjects;

          // TODO: Drop once API returns CamelCase...
          const apiProjects = (<any>result).Projects as any[];
          const mappedProjects = apiProjects.map(project => {
            // Convert PascalCase properties to CamelCase
            // (API should set options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;)
            const camelCaseProject: any = {};
            Object.keys(project).forEach(key => {
              const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
              camelCaseProject[camelKey] = project[key];
            });
            return camelCaseProject as Project;
          });
          console.log('mappedProjects from API =', mappedProjects); //!MW!
          return mappedProjects;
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
        startDate: projectData.startDate || new Date().toISOString(),
        estimatedCompletion: projectData.estimatedCompletion || '',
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
        createdAt: new Date().toISOString(),
        createdBy: 'current-user', // TODO: Get from auth service
        lastModifiedAt: new Date().toISOString(),
        lastModifiedBy: 'current-user', // TODO: Get from auth service
      };
      console.log('\nMockDataMode mode enabled - project creation simulated');
      console.log('project =', newProject);
      return of(newProject).pipe(delay(500)); // Simulate API call with delay
    } else {
      const validProject = this.validateProjectData({ ...projectData });
      console.log('\nMockDataMode mode disabled - calling real endpoint');
      console.log('project =', validProject);
      return this.httpClient.post<Project>(`${environment.corsaURI}/project`, validProject);
    }
  }

  private validateProjectData(projectData: Partial<Project>): Partial<Project> {
    projectData.location = projectData.location || 'North America';
    projectData.description = projectData.description || 'No description';
    projectData.status = projectData.status || ProjectStatus.Planning;
    projectData.priority = projectData.priority || ProjectPriority.Medium;
    projectData.materialType = projectData.materialType || 'mixed';
    return projectData;
  }
}
